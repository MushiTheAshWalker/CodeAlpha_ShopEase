const { query } = require('../config/database');
const v = require('../utils/validate');

const SALE_PRICE = 'ROUND(p.price * (100 - p.discount_percent) / 100, 2)';
// Columns every product card needs.
const CARD_FIELDS = `p.id, p.name, p.slug, p.price, p.discount_percent, ${SALE_PRICE} AS sale_price,
  p.stock, p.is_available, c.name AS category_name, c.slug AS category_slug,
  (SELECT path FROM product_images i WHERE i.product_id = p.id ORDER BY sort_order, id LIMIT 1) AS image,
  (SELECT ROUND(AVG(rating), 1) FROM reviews r WHERE r.product_id = p.id) AS rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) AS review_count`;
const FROM = 'FROM products p JOIN categories c ON c.id = p.category_id AND c.is_visible = 1';

const SORTS = {
  newest: 'p.created_at DESC, p.id DESC',
  popular: 'p.sold_count DESC, p.id DESC',
  price_asc: `${SALE_PRICE} ASC, p.id`,
  price_desc: `${SALE_PRICE} DESC, p.id`,
};

exports.list = async (req, res) => {
  const q = req.query;
  const where = ['p.is_available = 1'];
  const params = [];
  const search = v.text(q.search, 'Search', { max: 100, optional: true });
  if (search) {
    const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)');
    params.push(like, like, like);
  }
  if (q.category) { where.push('c.slug = ?'); params.push(String(q.category)); }
  if (q.ids) { where.push('p.id IN (?)'); params.push(String(q.ids).split(',').slice(0, 50).map(Number).filter(Boolean).concat(0)); }
  const min = v.number(q.min, 'Minimum price', { optional: true });
  const max = v.number(q.max, 'Maximum price', { optional: true });
  if (min !== null) { where.push(`${SALE_PRICE} >= ?`); params.push(min); }
  if (max !== null) { where.push(`${SALE_PRICE} <= ?`); params.push(max); }
  if (q.inStock === '1') where.push('p.stock > 0');
  if (q.trending === '1') where.push('p.is_trending = 1');
  if (q.featured === '1') where.push('p.is_featured = 1');
  if (q.deals === '1') where.push('p.discount_percent > 0');

  const limit = v.number(q.limit, 'Limit', { min: 1, max: 48, integer: true, optional: true }) || 12;
  const page = v.number(q.page, 'Page', { min: 1, max: 10000, integer: true, optional: true }) || 1;
  const sort = Object.hasOwn(SORTS, q.sort) ? SORTS[q.sort] : (q.deals === '1' ? 'p.discount_percent DESC, p.id' : SORTS.newest);
  const condition = `WHERE ${where.join(' AND ')}`;

  const [[{ total }], products] = await Promise.all([
    query(`SELECT COUNT(*) AS total ${FROM} ${condition}`, params),
    query(`SELECT ${CARD_FIELDS} ${FROM} ${condition} ORDER BY ${sort} LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]),
  ]);
  res.json({ products, total, page, pages: Math.ceil(total / limit) });
};

exports.details = async (req, res) => {
  const [product] = await query(`SELECT ${CARD_FIELDS}, p.description, p.category_id ${FROM} WHERE p.slug = ?`, [req.params.slug]);
  if (!product) throw new v.ApiError(404, 'Product not found');
  const [images, reviews, related] = await Promise.all([
    query('SELECT path FROM product_images WHERE product_id = ? ORDER BY sort_order, id', [product.id]),
    query('SELECT r.rating, r.comment, r.created_at, u.name FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.id DESC LIMIT 30', [product.id]),
    query(`SELECT ${CARD_FIELDS} ${FROM} WHERE p.category_id = ? AND p.id <> ? AND p.is_available = 1 ORDER BY p.sold_count DESC LIMIT 4`, [product.category_id, product.id]),
  ]);
  res.json({ product, images: images.map((i) => i.path), reviews, related });
};

// Only customers who received the product may review it.
exports.addReview = async (req, res) => {
  const productId = v.id(req.params.id);
  const rating = v.number(req.body.rating, 'Rating', { min: 1, max: 5, integer: true });
  const comment = v.text(req.body.comment, 'Comment', { max: 600, optional: true });
  const [bought] = await query(
    "SELECT 1 FROM orders o JOIN order_items i ON i.order_id = o.id WHERE o.user_id = ? AND i.product_id = ? AND o.status = 'delivered' LIMIT 1",
    [req.user.id, productId],
  );
  if (!bought) throw new v.ApiError(403, 'You can review a product after it has been delivered to you');
  await query('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)', [productId, req.user.id, rating, comment]);
  res.json({ ok: true });
};
