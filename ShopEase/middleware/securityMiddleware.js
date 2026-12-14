// Basic protective headers, a cross-site request check and a login rate limit.
const rateLimit = require('express-rate-limit');
const config = require('../config/env');
const { ApiError } = require('../utils/validate');

function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
}

// Rejects changes requested by a page on another website.
function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* leave empty */ }
    // Online, Netlify forwards requests here, so its address is allowed too.
    if (host !== req.get('host') && host !== new URL(config.siteUrl).host) return next(new ApiError(403, 'Request blocked'));
  }
  next();
}

// Behind a proxy many visitors can share one IP address, so attempts are
// counted per IP *and* email, with a larger overall limit per IP.
const options = (limit, extra = {}) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
  ...extra,
});
const perAccount = options(15, {
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${rateLimit.ipKeyGenerator(req.ip)}|${String(req.body.email || '').toLowerCase()}`,
});
const perAddress = options(200, { skipSuccessfulRequests: true });
const loginLimiter = [perAddress, perAccount];

// Limits how often one user can ask for a new confirmation email.
const emailLimiter = options(3, { keyGenerator: (req) => `user:${req.user.id}` });

module.exports = { securityHeaders, sameOrigin, loginLimiter, emailLimiter };
