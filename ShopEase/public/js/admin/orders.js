// Order list, and order details with status and shipment controls (?id=).
import { api } from '../api/client.js';
import { adminPage } from '../components/adminShell.js';
import { html, put, $, params, money, dateTime, badge, onSubmit, toast, STATUS_LABELS } from '../components/ui.js';
import { drawShipment, dot } from '../components/map.js';

async function list(app) {
  const filter = new URLSearchParams();
  ['search', 'status', 'userId'].forEach((k) => params.get(k) && filter.set(k, params.get(k)));
  const { orders } = await api.get(`/admin/orders?${filter}`);
  put(app, html`<h1>Orders</h1>
    <form class="row panel" method="get">
      <label>Order number<input name="search" value="${params.get('search')}"></label>
      <label>Status<select name="status"><option value="">All</option>${Object.entries(STATUS_LABELS).map(([k, label]) => html`<option value="${k}" ${params.get('status') === k && 'selected'}>${label}</option>`)}</select></label>
      <button class="btn">Search</button><a class="link" href="/admin/orders.html">Clear</a></form>
    <div class="panel table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Phone</th><th>District</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>${orders.map((o) => html`<tr><td><a class="link" href="/admin/orders.html?id=${o.id}">${o.order_number}</a></td><td>${o.customer_name}</td><td>${o.phone}</td><td>${o.district}</td><td>${dateTime(o.created_at)}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td></tr>`)}</tbody></table>
      ${!orders.length && html`<p class="muted">No orders found.</p>`}</div>`);
}

async function details(app, id) {
  const { order: o, statuses } = await api.get(`/admin/orders/${id}`);
  const s = o.shipment;
  const open = !['delivered', 'cancelled'].includes(o.status);
  const later = open ? statuses.slice(statuses.indexOf(o.status) + 1) : [];
  const input = (name, label, type = 'text') => html`<label>${label}<input name="${name}" type="${type}" value="${s[name]}" ${type === 'number' && html`step="any"`}></label>`;

  put(app, html`<a class="link" href="/admin/orders.html">← All orders</a>
    <div class="row between"><h1>${o.order_number}</h1>${badge(o.status)}</div>
    <div class="two">
      <section class="panel stack"><h2>Items</h2>
        <div class="table-wrap"><table><tbody>${o.items.map((i) => html`<tr><td>${i.product_name}</td><td>${i.quantity} × ${money(i.unit_price)}</td><td>${money(i.quantity * i.unit_price)}</td></tr>`)}</tbody></table></div>
        <p>Subtotal ${money(o.subtotal)} · Discount ${money(o.discount_total)} · Delivery ${money(o.delivery_charge)}<br><strong>Total ${money(o.total)}</strong> · Cash on Delivery (${o.payment.status})</p>
        <p class="small muted">Placed ${dateTime(o.created_at)} by ${o.email}</p></section>
      <section class="panel stack"><h2>Update status</h2>
        ${open ? html`<form id="status" class="stack">
          <label>New status<select name="status">${later.map((k) => html`<option value="${k}">${STATUS_LABELS[k]}</option>`)}</select></label>
          <label>Note for the customer (optional)<input name="note" maxlength="255"></label>
          <div class="row"><button class="btn">Update</button>
          ${o.status === 'placed' && html`<button type="button" class="btn outline" id="confirm">Confirm order</button>`}
          <button type="button" class="btn danger" id="cancel">Cancel order</button></div></form>` : html`<p class="muted">This order is closed.</p>`}
        <ul class="small">${o.history.map((h) => html`<li>${STATUS_LABELS[h.status]}: ${dateTime(h.created_at)} ${h.note}</li>`)}</ul></section>
      <section class="panel"><h2>Customer and delivery</h2>
        <form id="delivery" class="stack">
          <label>Name<input name="customer_name" value="${o.customer_name}" required></label>
          <label>Phone<input name="phone" value="${o.phone}" required></label>
          <label>Area<input name="area" value="${o.area}" required></label>
          <label>Address<input name="address" value="${o.address}" required></label>
          <label>Instructions<input name="instructions" value="${o.instructions}"></label>
          <p class="small muted">${o.district}, ${o.division}</p>
          ${open && html`<button class="btn outline">Save delivery details</button>`}</form></section>
      <section class="panel stack"><h2>Shipment</h2>
        <form id="shipment" class="form-grid">
          ${input('courier_name', 'Courier name')}${input('courier_phone', 'Courier phone')}
          ${input('tracking_ref', 'Tracking reference')}
          <label>Estimated delivery<input type="date" name="estimated_delivery" value="${s.estimated_delivery?.slice(0, 10)}"></label>
          <label class="wide">Warehouse name<input name="origin_name" required value="${s.origin_name}"></label>
          ${input('origin_lat', 'Warehouse latitude', 'number')}${input('origin_lng', 'Warehouse longitude', 'number')}
          ${input('dest_lat', 'Destination latitude', 'number')}${input('dest_lng', 'Destination longitude', 'number')}
          ${input('courier_lat', 'Courier latitude (real GPS only)', 'number')}${input('courier_lng', 'Courier longitude (real GPS only)', 'number')}
          <label class="wide">Clicking the map sets<select id="target"><option value="dest">Destination</option><option value="origin">Warehouse</option></select></label>
          <button class="btn">Save shipment</button></form>
        <div id="map" class="map"></div></section>
    </div>`);

  const save = async (work, message) => {
    try { await work(); await details(app, id); toast(message); } catch (error) { toast(error.message, true); }
  };
  const setStatus = (status, note = '') => save(() => api.put(`/admin/orders/${id}/status`, { status, note }), 'Status updated');
  if (open) {
    onSubmit($('#status'), (data) => setStatus(data.status, data.note));
    $('#confirm')?.addEventListener('click', () => setStatus('confirmed'));
    $('#cancel').addEventListener('click', () => confirm('Cancel this order and return the items to stock?') && setStatus('cancelled', $('[name="note"]').value));
    onSubmit($('#delivery'), (data) => save(() => api.put(`/admin/orders/${id}/delivery`, data), 'Delivery details saved'));
  } else {
    $('#delivery').addEventListener('submit', (event) => event.preventDefault());
  }
  onSubmit($('#shipment'), (data) => save(() => api.put(`/admin/orders/${id}/shipment`, data), 'Shipment saved'));

  const map = drawShipment($('#map'), s, 'Delivery address');
  let marker;
  map.on('click', ({ latlng }) => {
    const target = $('#target').value;
    const { lat, lng } = latlng.wrap();
    $(`[name="${target}_lat"]`).value = lat.toFixed(6);
    $(`[name="${target}_lng"]`).value = lng.toFixed(6);
    marker?.remove();
    marker = dot(map, latlng, '#24272a', 'New position (not saved yet)');
  });
}

adminPage((app) => (params.get('id') ? details(app, Number(params.get('id'))) : list(app)));
