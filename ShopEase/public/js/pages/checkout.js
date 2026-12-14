import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, money, onSubmit, toast } from '../components/ui.js';
import { state, getCart, clearLocalCart, requireUser } from '../components/store.js';
import { addressFields, linkDistricts } from '../components/addressFields.js';
import { totals } from '../components/summary.js';
import { createMap, dot } from '../components/map.js';

initPage(async ({ store, app }) => {
  if (!requireUser()) return;
  if (!getCart().length) { location.replace('/pages/cart.html'); return; }
  const { addresses } = await api.get('/auth/addresses');
  const first = addresses[0] || {};
  let pin = null;

  put(app, html`<h1>Checkout</h1><form id="checkout" class="split">
    <div class="stack">
      <section class="panel stack"><h2>Your details</h2><div class="form-grid">
        <label>Full name<input name="name" required maxlength="100" value="${first.full_name || state.user.name}"></label>
        <label>Phone number<input name="phone" type="tel" required value="${first.phone || state.user.phone}"></label>
        <label class="wide">Email address<input name="email" type="email" required value="${state.user.email}"></label>
      </div></section>
      <section class="panel stack"><h2>Delivery</h2>
        ${addresses.length > 0 && html`<label>Use a saved address<select id="saved">${addresses.map((a, i) => html`<option value="${i}">${a.area}, ${a.district}: ${a.address}</option>`)}</select></label>`}
        <div class="form-grid">${addressFields(store.locations, first)}
          <label class="wide">Delivery instructions (optional)<textarea name="instructions" maxlength="300"></textarea></label></div>
        <div><p><strong>Pin your location (optional)</strong></p><p class="small muted">Click the map to mark your door. It appears on your tracking map.</p></div>
        <div id="map" class="map"></div>
      </section>
      <section class="panel stack"><h2>Payment</h2>
        <label class="check"><input type="radio" name="paymentMethod" value="cod" checked> Cash on Delivery</label></section>
    </div>
    <aside class="panel"><h2>Order summary</h2><div id="summary" class="loading">Calculating…</div>
      <button class="btn block" type="submit" id="place">Place order</button></aside>
  </form>`);

  const form = $('#checkout');
  linkDistricts(form, store.locations);

  async function drawSummary() {
    const quote = await api.post('/cart/quote', { items: getCart(), district: form.district.value });
    $('#summary').className = '';
    put($('#summary'), html`${quote.items.map((l) => html`<p class="row between"><span>${l.name} × ${l.quantity}</span><span>${money(l.lineTotal)}</span></p>
      ${l.problem && html`<p class="problem">${l.problem}. <a class="link" href="/pages/cart.html">Edit cart</a></p>`}`)}
      ${totals({ ...quote, delivery: quote.deliveryCharge })}`);
    $('#place').disabled = !quote.canCheckout;
  }
  form.district.addEventListener('change', drawSummary);
  form.division.addEventListener('change', drawSummary);
  $('#saved')?.addEventListener('change', (event) => {
    const a = addresses[Number(event.target.value)];
    form.division.value = a.division;
    form.division.dispatchEvent(new Event('change'));
    Object.assign(form.district, { value: a.district });
    form.area.value = a.area;
    form.address.value = a.address;
    form.elements.name.value = a.full_name;
    form.phone.value = a.phone;
    drawSummary();
  });

  const map = createMap($('#map'));
  map.on('click', (event) => {
    pin?.remove();
    pin = dot(map, event.latlng, '#a33a2a', 'Deliver here');
  });

  onSubmit(form, async (data) => {
    const position = pin?.getLatLng();
    const { orderNumber } = await api.post('/orders', {
      ...data, items: getCart(),
      lat: position ? position.lat.toFixed(6) : null,
      lng: position ? position.wrap().lng.toFixed(6) : null,
    });
    clearLocalCart();
    location.href = `/pages/order-tracking.html?order=${orderNumber}&placed=1`;
  });

  await drawSummary().catch((error) => toast(error.message, true));
});
