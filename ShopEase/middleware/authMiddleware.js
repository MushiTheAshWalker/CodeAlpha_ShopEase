// Login sessions: a signed token (JWT) kept in an httpOnly cookie.
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { query } = require('../config/database');
const { ApiError } = require('../utils/validate');

const COOKIE = 'shopease_session';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: config.isProduction };

function startSession(res, userId) {
  const token = jwt.sign({ id: userId }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}
const endSession = (res) => res.clearCookie(COOKIE, cookieOptions);

// Sets req.user when the visitor is logged in. The user is re-read from the
// database, so a deactivated account loses access immediately.
async function loadUser(req, res, next) {
  const token = req.cookies[COOKIE];
  if (!token) return next();
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    endSession(res);
    return next();
  }
  const [user] = await query('SELECT id, name, email, phone, role FROM users WHERE id = ? AND is_active = 1', [payload.id]);
  req.user = user;
  next();
}

function requireLogin(req, res, next) {
  if (!req.user) return next(new ApiError(401, 'Please log in to continue'));
  next();
}

module.exports = { startSession, endSession, loadUser, requireLogin };
