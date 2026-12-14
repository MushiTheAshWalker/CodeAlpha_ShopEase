// Runs on Netlify during each deploy.
// 1. Copies Leaflet into public/ (locally Express serves it from node_modules).
// 2. Forwards /api and /uploads to the Render backend, so the browser sees one
//    website and login cookies keep working.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const backend = (process.env.BACKEND_URL || '').replace(/\/+$/, '');
if (!/^https?:\/\//.test(backend)) {
  console.error('Set BACKEND_URL in Netlify to your Render address, e.g. https://shopease.onrender.com');
  process.exit(1);
}
const leaflet = path.join(path.dirname(require.resolve('leaflet/package.json')), 'dist');
fs.cpSync(leaflet, path.join(root, 'public', 'vendor', 'leaflet'), { recursive: true });
fs.writeFileSync(path.join(root, 'public', '_redirects'),
  `/api/*  ${backend}/api/:splat  200\n/uploads/*  ${backend}/uploads/:splat  200\n`);
console.log(`Frontend ready. API requests go to ${backend}`);
