// Shared header and footer. Every customer page calls initPage().
import { api } from '../api/client.js';
import { html, put, $, params, toast } from './ui.js';
import { state, loadSession, cartCount, clearLocalCart } from './store.js';

function header(store, categories) {
  const s = store.settings;
  return html`<div class="announce"><div class="container">
      <div><span>${s.announcement_shipping}</span><span>${s.announcement_returns}</span></div>
      <nav><a href="/pages/order-tracking.html">Track Order</a><a href="/pages/info.html#support">Customer Support</a><a href="/pages/about.html">About</a></nav>
    </div></div>
    <header class="header">
      <div class="container header-main">
        <button class="menu-toggle" aria-label="Menu" aria-expanded="false">☰</button>
        <a class="logo" href="/"><img src="${store.banners.logo?.image_path || '/images/logo/shopease-logo.svg'}" alt="${s.store_name}"></a>
        <form class="search" action="/pages/products.html" role="search">
          <input name="search" type="search" placeholder="Search products" aria-label="Search products" value="${params.get('search') || ''}">
          <button class="btn">Search</button>
        </form>
        <nav class="header-links">
          <a href="/">Home</a>
          ${state.user
            ? html`<a href="/pages/account.html">${state.user.name.split(' ')[0]}</a><a href="/pages/orders.html">My Orders</a><button class="link-button" id="header-logout">Log out</button>`
            : html`<a href="/pages/login.html">Log in</a><a href="/pages/register.html">Sign up</a>`}
          <a href="/pages/wishlist.html">Wishlist</a>
          <a href="/pages/cart.html">Cart<span class="count" id="cart-count">${cartCount()}</span></a>
          ${state.user?.role === 'admin' && html`<a href="/admin/dashboard.html">Admin</a>`}
          <button class="link-button theme-toggle" data-theme-toggle aria-label="Switch between dark and light mode"></button>
        </nav>
      </div>
      <nav class="categories" aria-label="Categories"><div class="container">
        ${categories.map((c) => html`<a href="/pages/products.html?category=${c.slug}">${c.name}</a>`)}
      </div></nav>
    </header>`;
}

function footer(s) {
  const social = [['Facebook', s.social_facebook], ['Instagram', s.social_instagram], ['YouTube', s.social_youtube]];
  return html`<footer class="footer"><div class="container">
    <div class="footer-grid">
      <div><h3>About ${s.store_name}</h3><p>${s.store_about}</p></div>
      <div><h3>Help</h3><ul>
        <li><a href="/pages/info.html#support">Customer Support</a></li>
        <li><a href="/pages/order-tracking.html">Track Order</a></li>
        <li><a href="/pages/info.html#returns">Returns and Refunds</a></li>
      </ul></div>
      <div><h3>Company</h3><ul>
        <li><a href="/pages/about.html">About the developer</a></li>
        <li><a href="/pages/info.html#privacy">Privacy Policy</a></li>
        <li><a href="/pages/info.html#terms">Terms and Conditions</a></li>
        ${social.filter(([, url]) => url).map(([name, url]) => html`<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`)}
      </ul></div>
      <div id="contact"><h3>Contact</h3><ul>
        <li><a href="mailto:${s.contact_email}">${s.contact_email}</a></li>
        <li><a href="tel:${s.contact_phone}">${s.contact_phone}</a></li>
        <li>${s.contact_address}</li>
      </ul></div>
    </div>
    <p class="footer-bottom">© ${new Date().getFullYear()} ${s.store_name}. Cash on Delivery available.</p>
  </div></footer>`;
}

export async function initPage(render) {
  try {
    await loadSession();
    const [store, { categories }] = await Promise.all([api.get('/store'), api.get('/categories')]);
    put($('#site-header'), header(store, categories));
    put($('#site-footer'), footer(store.settings));
    $('#header-logout')?.addEventListener('click', async () => {
      await api.post('/auth/logout');
      clearLocalCart();
      location.href = '/';
    });
    $('.menu-toggle').addEventListener('click', (event) => {
      const open = $('.header').classList.toggle('open');
      event.currentTarget.setAttribute('aria-expanded', open);
    });
    document.addEventListener('cart-changed', () => { $('#cart-count').textContent = cartCount(); });
    await render?.({ store, categories, app: $('#app') });
  } catch (error) {
    console.error(error);
    put($('#app'), html`<div class="empty"><h2>Something went wrong</h2><p>${error.message}</p><a class="link" href="/">Go to homepage</a></div>`);
    toast(error.message, true);
  }
}
