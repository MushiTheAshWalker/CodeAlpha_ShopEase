const { query } = require('../config/database');
const { createOrder } = require('../services/orderService');
const locations = require('../config/locations');
const v = require('../utils/validate');
const config = require('../config/env');
const verification = require('../services/verificationService');
const { getOrderDetails } = require('../services/trackingService');
const { sendOrderConfirmation } = require('../services/emailService');

// Runs in the background: the order is already saved even if email fails.
// Sent to the account's own address, not to any address typed at checkout.
async function emailConfirmation(orderNumber, email) {
  const [row] = await query('SELECT id FROM orders WHERE order_number = ?', [orderNumber]);
  await sendOrderConfirmation(email, await getOrderDetails(row.id));
}

exports.checkout = async (req, res) => {
  if (config.email.requireVerification && !await verification.isVerified(req.user.id)) {
    throw new v.ApiError(403, 'Please confirm your email first (see My account)');
  }
  const body = req.body;
  const delivery = {
    name: v.text(body.name, 'Full name', { max: 100 }),
    phone: v.phone(body.phone),
    email: v.email(body.email),
    division: v.text(body.division, 'Division', { max: 50 }),
    district: v.text(body.district, 'District', { max: 50 }),
    area: v.text(body.area, 'Area', { max: 100 }),
    address: v.text(body.address, 'Full address', { max: 255 }),
    instructions: v.text(body.instructions, 'Instructions', { max: 300, optional: true }),
    lat: v.number(body.lat, 'Latitude', { min: -90, max: 90, optional: true }),
    lng: v.number(body.lng, 'Longitude', { min: -180, max: 180, optional: true }),
  };
  if (!locations[delivery.division]?.includes(delivery.district)) throw v.bad('Choose a district in that division');
  const orderNumber = await createOrder(req.user.id, body.items, delivery, body.paymentMethod);
  emailConfirmation(orderNumber, req.user.email).catch((error) => console.warn(error.message));
  res.status(201).json({ orderNumber });
};

exports.myOrders = async (req, res) => {
  const orders = await query(
    `SELECT order_number, status, total, created_at,
            (SELECT SUM(quantity) FROM order_items i WHERE i.order_id = o.id) AS item_count
     FROM orders o WHERE user_id = ? ORDER BY id DESC`,
    [req.user.id],
  );
  res.json({ orders });
};
