// Allows only administrators past this point.
const { ApiError } = require('../utils/validate');

module.exports = function requireAdmin(req, res, next) {
  if (!req.user) return next(new ApiError(401, 'Please log in as an administrator'));
  if (req.user.role !== 'admin') return next(new ApiError(403, 'Administrator access only'));
  next();
};
