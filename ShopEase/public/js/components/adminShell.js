// Reusable admin sidebar and access check. The server enforces permissions too.
import { api } from '../api/client.js';
import { html, put, $ } from './ui.js';

const LINKS = [
  ['dashboard', 'Dashboard'], ['products', 'Products'], ['categories', 'Categories'], ['orders', 'Orders'],
  ['shipments', 'Shipments'], ['customers', 'Customers'], ['media-manager', 'Media Manager'], ['settings', 'Settings'],
];

export async function adminPage(render) {
  const app = $('#app');
  try {
    const { user } = await api.get('/auth/me');
    if (user?.role !== 'admin') { location.replace('/admin/login.html'); return; }
    const here = location.pathname.split('/').pop().replace('.html', '').replace(/^(add|edit)-product$/, 'products');
    put($('#sidebar'), html`<nav class="sidebar"><strong>ShopEase</strong>
      ${LINKS.map(([page, label]) => html`<a href="/admin/${page}.html" class="${page === here && 'active'}">${label}</a>`)}
      <a href="/">View store</a><button class="theme-toggle" data-theme-toggle aria-label="Switch between dark and light mode"></button><button id="logout">Log out</button></nav>`);
    $('#logout').addEventListener('click', async () => {
      await api.post('/auth/logout');
      location.href = '/admin/login.html';
    });
    await render(app);
  } catch (error) {
    put(app, html`<div class="empty"><h2>Something went wrong</h2><p>${error.message}</p></div>`);
  }
}

// Shows chosen images before they are uploaded.
export function previewFiles(input, target) {
  input.addEventListener('change', () => {
    target.querySelectorAll('img').forEach((img) => URL.revokeObjectURL(img.src));
    put(target, [...input.files].map((file) => html`<img src="${URL.createObjectURL(file)}" alt="Preview of ${file.name}">`));
  });
}
