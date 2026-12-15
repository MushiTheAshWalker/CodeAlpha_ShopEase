// Admin: dashboard numbers, orders, shipments, customers and settings.
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { query } = require('../config/database');
const { changeStatus, STATUSES } = require('../services/orderService');
const { getOrderDetails } = require('../services/trackingService');
const { KEYS } = require('../services/settingsService');
const v = require('../utils/validate');

exports.dashboard = async (req, res) => {
  const [[totals], recent, daily] = await Promise.all([
    query(`SELECT
      (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status <> 'cancelled') AS sales,
      (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status = 'delivered') AS revenue,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
      (SELECT COUNT(*) FROM products) AS products,
      (SELECT COUNT(*) FROM orders WHERE status = 'placed') AS pending,
      (SELECT COUNT(*) FROM products WHERE stock <= 5) AS low_stock`),
    query('SELECT id, order_number, customer_name, total, status, created_at FROM orders ORDER BY id DESC LIMIT 6'),
    // Grouped by Bangladesh date (UTC+6).
    query(`SELECT DATE_FORMAT(DATE_ADD(created_at, INTERVAL 6 HOUR), '%Y-%m-%d') AS day, SUM(total) AS sales, COUNT(*) AS orders
      FROM orders WHERE status <> 'cancelled' AND created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 DAY) GROUP BY day ORDER BY day`),
  ]);
  res.json({ totals, recent, daily });
};

exports.listOrders = async (req, res) => {
  const search = v.text(req.query.search, 'Search', { max: 50, optional: true });
  const status = v.text(req.query.status, 'Status', { max: 30, optional: true });
  const userId = v.number(req.query.userId, 'Customer', { min: 1, integer: true, optional: true });
  const where = ['1 = 1'];
  const params = [];
  if (search) { where.push('order_number LIKE ?'); params.push(`%${search}%`); }
  if (status) { where.push('status = ?'); params.push(status); }
  if (userId) { where.push('user_id = ?'); params.push(userId); }
  res.json({ orders: await query(`SELECT id, order_number, customer_name, phone, district, total, status, created_at FROM orders WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT 200`, params) });
};

exports.getOrder = async (req, res) => {
  const order = await getOrderDetails(v.id(req.params.id));
  if (!order) throw new v.ApiError(404, 'Order not found');
  res.json({ order, statuses: STATUSES });
};

exports.updateStatus = async (req, res) => {
  const status = v.text(req.body.status, 'Status', { max: 30 });
  if (![...STATUSES, 'cancelled'].includes(status)) throw v.bad('Unknown status');
  await changeStatus(v.id(req.params.id), status, v.text(req.body.note, 'Note', { max: 255, optional: true }));
  res.json({ ok: true });
};

// Corrects the delivery details of an order that has not finished.
exports.updateDelivery = async (req, res) => {
  const b = req.body;
  const result = await query("UPDATE orders SET ? WHERE id = ? AND status NOT IN ('delivered', 'cancelled')", [{
    customer_name: v.text(b.customer_name, 'Name', { max: 100 }),
    phone: v.phone(b.phone),
    area: v.text(b.area, 'Area', { max: 100 }),
    address: v.text(b.address, 'Address', { max: 255 }),
    instructions: v.text(b.instructions, 'Instructions', { max: 300, optional: true }),
  }, v.id(req.params.id)]);
  if (!result.affectedRows) throw v.bad('This order can no longer be edited');
  res.json({ ok: true });
};

