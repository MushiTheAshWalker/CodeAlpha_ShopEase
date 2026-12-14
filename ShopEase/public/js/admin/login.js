import { api } from '../api/client.js';
import { html, put, $, onSubmit } from '../components/ui.js';

put($('#app'), html`<div class="panel stack" style="max-width:380px;width:100%;margin:60px auto">
  <h1>Admin login</h1>
  <form id="login" class="stack">
    <label>Email<input name="email" type="email" required autocomplete="username"></label>
    <label>Password<input name="password" type="password" required autocomplete="current-password"></label>
    <button class="btn">Log in</button>
  </form><div class="row between"><a class="link" href="/">Back to the store</a><button class="link-button theme-toggle" data-theme-toggle aria-label="Switch between dark and light mode"></button></div></div>`);

onSubmit($('#login'), async (data) => {
  await api.post('/auth/admin-login', data);
  location.href = '/admin/dashboard.html';
});
