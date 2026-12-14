const bcrypt = require('bcryptjs');
const { query, transaction } = require('../config/database');
const { startSession, endSession } = require('../middleware/authMiddleware');
const v = require('../utils/validate');
const verification = require('../services/verificationService');
const locations = require('../config/locations');

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role });
// bcrypt only reads the first 72 bytes of a password.
function password(value) {
  if (typeof value !== 'string' || value.length < 8) throw v.bad('Password must be at least 8 characters');
  if (Buffer.byteLength(value) > 72) throw v.bad('Password is too long');
  return value;
}

exports.register = async (req, res) => {
  const user = { name: v.text(req.body.name, 'Name', { max: 100 }), email: v.email(req.body.email), phone: v.phone(req.body.phone) };
  const hash = await bcrypt.hash(password(req.body.password), 12);
  const [existing] = await query('SELECT id FROM users WHERE email = ?', [user.email]);
  if (existing) throw new v.ApiError(409, 'An account with this email already exists');
  const result = await query('INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)', [user.name, user.email, user.phone, hash]);
  startSession(res, result.insertId);
  // Sent in the background so a slow email service does not delay sign-up.
  verification.start({ ...user, id: result.insertId }).catch((error) => console.warn(error.message));
  res.status(201).json({ user: publicUser({ ...user, id: result.insertId, role: 'customer' }) });
};

async function checkLogin(req) {
  const email = v.email(req.body.email);
  const [user] = await query('SELECT * FROM users WHERE email = ?', [email]);
  const ok = user && await bcrypt.compare(String(req.body.password || ''), user.password_hash);
  if (!ok || !user.is_active) throw new v.ApiError(401, 'Wrong email or password');
  return user;
}

exports.login = async (req, res) => {
  const user = await checkLogin(req);
  startSession(res, user.id);
  res.json({ user: publicUser(user) });
};

exports.adminLogin = async (req, res) => {
  const user = await checkLogin(req);
  if (user.role !== 'admin') throw new v.ApiError(403, 'This account is not an administrator');
  startSession(res, user.id);
  res.json({ user: publicUser(user) });
};

exports.logout = (req, res) => { endSession(res); res.json({ ok: true }); };
exports.me = async (req, res) => {
  if (!req.user) return res.json({ user: null });
  res.json({ user: { ...publicUser(req.user), emailVerified: await verification.isVerified(req.user.id) } });
};

exports.verifyEmail = async (req, res) => {
  const token = v.text(req.body.token, 'Token', { max: 100 });
  if (!await verification.confirm(token)) throw v.bad('This link is invalid or has expired');
  res.json({ ok: true });
};

exports.resendVerification = async (req, res) => {
  if (await verification.isVerified(req.user.id)) return res.json({ message: 'Your email is already confirmed' });
  if (!await verification.start(req.user)) throw new v.ApiError(502, 'The email could not be sent. Please try again later.');
  res.json({ message: 'Confirmation email sent. Check your inbox and spam folder.' });
};

exports.updateProfile = async (req, res) => {
  const name = v.text(req.body.name, 'Name', { max: 100 });
  const phone = v.phone(req.body.phone);
  await query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);
  if (req.body.newPassword) {
    const [row] = await query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!await bcrypt.compare(String(req.body.currentPassword || ''), row.password_hash)) throw v.bad('Current password is wrong');
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(password(req.body.newPassword), 12), req.user.id]);
  }
  res.json({ ok: true });
};

// ---- Delivery addresses (always limited to the logged-in user) ----
function readAddress(body) {
  const address = {
    full_name: v.text(body.full_name, 'Full name', { max: 100 }),
    phone: v.phone(body.phone),
    division: v.text(body.division, 'Division', { max: 50 }),
    district: v.text(body.district, 'District', { max: 50 }),
    area: v.text(body.area, 'Area', { max: 100 }),
    address: v.text(body.address, 'Full address', { max: 255 }),
    is_default: v.flag(body.is_default),
  };
  if (!locations[address.division]?.includes(address.district)) throw v.bad('Choose a district in that division');
  return address;
}

exports.listAddresses = async (req, res) => {
  res.json({ addresses: await query('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [req.user.id]) });
};

exports.saveAddress = async (req, res) => {
  const address = readAddress(req.body);
  const addressId = req.params.id ? v.id(req.params.id) : null;
  await transaction(async (run) => {
    if (address.is_default) await run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    if (!addressId) return run('INSERT INTO addresses SET ?', [{ ...address, user_id: req.user.id }]);
    const result = await run('UPDATE addresses SET ? WHERE id = ? AND user_id = ?', [address, addressId, req.user.id]);
    if (!result.affectedRows) throw new v.ApiError(404, 'Address not found');
  });
  res.json({ ok: true });
};

exports.deleteAddress = async (req, res) => {
  const result = await query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [v.id(req.params.id), req.user.id]);
  if (!result.affectedRows) throw new v.ApiError(404, 'Address not found');
  res.json({ ok: true });
};
