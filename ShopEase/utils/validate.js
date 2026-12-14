// Small input checks shared by the controllers.
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const bad = (message) => new ApiError(400, message);

function text(value, label, { max = 255, min = 1, optional = false } = {}) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!clean && optional) return '';
  if (clean.length < min) throw bad(min > 1 ? `${label} must be at least ${min} characters` : `${label} is required`);
  if (clean.length > max) throw bad(`${label} is too long`);
  return clean;
}

function number(value, label, { min = 0, max = 1e8, integer = false, optional = false } = {}) {
  if (value === '' || value === undefined || value === null) {
    if (optional) return null;
    throw bad(`${label} is required`);
  }
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
    throw bad(`${label} is not valid`);
  }
  return n;
}

function email(value) {
  const clean = text(value, 'Email', { max: 190 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw bad('Enter a valid email address');
  return clean;
}

function phone(value) {
  const clean = text(value, 'Phone number', { max: 20 }).replace(/[\s-]/g, '');
  if (!/^\+?\d{10,15}$/.test(clean)) throw bad('Enter a valid phone number');
  return clean;
}

const id = (value, label = 'ID') => number(value, label, { min: 1, integer: true });
const flag = (value) => (value === true || value === 1 || value === '1' || value === 'true' ? 1 : 0);
const slugify = (value) => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';

module.exports = { ApiError, bad, text, number, email, phone, id, flag, slugify };
