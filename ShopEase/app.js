// Builds the Express app: middleware, static files, API routes, error handling.
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const config = require('./config/env');
const { query } = require('./config/database');
const images = require('./services/imageService');
const { loadUser } = require('./middleware/authMiddleware');
const { securityHeaders, sameOrigin } = require('./middleware/securityMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
app.disable('x-powered-by');
if (config.isProduction) app.set('trust proxy', 1); // hosts put a proxy in front

app.use(securityHeaders);

// Files the browser may open.
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', images.serve);
app.use('/vendor/leaflet', express.static(path.join(path.dirname(require.resolve('leaflet/package.json')), 'dist')));

// API.
const api = express.Router();
api.get('/health', async (req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ok' });
});
api.get('/ping', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ShopEase backend is running!'
  });
});
api.use(sameOrigin, express.json({ limit: '100kb' }), cookieParser(), (req, res, next) => {
  req.body = req.body || {};
  next();
}, loadUser);
api.use('/auth', require('./routes/authRoutes'));
api.use('/products', require('./routes/productRoutes'));
api.use('/', require('./routes/categoryRoutes'));
api.use('/', require('./routes/cartRoutes'));
api.use('/orders', require('./routes/orderRoutes'));
api.use('/tracking', require('./routes/trackingRoutes'));
api.use('/admin', require('./routes/adminRoutes'));
app.use('/api', api);

app.use(notFound); // these two must stay last
app.use(errorHandler);

module.exports = app;
