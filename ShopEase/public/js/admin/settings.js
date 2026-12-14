import { api } from '../api/client.js';
import { adminPage } from '../components/adminShell.js';
import { html, put, $, onSubmit, toast } from '../components/ui.js';

const GROUPS = {
  'Store information': { store_name: 'Store name', store_about: 'About text' },
  'Contact details': { contact_email: 'Email', contact_phone: 'Phone', contact_address: 'Address' },
  'Promotions': { announcement_shipping: 'Shipping message', announcement_returns: 'Returns message' },
  'Delivery charges (৳)': { delivery_inside_dhaka: 'Inside Dhaka district', delivery_outside_dhaka: 'Outside Dhaka district', free_shipping_over: 'Free delivery from (0 = never)' },
  'Warehouse (used for new orders)': { warehouse_name: 'Name', warehouse_lat: 'Latitude', warehouse_lng: 'Longitude' },
  'Social media (https:// links)': { social_facebook: 'Facebook', social_instagram: 'Instagram', social_youtube: 'YouTube' },
};

adminPage(async (app) => {
  const { settings } = await api.get('/store');
  put(app, html`<h1>Settings</h1><form id="settings" class="stack">
    <div class="two">${Object.entries(GROUPS).map(([title, fields]) => html`<section class="panel stack"><h2>${title}</h2>
      ${Object.entries(fields).map(([key, label]) => html`<label>${label}<input name="${key}" value="${settings[key]}"></label>`)}</section>`)}</div>
    <p class="small muted">Remember to keep the free-delivery amount and the shipping message in step.</p>
    <button class="btn">Save settings</button></form>`);
  onSubmit($('#settings'), async (data) => { await api.put('/admin/settings', data); toast('Settings saved'); });
});
