import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, onSubmit, toast } from '../components/ui.js';
import { state, requireUser, clearLocalCart } from '../components/store.js';
import { addressFields, linkDistricts } from '../components/addressFields.js';

initPage(async ({ store, app }) => {
  if (!requireUser()) return;
  async function draw(editing = {}) {
    const { addresses } = await api.get('/auth/addresses');
    put(app, html`<div class="row between"><h1>My account</h1><div class="row">
        <a class="btn outline sm" href="/pages/orders.html">My orders</a><button class="btn outline sm" id="logout">Log out</button></div></div>
      ${state.user.emailVerified === false && html`<div class="panel row between" style="margin-top:16px"><span>Please confirm your email address: ${state.user.email}</span>
        <button class="btn outline sm" id="resend">Send confirmation email</button></div>`}
      <div class="split">
        <section class="panel stack"><h2>Delivery addresses</h2>
          ${addresses.map((a) => html`<div class="line" style="grid-template-columns:1fr auto"><div><strong>${a.full_name}</strong> ${a.is_default === 1 && html`<span class="badge">Default</span>`}
            <p class="small">${a.address}, ${a.area}, ${a.district} · ${a.phone}</p></div>
            <div class="row"><button class="link" data-edit="${a.id}">Edit</button><button class="link" data-delete="${a.id}">Delete</button></div></div>`)}
          <h3>${editing.id ? 'Edit address' : 'Add an address'}</h3>
          <form id="address" class="form-grid">
            <label>Full name<input name="full_name" required value="${editing.full_name || state.user.name}"></label>
            <label>Phone<input name="phone" type="tel" required value="${editing.phone || state.user.phone}"></label>
            ${addressFields(store.locations, editing)}
            <label class="check wide"><input type="checkbox" name="is_default" value="1" ${editing.is_default && 'checked'}> Use as default</label>
            <button class="btn">Save address</button></form>
        </section>
        <section class="panel"><h2>Profile</h2><form id="profile" class="stack">
          <label>Name<input name="name" required value="${state.user.name}"></label>
          <label>Email<input value="${state.user.email}" disabled></label>
          <label>Phone<input name="phone" type="tel" required value="${state.user.phone}"></label>
          <label>Current password (only to change it)<input type="password" name="currentPassword" autocomplete="current-password"></label>
          <label>New password<input type="password" name="newPassword" minlength="8" autocomplete="new-password"></label>
          <button class="btn">Save profile</button></form></section>
      </div>`);

    $('#resend')?.addEventListener('click', async (event) => {
      event.target.disabled = true;
      try { toast((await api.post('/auth/resend-verification')).message); } catch (error) { toast(error.message, true); }
    });
    linkDistricts($('#address'), store.locations);
    onSubmit($('#address'), async (data) => {
      await (editing.id ? api.put(`/auth/addresses/${editing.id}`, data) : api.post('/auth/addresses', data));
      toast('Address saved');
      await draw();
    });
    onSubmit($('#profile'), async (data) => {
      await api.put('/auth/profile', data);
      Object.assign(state.user, { name: data.name, phone: data.phone });
      toast('Profile saved');
    });
    $('#logout').addEventListener('click', async () => {
      await api.post('/auth/logout');
      clearLocalCart();
      location.href = '/';
    });
    app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => draw(addresses.find((a) => a.id === Number(b.dataset.edit)))));
    app.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete this address?')) return;
      await api.delete(`/auth/addresses/${b.dataset.delete}`);
      await draw();
    }));
  }
  await draw();
});
