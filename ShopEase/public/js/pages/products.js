import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, params, onSubmit } from '../components/ui.js';
import { productCard } from '../components/productCard.js';

const go = (changes) => {
  const next = new URLSearchParams(params);
  Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
  location.search = next.toString();
};

initPage(async ({ categories, app }) => {
  const data = await api.get(`/products?${params}`);
  const category = categories.find((c) => c.slug === params.get('category'));
  const title = params.get('search') ? `Results for “${params.get('search')}”` : category?.name || (params.get('deals') ? 'Offers' : 'All products');
  const option = (value, label, key) => html`<option value="${value}" ${(params.get(key) || '') === value && 'selected'}>${label}</option>`;

  put(app, html`
    <div class="section-head"><div><h1>${title}</h1><p class="muted">${data.total} product(s)</p></div></div>
    <div class="catalog">
      <form id="filters" class="panel stack">
        <label>Category<select name="category">${option('', 'All categories', 'category')}${categories.map((c) => option(c.slug, c.name, 'category'))}</select></label>
        <label>Sort by<select name="sort">${option('newest', 'Newest arrivals', 'sort')}${option('popular', 'Popularity', 'sort')}${option('price_asc', 'Price: low to high', 'sort')}${option('price_desc', 'Price: high to low', 'sort')}</select></label>
        <label>Minimum price (৳)<input type="number" min="0" name="min" value="${params.get('min')}"></label>
        <label>Maximum price (৳)<input type="number" min="0" name="max" value="${params.get('max')}"></label>
        <label class="check"><input type="checkbox" name="inStock" value="1" ${params.get('inStock') && 'checked'}> In stock only</label>
        <button class="btn">Apply filters</button>
        <a class="link" href="/pages/products.html">Clear</a>
      </form>
      <div>
        ${data.products.length ? html`<div class="product-grid">${data.products.map(productCard)}</div>` : html`<div class="empty">No products match these filters.</div>`}
        ${data.pages > 1 && html`<div class="pager">
          <button class="btn outline sm" data-page="${data.page - 1}" ${data.page <= 1 && 'disabled'}>Previous</button>
          <span>Page ${data.page} of ${data.pages}</span>
          <button class="btn outline sm" data-page="${data.page + 1}" ${data.page >= data.pages && 'disabled'}>Next</button></div>`}
      </div>
    </div>`);

  onSubmit($('#filters'), (values) => go({ inStock: '', ...values, page: '' }));
  app.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (button) go({ page: button.dataset.page });
  });
});
