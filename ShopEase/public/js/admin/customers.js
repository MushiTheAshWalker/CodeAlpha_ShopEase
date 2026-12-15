import { api } from '../api/client.js';
import { adminPage } from '../components/adminShell.js';
import { html, put, dateOnly, toast } from '../components/ui.js';

adminPage(async (app) => {
  async function draw() {
    const { customers, subscribers } = await api.get('/admin/customers');
    put(app, html`<h1>Customers</h1><div class="panel table-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Account</th></tr></thead>
      <tbody>${customers.map((c) => html`<tr><td>${c.name}</td><td>${c.email}</td><td>${c.phone}</td><td>${dateOnly(c.created_at)}</td>
        <td><a class="link" href="/admin/orders.html?userId=${c.id}">${c.order_count} order(s)</a></td>
        <td><button class="btn sm ${c.is_active ? 'danger' : 'outline'}" data-id="${c.id}" data-active="${c.is_active ? 0 : 1}">${c.is_active ? 'Deactivate' : 'Activate'}</button>
          <button class="btn sm outline" data-reset="${c.id}" data-name="${c.name}">Reset password</button></td></tr>`)}</tbody></table></div>
      <section class="panel table-wrap"><h2>Newsletter subscribers (${subscribers.length})</h2><table><tbody>${subscribers.map((s) => html`<tr><td>${s.email}</td><td>${dateOnly(s.created_at)}</td></tr>`)}</tbody></table></section>`);
  }
  app.addEventListener('click', async (event) => {
    const { reset, name } = event.target.dataset;
    if (reset) {
      if (!confirm(`Make a new temporary password for ${name}? Their old password will stop working.`)) return;
      try {
        const { temporaryPassword } = await api.post(`/admin/customers/${reset}/reset-password`);
        // A prompt box lets you select and copy the text. Tell the customer to change it in My account.
        prompt(`Temporary password for ${name}. Copy it and send it to the customer. They should log in and change it in My account.`, temporaryPassword);
      } catch (error) { toast(error.message, true); }
      return;
    }
    const { id, active } = event.target.dataset;
    if (!id) return;
    try { await api.put(`/admin/customers/${id}`, { is_active: Number(active) }); await draw(); } catch (error) { toast(error.message, true); }
  });
  await draw();
});
