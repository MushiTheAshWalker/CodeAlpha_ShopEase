// Order confirmation (?placed=1) and tracking.
import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, params, money, dateTime, dateOnly, imageOr, badge, onSubmit, STATUS_LABELS } from '../components/ui.js';
import { requireUser } from '../components/store.js';
import { totals } from '../components/summary.js';
import { drawShipment } from '../components/map.js';

const STAGES = ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

const lookup = (message) => html`<div class="auth panel stack"><h1>Track your order</h1>
  ${message && html`<p class="problem">${message}</p>`}
  <form id="lookup" class="stack"><label>Order number<input name="order" placeholder="SE-20260101-ABCD1234" required></label><button class="btn">Track order</button></form>
  <a class="link" href="/pages/orders.html">See all my orders</a></div>`;

function timeline(order) {
  const cancelled = order.status === 'cancelled';
  const stages = cancelled ? [...new Set(order.history.map((h) => h.status))] : STAGES;
  const reached = cancelled ? stages.length - 1 : STAGES.indexOf(order.status);
  return html`<ol class="timeline">${stages.map((stage, i) => {
    const entry = order.history.find((h) => h.status === stage);
    return html`<li class="${i <= reached && 'done'} ${i === reached && 'current'}"><strong>${STATUS_LABELS[stage]}</strong>
      ${entry && html`<p class="small muted">${dateTime(entry.created_at)}${entry.note && ` · ${entry.note}`}</p>`}</li>`;
  })}</ol>`;
}

initPage(async ({ app }) => {
  if (!requireUser()) return;
  const showLookup = (message) => {
    put(app, lookup(message));
    onSubmit($('#lookup'), (data) => { location.search = new URLSearchParams(data).toString(); });
  };
  const number = params.get('order');
  if (!number) return showLookup();
  let order;
  try {
    ({ order } = await api.get(`/tracking/${encodeURIComponent(number)}`));
  } catch (error) { return showLookup(error.message); }

  const s = order.shipment;
  put(app, html`
    ${params.get('placed') && html`<div class="panel stack" style="margin-bottom:20px"><h1>Thank you, your order is placed.</h1>
      <p>Your order number is <strong>${order.order_number}</strong>. Pay ${money(order.total)} in cash on delivery.</p>
      <div class="row"><a class="btn" href="#track">Track Order</a><a class="link" href="/pages/products.html">Continue shopping</a></div></div>`}
    <div class="row between" id="track"><div><h2>Order ${order.order_number}</h2><p class="muted small">Placed ${dateTime(order.created_at)}</p></div>${badge(order.status)}</div>
    <div class="split">
      <div class="stack">
        <section class="panel"><h3>Status</h3>${timeline(order)}</section>
        <section class="panel stack"><h3>Delivery map</h3><div id="map" class="map"></div>
          <p class="small muted">Green: ${s.origin_name}. Red: your address. The dashed line is a straight line, not the road route.
          ${s.courier_updated_at ? ` Orange: courier position recorded ${dateTime(s.courier_updated_at)}. It does not update live.` : ' Courier GPS position is not available yet.'}
          ${s.dest_lat === null && ' Your address has not been pinned on the map yet.'}</p></section>
      </div>
      <div class="stack">
        <section class="panel"><h3>Delivery details</h3>
          <p>${order.customer_name}<br>${order.phone}<br>${order.address}, ${order.area}<br>${order.district}, ${order.division}</p>
          ${order.instructions && html`<p class="small muted">Note: ${order.instructions}</p>`}
          <p><strong>Estimated delivery:</strong> ${s.estimated_delivery ? dateOnly(s.estimated_delivery) : 'To be confirmed'}</p>
          ${s.courier_name && html`<p><strong>Courier:</strong> ${s.courier_name} ${s.courier_phone} ${s.tracking_ref && `(ref ${s.tracking_ref})`}</p>`}
        </section>
        <section class="panel"><h3>Items</h3>
          ${order.items.map((i) => html`<div class="line"><img src="${imageOr(i.image_path)}" alt=""><div>${i.product_name}<p class="small muted">${i.quantity} × ${money(i.unit_price)}</p></div><strong>${money(i.quantity * i.unit_price)}</strong></div>`)}
          ${totals({ subtotal: order.subtotal, discount: order.discount_total, delivery: order.delivery_charge, total: order.total })}
          <p class="small muted">Payment: Cash on Delivery (${order.payment.status})</p>
        </section>
      </div>
    </div>`);
  drawShipment($('#map'), s, 'Your delivery address');
});
