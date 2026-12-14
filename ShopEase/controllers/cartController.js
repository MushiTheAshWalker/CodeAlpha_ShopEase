// Saved cart and wishlist for logged-in customers.
// Guests keep their cart in the browser and it is merged in at login.
const { query, transaction } = require('../config/database');
const { priceItems, cleanItems } = require('../services/orderService');
const v = require('../utils/validate');

// Price any list of items (used by guests too). Nothing is saved.
exports.quote = async (req, res) => {
  const district = v.text(req.body.district, 'District', { max: 50, optional: true });
  res.json(await priceItems(req.body.items, district));
};

exports.getCart = async (req, res) => {
  res.json({ items: await query('SELECT product_id AS productId, quantity FROM cart_items WHERE user_id = ? ORDER BY id', [req.user.id]) });
};

// The browser sends the whole cart; we replace the saved copy.
exports.saveCart = async (req, res) => {
  const items = Array.isArray(req.body.items) && req.body.items.length ? cleanItems(req.body.items) : [];
  await transaction(async (run) => {
    await run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    for (const item of items) {
      // INSERT ... SELECT skips products that have since been deleted.
      await run('INSERT INTO cart_items (user_id, product_id, quantity) SELECT ?, id, ? FROM products WHERE id = ?', [req.user.id, item.quantity, item.productId]);
    }
  });
  res.json({ ok: true });
};

exports.getWishlist = async (req, res) => {
  const rows = await query('SELECT product_id FROM wishlists WHERE user_id = ? ORDER BY id DESC', [req.user.id]);
  res.json({ ids: rows.map((r) => r.product_id) });
};

exports.addWish = async (req, res) => {
  await query('INSERT IGNORE INTO wishlists (user_id, product_id) SELECT ?, id FROM products WHERE id = ?', [req.user.id, v.id(req.params.productId)]);
  res.json({ ok: true });
};

exports.removeWish = async (req, res) => {
  await query('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?', [req.user.id, v.id(req.params.productId)]);
  res.json({ ok: true });
};
