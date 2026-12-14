import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, money, dateTime, badge } from '../components/ui.js';
import { requireUser } from '../components/store.js';

initPage(async ({ app }) => {
  if (!requireUser()) return;
  const { orders } = await api.get('/orders');
  put(app, html`<h1>My orders</h1>${orders.length ? html`<div class="panel table-wrap section"><table>
    <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
    <tbody>${orders.map((o) => html`<tr><td>${o.order_number}</td><td>${dateTime(o.created_at)}</td><td>${o.item_count}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td>
      <td><a class="link" href="/pages/order-tracking.html?order=${o.order_number}">Track</a></td></tr>`)}</tbody></table></div>`
    : html`<div class="empty">No orders yet.<a class="btn" href="/pages/products.html">Start shopping</a></div>`}`);
});
