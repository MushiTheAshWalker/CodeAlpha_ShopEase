// Admin: products, categories, product images and homepage banners.
const { query, transaction } = require('../config/database');
const images = require('../services/imageService');
const v = require('../utils/validate');

async function uniqueSlug(table, name, ignoreId = 0) {
  const base = v.slugify(name).slice(0, 150);
  let slug = base;
  for (let n = 2; ; n += 1) {
    const [row] = await query('SELECT id FROM ?? WHERE slug = ? AND id <> ?', [table, slug, ignoreId]);
    if (!row) return slug;
    slug = `${base}-${n}`;
  }
}

const found = (row, label) => { if (!row) throw new v.ApiError(404, `${label} not found`); return row; };

// ---- Products ----
exports.listProducts = async (req, res) => {
  res.json({
    products: await query(`SELECT p.*, c.name AS category_name,
      (SELECT path FROM product_images i WHERE i.product_id = p.id ORDER BY sort_order, id LIMIT 1) AS image
      FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id DESC`),
  });
};

exports.getProduct = async (req, res) => {
  const id = v.id(req.params.id);
  const [product] = await query('SELECT * FROM products WHERE id = ?', [id]);
  found(product, 'Product');
  res.json({ product, images: await query('SELECT id, path FROM product_images WHERE product_id = ? ORDER BY sort_order, id', [id]) });
};

exports.saveProduct = async (req, res) => {
  const b = req.body;
  const id = req.params.id ? v.id(req.params.id) : null;
  const product = {
    name: v.text(b.name, 'Name', { max: 150 }),
    category_id: v.id(b.category_id, 'Category'),
    description: v.text(b.description, 'Description', { max: 3000 }),
    price: v.number(b.price, 'Price', { min: 1 }),
    discount_percent: v.number(b.discount_percent, 'Discount', { max: 90, integer: true }),
    stock: v.number(b.stock, 'Stock', { max: 1000000, integer: true }),
    is_available: v.flag(b.is_available),
    is_trending: v.flag(b.is_trending),
    is_featured: v.flag(b.is_featured),
  };
  found((await query('SELECT id FROM categories WHERE id = ?', [product.category_id]))[0], 'Category');
  if (id) found((await query('SELECT id FROM products WHERE id = ?', [id]))[0], 'Product');
  product.slug = await uniqueSlug('products', product.name, id || 0);
  if (id) {
    await query('UPDATE products SET ? WHERE id = ?', [product, id]);
    return res.json({ id });
  }
  const result = await query('INSERT INTO products SET ?', [product]);
  res.status(201).json({ id: result.insertId });
};

// Past orders keep their own copy of the name and price, so deleting is safe.
exports.deleteProduct = async (req, res) => {
  const id = v.id(req.params.id);
  const files = await query('SELECT path FROM product_images WHERE product_id = ?', [id]);
  const used = new Set((await query('SELECT image_path FROM order_items WHERE product_id = ?', [id])).map((r) => r.image_path));
  const result = await query('DELETE FROM products WHERE id = ?', [id]);
  if (!result.affectedRows) throw new v.ApiError(404, 'Product not found');
  await Promise.all(files.filter((f) => !used.has(f.path)).map((f) => images.remove(f.path)));
  res.json({ ok: true });
};

// ---- Product images (the first one is the main image) ----
// Deletes a file only when nothing (including order history) still uses it.
async function removeIfUnused(imagePath) {
  const [row] = await query(
    `SELECT (SELECT COUNT(*) FROM product_images WHERE path = ?) + (SELECT COUNT(*) FROM order_items WHERE image_path = ?) AS uses_count`,
    [imagePath, imagePath],
  );
  if (!Number(row.uses_count)) await images.remove(imagePath);
}

exports.addImages = async (req, res) => {
  const productId = v.id(req.params.id);
  found((await query('SELECT id FROM products WHERE id = ?', [productId]))[0], 'Product');
  if (!req.files?.length) throw v.bad('Choose at least one image');
  const [{ last }] = await query('SELECT COALESCE(MAX(sort_order), -1) AS last FROM product_images WHERE product_id = ?', [productId]);
  let order = Number(last);
  for (const file of req.files) {
    const imagePath = await images.save(file, 'products');
    order += 1;
    await query('INSERT INTO product_images (product_id, path, sort_order) VALUES (?, ?, ?)', [productId, imagePath, order]);
  }
  res.status(201).json({ ok: true });
};

