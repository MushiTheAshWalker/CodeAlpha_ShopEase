// Logo, homepage hero and promotional banners.
import { api } from '../api/client.js';
import { adminPage, previewFiles } from '../components/adminShell.js';
import { html, put, $, onSubmit, toast } from '../components/ui.js';

const NAMES = { logo: 'Store logo (best: wide transparent PNG)', hero: 'Hero section', deal: 'Deal of the Day', arrivals: 'New Arrivals', offers: 'Exclusive Offers', collection_home: 'Collection 1', collection_style: 'Collection 2' };

adminPage(async (app) => {
  async function draw() {
    const { banners } = await api.get('/admin/banners');
    put(app, html`<h1>Media manager</h1><p class="muted">Product images are managed on each product. Category images are under Categories.</p>
      <div class="two">${banners.map((b) => html`<form class="panel stack" data-slot="${b.slot}"><h2>${NAMES[b.slot] || b.slot}</h2>
        <img src="${b.image_path}" alt="Current banner">
        <label>Replace image<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label><div class="previews"></div>
        <label>Title<input name="title" required maxlength="120" value="${b.title}"></label>
        <label>Text<input name="subtitle" maxlength="255" value="${b.subtitle}"></label>
        <label>Link<input name="link" required value="${b.link}"></label>
        <button class="btn">Save</button></form>`)}</div>`);
    app.querySelectorAll('form').forEach((form) => {
      previewFiles(form.elements.image, $('.previews', form));
      onSubmit(form, async () => {
        const body = new FormData(form);
        if (!form.elements.image.files.length) body.delete('image');
        await api.put(`/admin/banners/${form.dataset.slot}`, body);
        await draw();
        toast('Banner saved');
      });
    });
  }
  await draw();
});
