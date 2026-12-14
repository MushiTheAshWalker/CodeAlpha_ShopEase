import { api } from '../api/client.js';
import { adminPage, previewFiles } from '../components/adminShell.js';
import { html, put, $, imageOr, onSubmit, toast } from '../components/ui.js';

adminPage(async (app) => {
  async function draw(editing = { is_visible: 1, sort_order: 0 }) {
    const { categories } = await api.get('/admin/categories');
    put(app, html`<h1>Categories</h1>
      <form id="category" class="panel form-grid">
        <h2 class="wide">${editing.id ? `Edit ${editing.name}` : 'New category'}</h2>
        <label>Name<input name="name" required maxlength="80" value="${editing.name}"></label>
        <label>Display order<input type="number" name="sort_order" min="0" value="${editing.sort_order}"></label>
        <label class="wide">${editing.id ? 'Change image' : 'Image'}<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label>
        <div class="previews wide" id="previews">${editing.image_path && html`<img src="${editing.image_path}" alt="Current image">`}</div>
        <label class="check wide"><input type="checkbox" name="is_visible" value="1" ${editing.is_visible && 'checked'}> Visible in the store</label>
        <div class="row"><button class="btn">Save category</button>${editing.id && html`<button type="button" class="link" id="cancel">Cancel</button>`}</div>
      </form>
      <div class="panel table-wrap"><table><thead><tr><th></th><th>Name</th><th>Products</th><th>Visible</th><th></th></tr></thead>
        <tbody>${categories.map((c) => html`<tr><td><img src="${imageOr(c.image_path)}" alt=""></td><td>${c.name}</td><td>${c.product_count}</td><td>${c.is_visible ? 'Yes' : 'No'}</td>
          <td><div class="row"><button class="link" data-edit="${c.id}">Edit</button><button class="link" data-delete="${c.id}">Delete</button></div></td></tr>`)}</tbody></table></div>`);

    const form = $('#category');
    previewFiles(form.elements.image, $('#previews'));
    $('#cancel')?.addEventListener('click', () => draw());
    onSubmit(form, async () => {
      const body = new FormData(form);
      if (!form.elements.image.files.length) body.delete('image');
      await (editing.id ? api.put(`/admin/categories/${editing.id}`, body) : api.post('/admin/categories', body));
      await draw();
      toast('Category saved');
    });
    app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => { draw(categories.find((c) => c.id === Number(b.dataset.edit))); scrollTo(0, 0); }));
    app.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete this category?')) return;
      try { await api.delete(`/admin/categories/${b.dataset.delete}`); await draw(); } catch (error) { toast(error.message, true); }
    }));
  }
  await draw();
});
