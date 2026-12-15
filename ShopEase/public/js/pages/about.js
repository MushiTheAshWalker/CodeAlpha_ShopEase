// About the developer page.
// EDIT ONLY THE "developer" BLOCK BELOW. Keep the quote marks and commas.
import { initPage } from '../components/layout.js';
import { html, put } from '../components/ui.js';

const developer = {
  name: 'MD GOLAM MUSHFIQ SHIHAB',
  title: 'Full-stack web developer',
  // Optional photo. Put your picture in public/images/ (for example me.jpg) and write '/images/me.jpg'.
  // Leave it empty ('') to show your initials instead.
  photo: '/images/me.jpg',
  location: 'Dhaka, Bangladesh',
  bio: 'Write two or three sentences about yourself here: what you study or do, and why you built ShopEaseI am an aspiring Full-Stack Developer with a passion for building modern, responsive, and user-friendly web applications. I enjoy working on both frontend and backend technologies, turning creative ideas into functional digital experiences. As a beginner in full-stack development, I am continuously learning, exploring new technologies, and improving my skills to become a professional developer.',
  skills: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express', 'MySQL'],
  // Add or remove lines. Only full addresses starting with https:// are shown.
  links: [
    ['GitHub', 'https://github.com/your-usernamehttps://github.com/MushiTheAshWalker'],
    ['LinkedIn', 'https://www.linkedin.com/in/your-namehttps://www.linkedin.com/in/md-golam-mushfiq-shihab-abaa68389/'],
    ['Facebook', 'https://www.facebook.com/SMMUSHFIQSHIHABMOSHADIEFOREVER'],
  ],
  email: 'golammushfiqshihab15@gamail.com',
  phone: '01810058557',
};

const initials = developer.name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('') || 'D';
const safeLinks = developer.links.filter(([, url]) => /^https:\/\//i.test(url));

initPage(({ app }) => {
  put(app, html`<div class="stack" style="max-width:720px">
    <h1>About the developer</h1>
    <section class="panel stack">
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        ${developer.photo
          ? html`<img src="${developer.photo}" alt="${developer.name}" width="96" height="96" style="border-radius:50%;object-fit:cover">`
          : html`<div aria-hidden="true" style="width:96px;height:96px;border-radius:50%;background:var(--beige);display:grid;place-items:center;font-size:32px;font-weight:600">${initials}</div>`}
        <div><h2 style="margin:0">${developer.name}</h2><p class="muted" style="margin:4px 0 0">${developer.title}${developer.location && html` · ${developer.location}`}</p></div>
      </div>
      <p>${developer.bio}</p>
      ${developer.skills.length > 0 && html`<p>${developer.skills.map((skill) => html`<span class="badge">${skill}</span> `)}</p>`}
      <ul>
        ${developer.email && html`<li>Email: <a class="link" href="mailto:${developer.email}">${developer.email}</a></li>`}
        ${developer.phone && html`<li>Phone: <a class="link" href="tel:${developer.phone}">${developer.phone}</a></li>`}
        ${safeLinks.map(([label, url]) => html`<li><a class="link" href="${url}" target="_blank" rel="noopener">${label}</a></li>`)}
      </ul>
    </section>
  </div>`);
});
