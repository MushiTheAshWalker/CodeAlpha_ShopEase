// The one product card used by the homepage, listing, wishlist and related items.
import { html, money, imageOr, toast } from './ui.js';
import { state, addToCart, toggleWish } from './store.js';

export const productUrl = (slug) => `/pages/product-details.html?item=${encodeURIComponent(slug)}`;

export const priceBlock = (p) => html`<p class="price">${money(p.sale_price)}
  ${p.discount_percent > 0 && html`<del>${money(p.price)}</del><span class="off">${p.discount_percent}% off</span>`}</p>`;

export const stars = (rating, count) => (count
  ? html`<p class="stars" aria-label="Rated ${rating} out of 5">${'★'.repeat(Math.round(rating))}${'☆'.repeat(5 - Math.round(rating))} <span>${Number(rating).toFixed(1)} (${count})</span></p>`
  : html`<p class="stars"><span>No reviews yet</span></p>`);

export const stockText = (p) => (p.stock < 1 ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock');

export function productCard(p) {
  const saved = state.wishlist.has(p.id);
  return html`<article class="card">
    <a class="card-image" href="${productUrl(p.slug)}"><img src="${imageOr(p.image)}" alt="${p.name}" loading="lazy"></a>
    <button class="wish" data-wish="${p.id}" aria-label="Save to wishlist" aria-pressed="${saved}">${saved ? '♥' : '♡'}</button>
    <div class="card-body">
      <h3><a href="${productUrl(p.slug)}">${p.name}</a></h3>
      ${priceBlock(p)}
      ${stars(p.rating, p.review_count)}
      <p class="small ${p.stock <= 5 ? 'off' : 'muted'}">${stockText(p)}</p>
    </div>
    <button class="btn sm" data-add="${p.id}" ${p.stock < 1 && 'disabled'}>Add to Cart</button>
  </article>`;
}

// One click listener handles the buttons on every card.
document.addEventListener('click', async (event) => {
  const add = event.target.closest('[data-add]');
  const wish = event.target.closest('[data-wish]');
  try {
    if (add) { await addToCart(Number(add.dataset.add)); toast('Added to your cart'); }
    if (wish) {
      const saved = await toggleWish(Number(wish.dataset.wish));
      wish.textContent = saved ? '♥' : '♡';
      wish.setAttribute('aria-pressed', saved);
      document.dispatchEvent(new Event('wishlist-changed'));
    }
  } catch (error) { toast(error.message, true); }
});
