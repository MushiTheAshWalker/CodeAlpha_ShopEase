// Business rules for prices and orders. Totals are ALWAYS computed here from
// database prices; anything the browser says about money is ignored.
const crypto = require('crypto');
const { query, transaction } = require('../config/database');
const { getSettings } = require('./settingsService');
const { methods } = require('./paymentService');
const { ApiError, bad, number } = require('../utils/validate');

const STATUSES = ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

// Work in paisa (whole numbers) to avoid rounding mistakes.
const toPaisa = (taka) => Math.round(Number(taka) * 100);
const salePaisa = (price, discount) => Math.round(toPaisa(price) * (100 - discount) / 100);

function cleanItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw bad('Your cart is empty');
  if (items.length > 50) throw bad('Too many items in the cart');
  const merged = new Map();
  for (const item of items) {
    const productId = number(item?.productId, 'Product', { min: 1, integer: true });
    const quantity = number(item?.quantity, 'Quantity', { min: 1, max: 20, integer: true });
    merged.set(productId, Math.min(20, (merged.get(productId) || 0) + quantity));
  }
  return [...merged].map(([productId, quantity]) => ({ productId, quantity })).sort((a, b) => a.productId - b.productId);
}

// Price a list of items. `run` lets checkout reuse this inside its transaction.
async function priceItems(items, district, run = query, lock = false) {
  const wanted = cleanItems(items);
  const products = await run(
    `SELECT p.id, p.name, p.slug, p.price, p.discount_percent, p.stock, p.is_available,
            (SELECT path FROM product_images i WHERE i.product_id = p.id ORDER BY sort_order, id LIMIT 1) AS image
     FROM products p JOIN categories c ON c.id = p.category_id AND c.is_visible = 1
     WHERE p.id IN (?) ORDER BY p.id ${lock ? 'FOR UPDATE' : ''}`,
    [wanted.map((i) => i.productId)],
  );
  const byId = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  let discount = 0;
  const lines = wanted.map(({ productId, quantity }) => {
    const product = byId.get(productId);
    if (!product) return { productId, quantity, problem: 'No longer sold', name: 'Unavailable product', lineTotal: 0 };
    const unit = salePaisa(product.price, product.discount_percent);
    let problem = null;
    if (!product.is_available || product.stock < 1) problem = 'Out of stock';
    else if (quantity > product.stock) problem = `Only ${product.stock} left`;
    if (!problem) {
      subtotal += toPaisa(product.price) * quantity;
      discount += (toPaisa(product.price) - unit) * quantity;
    }
    return {
      productId, quantity, problem,
      name: product.name, slug: product.slug, image: product.image, stock: product.stock,
      originalPrice: product.price, unitPrice: unit / 100, lineTotal: (unit * quantity) / 100,
    };
  });

  const settings = await getSettings();
  const afterDiscount = subtotal - discount;
  const freeOver = toPaisa(settings.free_shipping_over || 0);
  let delivery = toPaisa(district === 'Dhaka' || !district ? settings.delivery_inside_dhaka : settings.delivery_outside_dhaka);
  if (afterDiscount === 0 || (freeOver > 0 && afterDiscount >= freeOver)) delivery = 0;

  return {
    items: lines,
    subtotal: subtotal / 100,
    discount: discount / 100,
    deliveryCharge: delivery / 100,
    total: (afterDiscount + delivery) / 100,
    canCheckout: lines.every((line) => !line.problem),
  };
}

async function createOrder(userId, items, delivery, paymentMethod) {
  const method = methods[paymentMethod];
  if (!method) throw bad('Choose a valid payment method');
  const settings = await getSettings();

  return transaction(async (run) => {
    // Locking the products stops two shoppers buying the same last item.
    const quote = await priceItems(items, delivery.district, run, true);
    const problem = quote.items.find((line) => line.problem);
    if (problem) throw new ApiError(409, `${problem.name}: ${problem.problem}`);

    // Date in Bangladesh time (UTC+6).
    const day = new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `SE-${day}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const { insertId: orderId } = await run('INSERT INTO orders SET ?', [{
      order_number: orderNumber, user_id: userId, status: 'placed',
      customer_name: delivery.name, phone: delivery.phone, email: delivery.email,
      division: delivery.division, district: delivery.district, area: delivery.area,
      address: delivery.address, instructions: delivery.instructions,
      subtotal: quote.subtotal, discount_total: quote.discount,
      delivery_charge: quote.deliveryCharge, total: quote.total,
    }]);

    for (const line of quote.items) {
      await run('INSERT INTO order_items SET ?', [{
        order_id: orderId, product_id: line.productId, product_name: line.name,
        image_path: line.image, original_price: line.originalPrice,
        unit_price: line.unitPrice, quantity: line.quantity,
      }]);
      await run('UPDATE products SET stock = stock - ?, sold_count = sold_count + ? WHERE id = ?', [line.quantity, line.quantity, line.productId]);
    }

    await run('INSERT INTO payments (order_id, method, status, amount) VALUES (?, ?, ?, ?)', [orderId, paymentMethod, method.initialStatus, quote.total]);
    await run('INSERT INTO shipments SET ?', [{
      order_id: orderId,
      origin_name: settings.warehouse_name,
      origin_lat: settings.warehouse_lat, origin_lng: settings.warehouse_lng,
      dest_lat: delivery.lat, dest_lng: delivery.lng,
    }]);
    await run('INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)', [orderId, 'placed', 'We received your order']);
    await run('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    return orderNumber;
  });
}

// Admin moves an order forward, or cancels it (which returns the stock).
async function changeStatus(orderId, status, note) {
  await transaction(async (run) => {
    const [order] = await run('SELECT id, status FROM orders WHERE id = ? FOR UPDATE', [orderId]);
    if (!order) throw new ApiError(404, 'Order not found');
    if (['delivered', 'cancelled'].includes(order.status)) throw bad(`This order is already ${order.status}`);

    if (status === 'cancelled') {
      const lines = await run('SELECT product_id, quantity FROM order_items WHERE order_id = ? AND product_id IS NOT NULL ORDER BY product_id', [orderId]);
      for (const line of lines) {
        await run('UPDATE products SET stock = stock + ?, sold_count = GREATEST(0, CAST(sold_count AS SIGNED) - ?) WHERE id = ?', [line.quantity, line.quantity, line.product_id]);
      }
      await run("UPDATE payments SET status = 'cancelled' WHERE order_id = ?", [orderId]);
    } else if (STATUSES.indexOf(status) <= STATUSES.indexOf(order.status)) {
      throw bad('Status can only move forward');
    }
    if (status === 'delivered') await run("UPDATE payments SET status = 'paid', paid_at = UTC_TIMESTAMP() WHERE order_id = ?", [orderId]);

    await run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
    await run('INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)', [orderId, status, note]);
  });
}

module.exports = { STATUSES, priceItems, createOrder, changeStatus, cleanItems };
