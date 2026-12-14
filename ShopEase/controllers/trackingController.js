const { query } = require('../config/database');
const { getOrderDetails } = require('../services/trackingService');
const { ApiError } = require('../utils/validate');

// A customer can only open their own order. Others get "not found".
exports.track = async (req, res) => {
  const [row] = await query('SELECT id FROM orders WHERE order_number = ? AND user_id = ?', [String(req.params.orderNumber).trim(), req.user.id]);
  if (!row) throw new ApiError(404, 'We could not find that order in your account');
  res.json({ order: await getOrderDetails(row.id) });
};
