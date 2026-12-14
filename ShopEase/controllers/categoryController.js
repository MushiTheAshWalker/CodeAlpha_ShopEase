// Public, read-only store data: categories, banners, settings, newsletter.
const { query } = require('../config/database');
const { getSettings } = require('../services/settingsService');
const locations = require('../config/locations');
const v = require('../utils/validate');

exports.list = async (req, res) => {
  res.json({ categories: await query('SELECT id, name, slug, image_path FROM categories WHERE is_visible = 1 ORDER BY sort_order, name') });
};

exports.store = async (req, res) => {
  const [settings, banners] = await Promise.all([
    getSettings(),
    query('SELECT slot, title, subtitle, link, image_path FROM banners'),
  ]);
  res.json({ settings, locations, banners: Object.fromEntries(banners.map((b) => [b.slot, b])) });
};

exports.subscribe = async (req, res) => {
  await query('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [v.email(req.body.email)]);
  res.json({ message: 'Thank you for subscribing.' });
};
