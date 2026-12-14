// The ONLY file that sends email (through Resend's HTTPS API).
// An email problem never breaks registration or checkout.
const config = require('../config/env');

const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const taka = (value) => `৳${Number(value).toFixed(2)}`;

const layout = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#24272a">
  <h2 style="color:#1f4d3a">ShopEase</h2><h3>${title}</h3>${body}</div>`;
const button = (url, label) => `<p><a href="${escape(url)}" style="background:#1f4d3a;color:#fff;padding:11px 20px;text-decoration:none;border-radius:4px">${label}</a></p>`;

async function send(to, subject, html) {
  if (!config.email.apiKey) {
    console.log(`[email not sent: RESEND_API_KEY is empty] "${subject}" to ${to}`);
    return false;
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.email.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: config.email.from, to: [to], subject, html }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) console.warn(`Email to ${to} failed (${response.status}): ${await response.text()}`);
    return response.ok;
  } catch (error) {
    console.warn(`Email to ${to} failed: ${error.message}`);
    return false;
  }
}

function sendVerification(user, token) {
  const url = `${config.siteUrl}/pages/verify-email.html?token=${token}`;
  // On your own computer without Resend, use the link printed in the terminal.
  if (!config.email.apiKey && !config.isProduction) console.log(`Confirmation link: ${url}`);
  return send(user.email, 'Confirm your ShopEase email', layout('Confirm your email',
    `<p>Hello ${escape(user.name)}, please confirm this email address. The link works for 24 hours.</p>${button(url, 'Confirm email')}`));
}

function sendOrderConfirmation(email, order) {
  const rows = order.items.map((i) => `<tr><td>${escape(i.product_name)} × ${i.quantity}</td><td align="right">${taka(i.unit_price * i.quantity)}</td></tr>`).join('');
  return send(email, `Order ${order.order_number} received`, layout('Thank you for your order',
    `<p>Hello ${escape(order.customer_name)}, we received order <b>${escape(order.order_number)}</b>.</p>
     <table width="100%" cellpadding="6">${rows}
       <tr><td>Delivery</td><td align="right">${taka(order.delivery_charge)}</td></tr>
       <tr><td><b>Total (Cash on Delivery)</b></td><td align="right"><b>${taka(order.total)}</b></td></tr></table>
     <p>Deliver to: ${escape(order.address)}, ${escape(order.area)}, ${escape(order.district)}</p>
     ${button(`${config.siteUrl}/pages/order-tracking.html?order=${order.order_number}`, 'Track order')}`));
}

module.exports = { sendVerification, sendOrderConfirmation };
