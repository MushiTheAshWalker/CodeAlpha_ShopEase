import { api } from '../api/client.js';
import { adminPage } from '../components/adminShell.js';
import { html, put, money, dateTime, badge } from '../components/ui.js';

adminPage(async (app) => {
  const { totals, recent, daily } = await api.get('/admin/dashboard');
  const cards = [
    ['Total sales', money(totals.sales), 'All orders except cancelled'], ['Total revenue', money(totals.revenue), 'Delivered (cash collected)'],
    ['Total orders', totals.orders, ''], ['Pending orders', totals.pending, 'Waiting to be confirmed'],
    ['Customers', totals.customers, ''], ['Products', totals.products, `${totals.low_stock} low on stock`],
  ];
  // Last 14 days in Bangladesh time, including days without sales.
  const byDay = new Map(daily.map((d) => [d.day, Number(d.sales)]));
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() + 6 * 3600e3 - (13 - i) * 86400e3).toISOString().slice(0, 10));
  const max = Math.max(1, ...days.map((d) => byDay.get(d) || 0));

  put(app, html`<h1>Dashboard</h1>
    <div class="stats">${cards.map(([label, value, note]) => html`<div class="panel"><span class="muted small">${label}</span><strong>${value}</strong><span class="muted small">${note}</span></div>`)}</div>
    <section class="panel"><h2>Sales, last 14 days</h2><div class="chart">
      ${days.map((d) => html`<div class="bar" title="${d}: ${money(byDay.get(d) || 0)}"><i style="height:${((byDay.get(d) || 0) / max) * 150}px"></i>${d.slice(8)}</div>`)}</div></section>
    <section class="panel table-wrap"><h2>Recent orders</h2><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>${recent.map((o) => html`<tr><td><a class="link" href="/admin/orders.html?id=${o.id}">${o.order_number}</a></td><td>${o.customer_name}</td><td>${dateTime(o.created_at)}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td></tr>`)}</tbody></table>
      ${!recent.length && html`<p class="muted">No orders yet.</p>`}</section>`);
});
