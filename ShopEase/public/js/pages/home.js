import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, imageOr, onSubmit, toast } from '../components/ui.js';
import { productCard } from '../components/productCard.js';

const promo = (b) => b && html`<a class="promo" href="${b.link}">
  <img src="${imageOr(b.image_path)}" alt="" loading="lazy">
  <div><h3>${b.title}</h3><p class="muted small">${b.subtitle}</p></div></a>`;

const shelf = (title, link, products) => products.length > 0 && html`<section class="section container">
  <div class="section-head"><h2>${title}</h2><a class="link" href="${link}">View all</a></div>
  <div class="product-grid">${products.map(productCard)}</div></section>`;

initPage(async ({ store, categories, app }) => {
  const [trending, deals, newest, featured] = await Promise.all([
    api.get('/products?trending=1&limit=8&sort=popular'),
    api.get('/products?deals=1&limit=4'),
    api.get('/products?sort=newest&limit=4'),
    api.get('/products?featured=1&limit=4'),
  ]);
  const { hero, deal, arrivals, offers, collection_home: home, collection_style: style } = store.banners;
  // The Deal of the Day card links straight to the biggest discount.
  const top = deals.products[0];
  const dealCard = top && deal && { ...deal, subtitle: `${top.name}: ${top.discount_percent}% off`, link: `/pages/product-details.html?item=${top.slug}` };

  put(app, html`
    <section class="hero"><div class="container">
      <div class="stack">
        <h1>${hero.title}</h1>
        <p>${hero.subtitle}</p>
        <div class="row"><a class="btn" href="${hero.link}">Shop Now</a><a class="link" href="#collections">Explore Collections</a></div>
        <ul class="trust"><li>Cash on Delivery</li><li>Easy returns</li><li>Order tracking</li></ul>
      </div>
      <img src="${imageOr(hero.image_path)}" alt="A selection of home and lifestyle products">
    </div></section>

    <section class="section container">
      <div class="section-head"><h2>Shop by category</h2></div>
      <div class="category-grid">${categories.map((c) => html`<a class="category-card" href="/pages/products.html?category=${c.slug}">
        <img src="${imageOr(c.image_path)}" alt="" loading="lazy">${c.name}</a>`)}</div>
    </section>

    <section class="section container"><div class="promo-grid">${promo(dealCard || deal)}${promo(arrivals)}${promo(offers)}</div></section>
    ${shelf('Trending now', '/pages/products.html?sort=popular', trending.products)}
    ${shelf('New arrivals', '/pages/products.html?sort=newest', newest.products)}

    <section class="section container" id="collections">
      <div class="section-head"><h2>Featured collections</h2></div>
      <div class="collections">${promo(home)}${promo(style)}</div>
      <div class="product-grid">${featured.products.map(productCard)}</div>
    </section>

    <section class="newsletter"><div class="container">
      <h2>Stay in the loop</h2><p>New arrivals and offers, by email.</p>
      <form id="newsletter"><input type="email" name="email" placeholder="you@example.com" aria-label="Email address" required><button class="btn">Subscribe</button></form>
    </div></section>`);

  onSubmit($('#newsletter'), async (data, form) => {
    toast((await api.post('/newsletter', data)).message);
    form.reset();
  });
});
