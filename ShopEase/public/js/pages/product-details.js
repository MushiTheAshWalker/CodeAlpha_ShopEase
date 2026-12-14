import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, $$, params, imageOr, dateOnly, toast, onSubmit } from '../components/ui.js';
import { state, addToCart, toggleWish } from '../components/store.js';
import { productCard, priceBlock, stars, stockText } from '../components/productCard.js';

initPage(async ({ app }) => {
  const { product: p, images, reviews, related } = await api.get(`/products/${encodeURIComponent(params.get('item') || '')}`);
  document.title = `${p.name} | ShopEase`;
  const soldOut = p.stock < 1 || !p.is_available;
  const list = images.length ? images : [imageOr()];

  put(app, html`
    <p class="small muted"><a href="/">Home</a> / <a href="/pages/products.html?category=${p.category_slug}">${p.category_name}</a></p>
    <div class="detail">
      <div>
        <img class="gallery-main" id="main-image" src="${list[0]}" alt="${p.name}">
        <div class="thumbs">${list.map((src, i) => html`<button class="${i === 0 && 'active'}" data-image="${src}" aria-label="Show image ${i + 1}"><img src="${src}" alt=""></button>`)}</div>
      </div>
      <div class="stack">
        <h1>${p.name}</h1>
        ${stars(p.rating, p.review_count)}
        ${priceBlock(p)}
        <p>${p.description}</p>
        <p class="${soldOut ? 'off' : 'muted'}">${soldOut ? 'Out of stock' : stockText(p)}</p>
        <div class="row">
          <label>Quantity<input class="quantity" id="quantity" type="number" min="1" max="${Math.min(20, p.stock)}" value="1" ${soldOut && 'disabled'}></label>
        </div>
        <div class="row">
          <button class="btn" id="add" ${soldOut && 'disabled'}>Add to Cart</button>
          <button class="btn outline" id="save">${state.wishlist.has(p.id) ? '♥ In your wishlist' : '♡ Add to Wishlist'}</button>
        </div>
      </div>
    </div>
    <section class="section">
      <h2>Ratings and reviews</h2>
      ${reviews.length ? reviews.map((r) => html`<div class="review"><strong>${r.name}</strong> <span class="stars">${'★'.repeat(r.rating)}</span><p>${r.comment}</p><p class="small muted">${dateOnly(r.created_at)}</p></div>`) : html`<p class="muted">No reviews yet.</p>`}
      ${state.user && html`<form id="review" class="panel stack" style="max-width:520px;margin-top:16px">
        <h3>Write a review</h3><p class="small muted">Available after this product has been delivered to you.</p>
        <label>Rating<select name="rating">${[5, 4, 3, 2, 1].map((n) => html`<option value="${n}">${n} star(s)</option>`)}</select></label>
        <label>Comment<textarea name="comment" maxlength="600"></textarea></label>
        <button class="btn">Submit review</button></form>`}
    </section>
    ${related.length > 0 && html`<section class="section"><div class="section-head"><h2>Related products</h2></div><div class="product-grid">${related.map(productCard)}</div></section>`}`);

  $$('[data-image]').forEach((button) => button.addEventListener('click', () => {
    $('#main-image').src = button.dataset.image;
    $$('[data-image]').forEach((b) => b.classList.toggle('active', b === button));
  }));
  $('#add').addEventListener('click', async () => {
    const quantity = Math.floor(Number($('#quantity').value));
    if (!(quantity >= 1 && quantity <= Math.min(20, p.stock))) return toast(`Choose a quantity from 1 to ${Math.min(20, p.stock)}`, true);
    try { await addToCart(p.id, quantity); toast('Added to your cart'); } catch (error) { toast(error.message, true); }
  });
  $('#save').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const saved = await toggleWish(p.id);
    button.textContent = saved ? '♥ In your wishlist' : '♡ Add to Wishlist';
  });
  if ($('#review')) onSubmit($('#review'), async (data) => { await api.post(`/products/${p.id}/reviews`, data); location.reload(); });
});
