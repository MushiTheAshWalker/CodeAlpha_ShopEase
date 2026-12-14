// Order totals, shared by cart, checkout and tracking.
import { html, money } from './ui.js';

export const totals = ({ subtotal, discount, delivery, total }) => html`<dl class="totals">
  <dt>Subtotal</dt><dd>${money(subtotal)}</dd>
  <dt>Discount</dt><dd>−${money(discount)}</dd>
  <dt>Delivery</dt><dd>${Number(delivery) ? money(delivery) : 'Free'}</dd>
  <dt class="grand">Total</dt><dd class="grand">${money(total)}</dd></dl>`;