exports.replaceImage = async (req, res) => {
  const id = v.id(req.params.imageId);
  const image = found((await query('SELECT path FROM product_images WHERE id = ?', [id]))[0], 'Image');
  const imagePath = await images.save(req.file, 'products');
  await query('UPDATE product_images SET path = ? WHERE id = ?', [imagePath, id]);
  await removeIfUnused(image.path);
  res.json({ ok: true });
};

exports.deleteImage = async (req, res) => {
  const id = v.id(req.params.imageId);
  const image = found((await query('SELECT path FROM product_images WHERE id = ?', [id]))[0], 'Image');
  await query('DELETE FROM product_images WHERE id = ?', [id]);
  await removeIfUnused(image.path);
  res.json({ ok: true });
};

exports.reorderImages = async (req, res) => {
  const productId = v.id(req.params.id);
  const ids = Array.isArray(req.body.ids) ? req.body.ids.map((x) => v.id(x)) : [];
  await transaction(async (run) => {
    for (const [position, id] of ids.entries()) {
      await run('UPDATE product_images SET sort_order = ? WHERE id = ? AND product_id = ?', [position, id, productId]);
    }
  });
  res.json({ ok: true });
};

// ---- Categories ----
exports.listCategories = async (req, res) => {
  res.json({ categories: await query('SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count FROM categories c ORDER BY sort_order, name') });
};

exports.saveCategory = async (req, res) => {
  const id = req.params.id ? v.id(req.params.id) : null;
  const old = id ? found((await query('SELECT * FROM categories WHERE id = ?', [id]))[0], 'Category') : null;
  const category = {
    name: v.text(req.body.name, 'Name', { max: 80 }),
    sort_order: v.number(req.body.sort_order, 'Order', { max: 999, integer: true, optional: true }) ?? 0,
    is_visible: v.flag(req.body.is_visible),
  };
  category.slug = await uniqueSlug('categories', category.name, id || 0);
  if (req.file) category.image_path = await images.save(req.file, 'categories');
  else if (!old) category.image_path = '/images/placeholder.svg';
  if (old) await query('UPDATE categories SET ? WHERE id = ?', [category, id]);
  else await query('INSERT INTO categories SET ?', [category]);
  if (old && req.file) await images.remove(old.image_path);
  res.json({ ok: true });
};

exports.deleteCategory = async (req, res) => {
  const id = v.id(req.params.id);
  const category = found((await query('SELECT * FROM categories WHERE id = ?', [id]))[0], 'Category');
  const [{ total }] = await query('SELECT COUNT(*) AS total FROM products WHERE category_id = ?', [id]);
  if (total) throw v.bad(`Move or delete its ${total} product(s) first, or hide the category`);
  await query('DELETE FROM categories WHERE id = ?', [id]);
  await images.remove(category.image_path);
  res.json({ ok: true });
};

// ---- Homepage banners ----
exports.listBanners = async (req, res) => res.json({ banners: await query('SELECT * FROM banners ORDER BY id') });

exports.saveBanner = async (req, res) => {
  const old = found((await query('SELECT * FROM banners WHERE slot = ?', [req.params.slot]))[0], 'Banner');
  const link = v.text(req.body.link, 'Link', { max: 255 });
  if (!/^\/(?!\/)/.test(link)) throw v.bad('Link must start with / (a page on this site)');
  const banner = {
    title: v.text(req.body.title, 'Title', { max: 120 }),
    subtitle: v.text(req.body.subtitle, 'Text', { max: 255, optional: true }),
    link,
  };
  if (req.file) banner.image_path = await images.save(req.file, 'banners');
  await query('UPDATE banners SET ? WHERE slot = ?', [banner, old.slot]);
  if (req.file) await images.remove(old.image_path);
  res.json({ ok: true });
};
