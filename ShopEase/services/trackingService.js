// Collects everything the tracking page and order pages show.
// A courier GPS provider could later write into shipments.courier_lat/lng.
const { query } = require('../config/database');

async function getOrderDetails(orderId) {
  const [order] = await query('SELECT * FROM orders WHERE id = ?', [orderId]);
  if (!order) return null;
  const [items, history, [shipment], [payment]] = await Promise.all([
    query('SELECT product_id, product_name, image_path, original_price, unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY id', [orderId]),
    query('SELECT status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY id', [orderId]),
    query('SELECT * FROM shipments WHERE order_id = ?', [orderId]),
    query('SELECT method, status FROM payments WHERE order_id = ?', [orderId]),
  ]);
  return { ...order, items, history, shipment, payment };
}

module.exports = { getOrderDetails };
