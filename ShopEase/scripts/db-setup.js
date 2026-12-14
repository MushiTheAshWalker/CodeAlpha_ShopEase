// Creates the database, tables, sample data and your admin account.
// Safe to run again: it keeps existing data.
// "npm run db:setup:online" does the same using .env.online.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const config = require('../config/env');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', 'database', file), 'utf8');

async function main() {
  const { email, password } = config.admin;
  if (!email || password.length < 8) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of 8+ characters in .env');

  const { database, ...server } = config.db;
  const conn = await mysql.createConnection({ ...server, multipleStatements: true });
  await conn.query('CREATE DATABASE IF NOT EXISTS ??', [database]);
  await conn.query('USE ??', [database]);
  await conn.query(read('schema.sql'));

  const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM categories');
  if (total === 0) {
    await conn.query(read('sample-data.sql'));
    console.log('Sample data added.');
  }
  // The logo is edited in Admin > Media Manager.
  await conn.query("INSERT IGNORE INTO banners (slot, title, link, image_path) VALUES ('logo', 'ShopEase', '/', '/images/logo/shopease-logo.svg')");
  const [[admin]] = await conn.query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (!admin) {
    await conn.query("INSERT INTO users (name, email, password_hash, role) VALUES ('Store Admin', ?, ?, 'admin')", [email.toLowerCase(), await bcrypt.hash(password, 12)]);
    console.log(`Admin account created for ${email}`);
  } else {
    console.log('That admin email already exists; its password was not changed.');
  }
  await conn.end();
  console.log('Database is ready.');
}

main().catch((error) => {
  console.error(`Database setup failed: ${error.message || error.code}`);
  process.exit(1);
});
