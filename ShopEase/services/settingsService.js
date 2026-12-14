// Store settings that the admin can edit.
const { query } = require('../config/database');

const KEYS = [
  'store_name', 'store_about', 'contact_email', 'contact_phone', 'contact_address',
  'announcement_shipping', 'announcement_returns',
  'delivery_inside_dhaka', 'delivery_outside_dhaka', 'free_shipping_over',
  'warehouse_name', 'warehouse_lat', 'warehouse_lng',
  'social_facebook', 'social_instagram', 'social_youtube',
];

async function getSettings() {
  const rows = await query('SELECT setting_key, setting_value FROM settings');
  return Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value]));
}

module.exports = { KEYS, getSettings };