exports.updateShipment = async (req, res) => {
  const b = req.body;
  const orderId = v.id(req.params.id);
  const lat = (value, label) => v.number(value, label, { min: -90, max: 90, optional: true });
  const lng = (value, label) => v.number(value, label, { min: -180, max: 180, optional: true });
  const shipment = {
    courier_name: v.text(b.courier_name, 'Courier', { max: 100, optional: true }),
    courier_phone: v.text(b.courier_phone, 'Courier phone', { max: 20, optional: true }),
    tracking_ref: v.text(b.tracking_ref, 'Reference', { max: 80, optional: true }),
    origin_name: v.text(b.origin_name, 'Warehouse name', { max: 120 }),
    origin_lat: lat(b.origin_lat, 'Warehouse latitude'),
    origin_lng: lng(b.origin_lng, 'Warehouse longitude'),
    dest_lat: lat(b.dest_lat, 'Destination latitude'),
    dest_lng: lng(b.dest_lng, 'Destination longitude'),
    courier_lat: lat(b.courier_lat, 'Courier latitude'),
    courier_lng: lng(b.courier_lng, 'Courier longitude'),
    estimated_delivery: v.text(b.estimated_delivery, 'Estimated delivery', { max: 10, optional: true }) || null,
  };
  if (shipment.estimated_delivery && !/^\d{4}-\d{2}-\d{2}$/.test(shipment.estimated_delivery)) throw v.bad('Date must be YYYY-MM-DD');
  if ((shipment.courier_lat === null) !== (shipment.courier_lng === null)) throw v.bad('Enter both courier coordinates, or neither');

  const [old] = await query('SELECT courier_lat, courier_lng, courier_updated_at FROM shipments WHERE order_id = ?', [orderId]);
  if (!old) throw new v.ApiError(404, 'Shipment not found');
  // The "last updated" time changes only when the position itself changes.
  const moved = Number(old.courier_lat) !== Number(shipment.courier_lat) || Number(old.courier_lng) !== Number(shipment.courier_lng);
  shipment.courier_updated_at = shipment.courier_lat === null ? null : (moved ? new Date() : old.courier_updated_at);
  await query('UPDATE shipments SET ? WHERE order_id = ?', [shipment, orderId]);
  res.json({ ok: true });
};

exports.listShipments = async (req, res) => {
  res.json({
    shipments: await query(`SELECT o.id AS order_id, o.order_number, o.status, o.district, s.courier_name, s.estimated_delivery
      FROM orders o JOIN shipments s ON s.order_id = o.id WHERE o.status NOT IN ('delivered', 'cancelled') ORDER BY o.id DESC`),
  });
};

exports.listCustomers = async (req, res) => {
  const [customers, subscribers] = await Promise.all([
    query(`SELECT u.id, u.name, u.email, u.phone, u.is_active, u.created_at,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count
      FROM users u WHERE role = 'customer' ORDER BY u.id DESC`),
    query('SELECT email, created_at FROM newsletter_subscribers ORDER BY id DESC'),
  ]);
  res.json({ customers, subscribers });
};

exports.setCustomerActive = async (req, res) => {
  const result = await query("UPDATE users SET is_active = ? WHERE id = ? AND role = 'customer'", [v.flag(req.body.is_active), v.id(req.params.id)]);
  if (!result.affectedRows) throw new v.ApiError(404, 'Customer not found');
  res.json({ ok: true });
};

// "Forgot password" without email: the admin makes a random temporary password,
// tells the customer, and the customer changes it in My account.
// Letters that look alike (0/O, 1/l/I) are left out so it is easy to read out.
const TEMP_CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
exports.resetCustomerPassword = async (req, res) => {
  const id = v.id(req.params.id);
  const temporary = Array.from({ length: 10 }, () => TEMP_CHARS[crypto.randomInt(TEMP_CHARS.length)]).join('');
  const result = await query("UPDATE users SET password_hash = ? WHERE id = ? AND role = 'customer'", [await bcrypt.hash(temporary, 12), id]);
  if (!result.affectedRows) throw new v.ApiError(404, 'Customer not found');
  res.set('Cache-Control', 'no-store');
  res.json({ temporaryPassword: temporary }); // shown once to the admin, never stored in plain text
};

exports.saveSettings = async (req, res) => {
  const numeric = {
    delivery_inside_dhaka: [0, 100000], delivery_outside_dhaka: [0, 100000], free_shipping_over: [0, 10000000],
    warehouse_lat: [-90, 90], warehouse_lng: [-180, 180],
  };
  const changes = KEYS.filter((key) => key in req.body).map((key) => {
    if (numeric[key]) return [key, String(v.number(req.body[key], key.replace(/_/g, ' '), { min: numeric[key][0], max: numeric[key][1] }))];
    const value = v.text(req.body[key], key.replace(/_/g, ' '), { max: 500, optional: true });
    if (key.startsWith('social_') && value && !/^https:\/\//.test(value)) throw v.bad('Social links must start with https://');
    return [key, value];
  });
  if (changes.length) await query('INSERT INTO settings (setting_key, setting_value) VALUES ? ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)', [changes]);
  res.json({ ok: true });
};
