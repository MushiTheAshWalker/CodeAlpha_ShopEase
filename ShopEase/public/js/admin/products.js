import { api } from '../api/client.js';
import { adminPage } from '../components/adminShell.js';
import { html, put, $, money, imageOr, toast } from '../components/ui.js';

adminPage(async (app) => {
  let { products } = await api.get('/admin/products');
  put(app, html`<div class="row between"><h1>Products</h1><a class="btn" href="/admin/add-product.html">Add product</a></div>
    <input id="filter" type="search" placeholder="Filter by name or category" aria-label="Filter products">
    <div class="panel table-wrap" id="list"></div>`);

  function draw() {
    const term = $('#filter').value.toLowerCase();
    const shown = products.filter((p) => `${p.name} ${p.category_name}`.toLowerCase().includes(term));
    put($('#list'), html`<table><thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Discount</th><th>Stock</th><th>Flags</th><th></th></tr></thead>
      <tbody>${shown.map((p) => html`<tr><td><img src="${imageOr(p.image)}" alt=""></td><td>${p.name}</td><td>${p.category_name}</td><td>${money(p.price)}</td><td>${p.discount_percent}%</td><td>${p.stock}</td>
        <td>${!p.is_available && html`<span class="badge cancelled">Hidden</span>`} ${p.is_trending === 1 && html`<span class="badge">Trending</span>`} ${p.is_featured === 1 && html`<span class="badge">Featured</span>`}</td>
        <td><div class="row"><a class="link" href="/admin/edit-product.html?id=${p.id}">Edit</a><button class="link" data-delete="${p.id}">Delete</button></div></td></tr>`)}</tbody></table>`);
  }
  $('#filter').addEventListener('input', draw);
  app.addEventListener('click', async (event) => {
    const id = Number(event.target.dataset.delete);
    if (!id || !confirm('Delete this product permanently? Past orders keep their records.')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      products = products.filter((p) => p.id !== id);
      draw();
      toast('Product deleted');
    } catch (error) { toast(error.message, true); }
  });
  draw();
});
