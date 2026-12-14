// Used by add-product.html and edit-product.html.
import { api } from '../api/client.js';
import { adminPage, previewFiles } from '../components/adminShell.js';
import { html, put, $, params, onSubmit, toast, formData } from '../components/ui.js';

adminPage(async (app) => {
  const id = location.pathname.includes('/edit-product') ? Number(params.get('id')) : null;
  const { categories } = await api.get('/admin/categories');
  const { product, images } = id ? await api.get(`/admin/products/${id}`) : { product: { discount_percent: 0, stock: 0, is_available: 1 }, images: [] };
  const check = (name, label) => html`<label class="check"><input type="checkbox" name="${name}" value="1" ${product[name] && 'checked'}> ${label}</label>`;

  put(app, html`<h1>${id ? 'Edit product' : 'Add product'}</h1>
    <form id="product" class="panel form-grid">
      <label class="wide">Name<input name="name" required maxlength="150" value="${product.name}"></label>
      <label>Category<select name="category_id" required>${categories.map((c) => html`<option value="${c.id}" ${c.id === product.category_id && 'selected'}>${c.name}</option>`)}</select></label>
      <label>Price (৳)<input type="number" name="price" min="1" step="0.01" required value="${product.price}"></label>
      <label>Discount (%)<input type="number" name="discount_percent" min="0" max="90" required value="${product.discount_percent}"></label>
      <label>Stock<input type="number" name="stock" min="0" required value="${product.stock}"></label>
      <label class="wide">Description<textarea name="description" required maxlength="3000">${product.description}</textarea></label>
      <div class="row wide">${check('is_available', 'Available for sale')}${check('is_trending', 'Trending')}${check('is_featured', 'Featured')}</div>
      ${!id && html`<label class="wide">Images (up to 6, JPG/PNG/WEBP, 4 MB each)<input type="file" name="files" accept="image/jpeg,image/png,image/webp" multiple></label><div class="previews wide" id="previews"></div>`}
      <button class="btn">${id ? 'Save changes' : 'Create product'}</button>
    </form>
    ${id && html`<section class="panel stack"><h2>Images</h2><p class="small muted">The first image is the main one.</p><div class="image-list" id="images"></div>
      <form id="upload" class="stack"><label>Add images<input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple required></label>
      <div class="previews" id="previews"></div><button class="btn outline">Upload</button></form></section>`}`);

  const picker = $('input[type="file"]', app);
  previewFiles(picker, $('#previews'));

  const upload = async (productId, files) => {
    const body = new FormData();
    [...files].forEach((file) => body.append('images', file));
    await api.post(`/admin/products/${productId}/images`, body);
  };

  $('#product').addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = formData(event.target);
    delete data.files;
    const button = $('button', event.target);
    if (button.disabled) return;
    button.disabled = true;
    try {
      if (id) { await api.put(`/admin/products/${id}`, data); toast('Saved'); button.disabled = false; return; }
      const created = await api.post('/admin/products', data);
      // If an image is rejected the product still exists, so continue on the edit page.
      if (picker.files.length) await upload(created.id, picker.files).catch((error) => alert(`Product saved, but images failed: ${error.message}`));
      location.href = `/admin/edit-product.html?id=${created.id}`;
    } catch (error) { toast(error.message, true); button.disabled = false; }
  });
  if (!id) return;

  let list = images;
  function draw() {
    put($('#images'), list.map((image, i) => html`<div class="image-item"><img src="${image.path}" alt="Product image ${i + 1}">
      ${i === 0 ? html`<span class="badge">Main image</span>` : html`<button class="btn outline sm" data-main="${i}">Make main</button>`}
      <div class="row"><button class="btn outline sm" data-move="${i}:-1" ${i === 0 && 'disabled'} aria-label="Move earlier">←</button>
        <button class="btn outline sm" data-move="${i}:1" ${i === list.length - 1 && 'disabled'} aria-label="Move later">→</button>
        <button class="btn danger sm" data-remove="${image.id}">Delete</button></div>
      <label>Replace<input type="file" data-replace="${image.id}" accept="image/jpeg,image/png,image/webp"></label></div>`));
  }
  const reload = async () => { list = (await api.get(`/admin/products/${id}`)).images; draw(); };
  const attempt = async (work) => { try { await work(); await reload(); } catch (error) { toast(error.message, true); } };

  $('#images').addEventListener('click', (event) => {
    const { main, move, remove } = event.target.dataset;
    const order = list.map((i) => i.id);
    if (main) order.unshift(...order.splice(Number(main), 1));
    if (move) {
      const [from, step] = move.split(':').map(Number);
      [order[from], order[from + step]] = [order[from + step], order[from]];
    }
    if (main || move) attempt(() => api.put(`/admin/products/${id}/image-order`, { ids: order }));
    if (remove && confirm('Delete this image?')) attempt(() => api.delete(`/admin/images/${remove}`));
  });
  $('#images').addEventListener('change', (event) => {
    const { replace } = event.target.dataset;
    if (!replace || !event.target.files[0]) return;
    const body = new FormData();
    body.append('image', event.target.files[0]);
    attempt(() => api.put(`/admin/images/${replace}`, body));
  });
  onSubmit($('#upload'), async (data, form) => {
    await upload(id, picker.files);
    form.reset();
    put($('#previews'), '');
    await reload();
    toast('Images uploaded');
  });
  draw();
});
