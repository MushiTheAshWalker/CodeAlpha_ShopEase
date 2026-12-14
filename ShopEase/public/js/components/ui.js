// Small helpers used everywhere.

// html`...` escapes every inserted value, which prevents script injection (XSS).
class Safe {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function render(value) {
  if (Array.isArray(value)) return value.map(render).join('');
  if (value instanceof Safe) return value.value;
  if (value === null || value === undefined || value === false) return '';
  return escape(value);
}
export const html = (strings, ...values) => new Safe(strings.reduce((out, part, i) => out + part + (i < values.length ? render(values[i]) : ''), ''));
export const put = (element, content) => { element.innerHTML = render(content); };

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const params = new URLSearchParams(location.search);
export const money = (value) => {
  const amount = Number(value || 0);
  const decimals = Number.isInteger(amount) ? 0 : 2;
  return `৳${amount.toLocaleString('en-BD', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
};
export const dateTime = (value) => new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
export const dateOnly = (value) => new Date(value).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
export const imageOr = (path) => path || '/images/placeholder.svg';

export const STATUS_LABELS = {
  placed: 'Order Placed', confirmed: 'Order Confirmed', processing: 'Processing', packed: 'Packed',
  shipped: 'Shipped / In Transit', out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};
export const badge = (status) => html`<span class="badge ${status}">${STATUS_LABELS[status] || status}</span>`;

export function toast(message, isError = false) {
  $('.toast')?.remove();
  const box = document.createElement('div');
  box.className = `toast${isError ? ' error' : ''}`;
  box.setAttribute('role', 'status');
  box.textContent = message;
  document.body.append(box);
  setTimeout(() => box.remove(), 3500);
}

export const formData = (form) => Object.fromEntries(new FormData(form));

// Handles a form submit: blocks double clicks and shows errors.
export function onSubmit(form, handler) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('button[type="submit"]', form) || $('button:not([type])', form);
    if (button) button.disabled = true;
    try { await handler(formData(form), form); } catch (error) { toast(error.message, true); }
    if (button) button.disabled = false;
  });
}

// A failed image falls back to the placeholder.
document.addEventListener('error', (event) => {
  const img = event.target;
  if (img.tagName === 'IMG' && !img.classList.contains('leaflet-tile') && !img.src.endsWith('/images/placeholder.svg')) img.src = '/images/placeholder.svg';
}, true);
