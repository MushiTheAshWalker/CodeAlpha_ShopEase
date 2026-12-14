// Copies the shop you prepared on your computer to the live site:
// categories, products, images, banners and settings.
// Customers, orders and reviews are NOT copied. It refuses to run once the live
// shop has orders, so it cannot wipe real activity.
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const config = require('../config/env'); // your local .env

const root = path.join(__dirname, '..');
const TABLES = ['categories', 'products', 'product_images', 'banners', 'settings']; // parents first
const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

async function connect(options) {
  const conn = await mysql.createConnection({ ...options, timezone: 'Z' });
  await conn.query("SET time_zone = '+00:00'");
  return conn;
}

async function main() {
  const file = path.join(root, '.env.online');
  if (!fs.existsSync(file)) throw new Error('Create .env.online first (copy .env.online.example)');
  const online = dotenv.parse(fs.readFileSync(file));
  const missing = ['DB_HOST', 'DB_PASSWORD', 'DB_NAME', 'S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'].filter((k) => !online[k]);
  if (missing.length) throw new Error(`Fill these in .env.online: ${missing.join(', ')}`);

  const local = await connect(config.db);
  const live = await connect({
    host: online.DB_HOST, port: Number(online.DB_PORT) || 3306, user: online.DB_USER,
    password: online.DB_PASSWORD, database: online.DB_NAME,
    ssl: online.DB_SSL === 'false' ? undefined : { rejectUnauthorized: online.DB_SSL === 'true' },
  });
  const [[{ orders }]] = await live.query('SELECT COUNT(*) AS orders FROM orders');
  if (orders) throw new Error('The live shop already has orders. Make changes in the live Admin instead.');

  // Read everything and check every uploaded file exists before changing anything.
  const data = {};
  for (const table of TABLES) [data[table]] = await local.query('SELECT * FROM ??', [table]);
  const used = [...data.categories.map((r) => r.image_path), ...data.product_images.map((r) => r.path), ...data.banners.map((r) => r.image_path)];
  const uploads = [...new Set(used.filter((p) => p.startsWith('/uploads/')))];
  const lost = uploads.filter((p) => !fs.existsSync(path.join(root, p)));
  if (lost.length) throw new Error(`These images are missing on your computer, replace them in Admin: ${lost.join(', ')}`);

  const s3 = new S3Client({
    endpoint: online.S3_ENDPOINT, region: online.S3_REGION || 'auto',
    forcePathStyle: online.S3_FORCE_PATH_STYLE === 'true',
    credentials: { accessKeyId: online.S3_ACCESS_KEY_ID, secretAccessKey: online.S3_SECRET_ACCESS_KEY },
    requestChecksumCalculation: 'WHEN_REQUIRED',
  });
  for (const [i, imagePath] of uploads.entries()) {
    await s3.send(new PutObjectCommand({
      Bucket: online.S3_BUCKET, Key: imagePath.slice('/uploads/'.length),
      Body: fs.readFileSync(path.join(root, imagePath)), ContentType: TYPES[path.extname(imagePath)],
    }));
    console.log(`Uploaded image ${i + 1} of ${uploads.length}`);
  }

  await live.beginTransaction(); // all or nothing
  for (const table of [...TABLES].reverse()) await live.query('DELETE FROM ??', [table]);
  for (const table of TABLES) {
    for (const row of data[table]) await live.query('INSERT INTO ?? SET ?', [table, row]);
    console.log(`Copied ${data[table].length} rows: ${table}`);
  }
  await live.commit();
  await Promise.all([local.end(), live.end()]);
  console.log('Done. Your catalog and images are on the live site.');
}

main().catch((error) => {
  console.error(`Publish stopped: ${error.message || error.code}`);
  process.exit(1);
});
