// Opened from the link in the confirmation email.
import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, params } from '../components/ui.js';

initPage(({ app }) => {
  // A button (not automatic) stops email scanners from using up the link.
  put(app, html`<div class="auth panel stack"><h1>Confirm your email</h1><button class="btn" id="confirm">Confirm my email</button></div>`);
  $('#confirm').addEventListener('click', async () => {
    let message = 'Thank you. Your email is confirmed.';
    try { await api.post('/auth/verify-email', { token: params.get('token') }); } catch (error) { message = error.message; }
    put(app, html`<div class="auth panel stack"><h1>${message}</h1><a class="btn" href="/pages/account.html">Go to my account</a></div>`);
  });
});
