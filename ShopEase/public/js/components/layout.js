// Shared header and footer. Every customer page calls initPage().
import { api } from '../api/client.js';
import { html, put, $, params, toast } from './ui.js';
import { state, loadSession, cartCount, clearLocalCart, readBoot, saveBoot } from './store.js';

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

// The free server sleeps when nobody visits and needs about a minute to wake up.
// Instead of an error, show a waiting message and keep trying until it answers.
const WAKE_LIMIT_MS = 4 * 60 * 1000; // give up after 4 minutes
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A small shopping bag that wakes up: asleep, yawns and stretches, opens its eyes, hops happily, drifts off again.
// The movement is done with CSS (see .sleeping-bag in main.css).
const SLEEPING_BAG = html`<svg class="sleeping-bag" viewBox="0 0 240 190" width="240" height="190" role="img" aria-label="A shopping bag waking up">
  <ellipse class="bag-shadow" cx="108" cy="172" rx="70" ry="9"/>
  <g class="bag-all">
    <path class="bag-handle" d="M78 62 C78 14 138 14 138 62" fill="none" stroke-width="9" stroke-linecap="round"/>
    <path class="bag-side" d="M140 58 L172 70 L180 160 Q180 168 172 168 L150 168 Z"/>
    <path class="bag-body" d="M44 58 L146 58 L154 160 Q154 170 144 170 L50 170 Q40 170 40 160 Z"/>
    <path class="face-line eyes-closed" d="M70 108 Q79 116 88 108 M108 108 Q117 116 126 108"/>
    <g class="eyes-open"><g class="blink">
      <circle class="eye-white" cx="79" cy="107" r="10"/><circle class="eye-white" cx="117" cy="107" r="10"/>
      <circle class="eye-dot" cx="80" cy="109" r="5.5"/><circle class="eye-dot" cx="118" cy="109" r="5.5"/>
      <circle class="eye-white" cx="82" cy="106" r="1.8"/><circle class="eye-white" cx="120" cy="106" r="1.8"/>
    </g></g>
    <path class="face-line mouth-sleep" d="M91 129 Q98 134 105 129"/>
    <ellipse class="mouth-fill mouth-yawn" cx="98" cy="131" rx="7" ry="9"/>
    <path class="mouth-fill mouth-happy" d="M85 124 Q98 143 111 124 Z"/>
    <ellipse class="bag-cheek" cx="62" cy="123" rx="7" ry="4"/><ellipse class="bag-cheek" cx="134" cy="123" rx="7" ry="4"/>
  </g>
  <text class="zz zz1" x="176" y="52">Z</text><text class="zz zz2" x="194" y="34">Z</text><text class="zz zz3" x="210" y="18">Z</text>
  <g transform="translate(20 62)"><path class="spark spark1" d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z"/></g>
  <g transform="translate(198 92)"><path class="spark spark2" d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z"/></g>
  <g transform="translate(24 140)"><path class="spark spark3" d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z"/></g>
</svg>`;

function showWaiting(app, waited) {
  if (!$('.waking')) {
    put(app, html`<div class="waking" role="status" aria-live="polite">
      ${SLEEPING_BAG}
      <h2>The Shopkeeper is Waking Up.....</h2>
      <p class="welcome">Welcome To Our Shop</p>
      <div class="spinner" aria-hidden="true"></div>
      <p class="muted">This can take about a minute. The page will open by itself, so please keep it open.</p>
      <p class="muted" id="waking-time"></p></div>`);
  }
  const seconds = Math.round(waited / 1000);
  const label = $('#waking-time');
  if (label) label.textContent = seconds < 5 ? '' : `Waiting ${seconds} seconds…`;
}

// Runs a step; while the server is asleep, show the waiting screen and try again.
async function withPatience(app, step) {
  const started = Date.now();
  for (;;) {
    try {
      return await step();
    } catch (error) {
      const waited = Date.now() - started;
      // A plain 500 may be the database waking up, so allow a short retry only.
      const retry = (error.transient && waited < WAKE_LIMIT_MS) || (error.status === 500 && waited < 30000);
      if (!retry) throw error;
      showWaiting(app, waited);
      await sleep(3000);
    }
  }
}

async function fetchBoot() {
  await loadSession();
  const [store, { categories }] = await Promise.all([api.get('/store'), api.get('/categories')]);
  return { user: state.user, wishlistIds: [...state.wishlist], store, categories };
}

// Same data, same order of keys, so two copies can be compared.
const stable = (value) => JSON.stringify(value, (key, v) => (v && typeof v === 'object' && !Array.isArray(v)
  ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v));

// Draws the header and footer (again, if the shop's details changed).
function mountChrome(store, categories) {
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
}

// After the page is already on screen: fetch fresh data quietly and fix anything that changed.
const RELOADED = 'shopease_boot_reloaded';
async function refreshBoot(cached) {
  try {
    const fresh = await fetchBoot();
    saveBoot(fresh);
    const bigChange = (fresh.user?.id ?? null) !== (cached.user?.id ?? null)
      || stable(fresh.store) !== stable(cached.store) || stable(fresh.categories) !== stable(cached.categories);
    if (bigChange) {
      // Reload once so the whole page uses the new data. The flag stops this from ever looping.
      if (sessionStorage.getItem(RELOADED)) { sessionStorage.removeItem(RELOADED); mountChrome(fresh.store, fresh.categories); return; }
      sessionStorage.setItem(RELOADED, '1');
      location.reload();
      return;
    }
    sessionStorage.removeItem(RELOADED);
    if (stable(fresh.user) !== stable(cached.user)) mountChrome(fresh.store, fresh.categories); // e.g. name changed
  } catch { /* keep what is on screen; the page shows its own errors */ }
}

export async function initPage(render) {
  const app = $('#app');
  try {
    const cached = readBoot();
    let boot = cached;
    if (cached?.store && cached?.categories) {
      // Fast path: draw at once from the saved copy.
      state.user = cached.user || null;
      state.wishlist = new Set(cached.wishlistIds || []);
    } else {
      boot = await withPatience(app, fetchBoot);
      saveBoot(boot);
    }
    const { store, categories } = boot;
    mountChrome(store, categories);
    document.addEventListener('cart-changed', () => { const c = $('#cart-count'); if (c) c.textContent = cartCount(); });
    if (cached?.store) refreshBoot(cached);
    await withPatience(app, () => render?.({ store, categories, app }));
  } catch (error) {
    console.error(error);
    put($('#app'), html`<div class="empty"><h2>Something went wrong</h2><p>${error.message}</p><a class="btn" href="">Try again</a> <a class="link" href="/">Go to homepage</a></div>`);
    toast(error.message, true);
  }
}
