// Support and policy pages. This is sample wording: replace it before real use.
import { initPage } from '../components/layout.js';
import { html, put } from '../components/ui.js';

initPage(({ store, app }) => {
  const s = store.settings;
  put(app, html`<div class="stack" style="max-width:720px">
    <h1>Help and policies</h1><p class="badge">Sample text for demonstration</p>
    <section id="support" class="panel"><h2>Customer Support</h2><p>Email ${s.contact_email} or call ${s.contact_phone}. Include your order number.</p></section>
    <section id="forgot-password" class="panel"><h2>Forgot your password?</h2>
      <p>We do not send reset emails. Contact us instead and we will give you a temporary password:</p>
      <ul><li>Email <a class="link" href="mailto:${s.contact_email}">${s.contact_email}</a>, or call ${s.contact_phone}.</li>
        <li>Tell us the email address you signed up with and your full name.</li></ul>
      <p>Log in with the temporary password, then open <a class="link" href="/pages/account.html">My account</a> and choose a new one.</p></section>
    <section id="returns" class="panel"><h2>Returns and Refunds</h2><p>Contact support within 7 days of delivery. Items should be unused and in their original packaging. Refunds follow after the item is checked.</p></section>
    <section id="privacy" class="panel"><h2>Privacy Policy</h2><p>We store your account, address and order details to deliver your purchases. Passwords are stored only as secure hashes. We use one cookie to keep you logged in. Map images are loaded from OpenStreetMap.</p></section>
    <section id="terms" class="panel"><h2>Terms and Conditions</h2><p>Prices are in Bangladeshi taka and confirmed when the order is placed. We may cancel an order we cannot fulfil. Payment is by Cash on Delivery.</p></section>
  </div>`);
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
});
