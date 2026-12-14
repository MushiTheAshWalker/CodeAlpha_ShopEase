// Email confirmation links. Only a hash of each token is stored.
const crypto = require('crypto');
const { query } = require('../config/database');
const { sendVerification } = require('./emailService');

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

async function start(user) {
  const token = crypto.randomBytes(32).toString('hex');
  await query(
    `INSERT INTO email_verifications (user_id, token_hash, expires_at)
     VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 HOUR))
     ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash), expires_at = VALUES(expires_at)`,
    [user.id, hash(token)],
  );
  return sendVerification(user, token);
}

async function confirm(token) {
  const result = await query(
    'UPDATE email_verifications SET verified_at = COALESCE(verified_at, UTC_TIMESTAMP()) WHERE token_hash = ? AND (verified_at IS NOT NULL OR expires_at > UTC_TIMESTAMP())',
    [hash(token)],
  );
  return result.affectedRows > 0;
}

async function isVerified(userId) {
  const [row] = await query('SELECT verified_at FROM email_verifications WHERE user_id = ?', [userId]);
  return Boolean(row?.verified_at);
}

module.exports = { start, confirm, isVerified };
