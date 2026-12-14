import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, money, imageOr, toast } from '../components/ui.js';
import { getCart, setCart } from '../components/store.js';
import { productUrl } from '../components/productCard.js';
import { totals } from '../components/summary.js';

initPage(async ({ app }) => {
  async function draw() {
    const items = getCart();
    if (!items.length) {
      put(app, html`<h1>Your cart</h1><div class="empty">Your cart is empty.<a class="btn" href="/pages/products.html">Start shopping</a></div>`);
      return;
    }
    const quote = await api.post('/cart/quote', { items });
    put(app, html`<h1>Your cart</h1><div class="split">
      <div class="panel">${quote.items.map((line) => html`<div class="line">
        <img src="${imageOr(line.image)}" alt="">
        <div><a href="${line.slug ? productUrl(line.slug) : '#'}"><strong>${line.name}</strong></a>
          <p class="small muted">${line.unitPrice ? `${money(line.unitPrice)} each` : ''}</p>
          ${line.problem && html`<p class="problem">${line.problem}</p>`}
          <button class="link small" data-remove="${line.productId}">Remove</button></div>
        <div class="row"><input type="number" min="1" max="20" value="${line.quantity}" data-quantity="${line.productId}" aria-label="Quantity of ${line.name}"><strong>${money(line.lineTotal)}</strong></div>
      </div>`)}</div>
      <aside class="panel"><h2>Summary</h2>
        ${totals({ ...quote, delivery: quote.deliveryCharge })}
        <p class="small muted">Delivery shown for Dhaka district. Checkout updates it for your district.</p>
        ${quote.canCheckout ? html`<a class="btn block" href="/pages/checkout.html">Proceed to checkout</a>`
          : html`<p class="problem">Fix the highlighted items to continue.</p>`}
      </aside></div>`);
  }
  const update = async (items) => {
    try { await setCart(items); await draw(); } catch (error) { toast(error.message, true); }
  };
  app.addEventListener('click', (event) => {
    const id = Number(event.target.dataset.remove);
    if (id) update(getCart().filter((i) => i.productId !== id));
  });
  app.addEventListener('change', (event) => {
    const id = Number(event.target.dataset.quantity);
    if (!id) return;
    const quantity = Math.min(20, Math.max(1, Math.floor(Number(event.target.value)) || 1));
    update(getCart().map((i) => (i.productId === id ? { ...i, quantity } : i)));
  });
  await draw();
});
