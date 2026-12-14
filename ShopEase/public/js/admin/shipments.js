import { api } from '../api/client.js';
import { adminPage } from '../components/adminShell.js';
import { html, put, dateOnly, badge } from '../components/ui.js';

adminPage(async (app) => {
  const { shipments } = await api.get('/admin/shipments');
  put(app, html`<h1>Active shipments</h1><div class="panel table-wrap"><table>
    <thead><tr><th>Order</th><th>District</th><th>Stage</th><th>Courier</th><th>Estimated</th><th></th></tr></thead>
    <tbody>${shipments.map((s) => html`<tr><td>${s.order_number}</td><td>${s.district}</td><td>${badge(s.status)}</td><td>${s.courier_name || '—'}</td><td>${s.estimated_delivery ? dateOnly(s.estimated_delivery) : '—'}</td>
      <td><a class="link" href="/admin/orders.html?id=${s.order_id}">Manage</a></td></tr>`)}</tbody></table>
    ${!shipments.length && html`<p class="muted">No active shipments.</p>`}</div>`);
});
