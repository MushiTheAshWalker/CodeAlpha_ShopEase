// Used by both login.html and register.html.
import { api } from '../api/client.js';
import { initPage } from '../components/layout.js';
import { html, put, $, params, onSubmit } from '../components/ui.js';
import { state, mergeCartAfterLogin } from '../components/store.js';

const registering = location.pathname.includes('/register');

// Only follow "next" links that stay on this website.
function nextPage() {
  const url = new URL(params.get('next') || '/', location.origin);
  return url.origin === location.origin ? url.href : '/';
}

initPage(({ app }) => {
  if (state.user) { location.replace(nextPage()); return; }
  const query = params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : '';
  put(app, html`<div class="auth panel stack"><h1>${registering ? 'Create your account' : 'Log in'}</h1>
    ${params.get('next') && html`<p class="muted">Please ${registering ? 'create an account' : 'log in'} to continue. You will go back to the page you wanted.</p>`}
    <form id="auth" class="stack">
      ${registering && html`<label>Full name<input name="name" required maxlength="100" autocomplete="name"></label>
        <label>Phone number<input name="phone" type="tel" required autocomplete="tel"></label>`}
      <label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>Password<input name="password" type="password" required ${registering && html`minlength="8"`} autocomplete="${registering ? 'new-password' : 'current-password'}"></label>
      <button class="btn">${registering ? 'Create account' : 'Log in'}</button>
    </form>
    ${!registering && html`<p><a class="link" href="/pages/info.html#forgot-password">Forgot password?</a></p>`}
    <p>${registering ? 'Already have an account?' : 'New to ShopEase?'} <a class="link" href="/pages/${registering ? 'login' : 'register'}.html${query}">${registering ? 'Log in' : 'Create an account'}</a></p></div>`);

  onSubmit($('#auth'), async (data) => {
    await api.post(registering ? '/auth/register' : '/auth/login', data);
    await mergeCartAfterLogin();
    location.href = nextPage();
  });
});
