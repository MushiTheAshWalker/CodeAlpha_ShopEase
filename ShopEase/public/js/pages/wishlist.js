import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put } from '../components/ui.js';
import { state, requireUser } from '../components/store.js';
import { productCard } from '../components/productCard.js';

initPage(async ({ app }) => {
  if (!requireUser()) return;
  async function draw() {
    const ids = [...state.wishlist];
    const { products } = ids.length ? await api.get(`/products?ids=${ids.join(',')}&limit=48`) : { products: [] };
    put(app, html`<h1>Your wishlist</h1>
      ${products.length ? html`<div class="product-grid section">${products.map(productCard)}</div>`
        : html`<div class="empty">Nothing saved yet.<a class="btn" href="/pages/products.html">Browse products</a></div>`}`);
  }
  document.addEventListener('wishlist-changed', draw);
  await draw();
});
