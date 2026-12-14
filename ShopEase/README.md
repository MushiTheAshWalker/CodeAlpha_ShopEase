# ShopEase

A multi-category e-commerce platform built with HTML, CSS, vanilla JavaScript, Node.js, Express and MySQL.

See `docs/workflow.png` for the whole process in one picture, and `INSTRUCTIONS.md` for every step, including putting it online (Netlify, Render, Railway, Resend).

## Run it on your computer

Install first:
- Node.js 22 or newer
- MySQL 8 Server (remember the root password you choose) and MySQL Workbench
- VS Code and Git

Then, in the VS Code terminal, inside the `ShopEase` folder:

    npm install
    npm run setup

Open `.env` and fill in:
- `DB_PASSWORD`: your MySQL password
- `ADMIN_PASSWORD`: a password for your store admin (8+ characters)

Then:

    npm run db:setup
    npm run dev

- Store: http://localhost:3000
- Admin: http://localhost:3000/admin/login.html (email is `ADMIN_EMAIL` from `.env`)

Stop with Ctrl+C. Next time you only need `npm run dev` (MySQL must be running).

**On your phone:** connect it to the same Wi-Fi, find your computer's IP address
(`ipconfig` on Windows, shown as IPv4 Address) and open `http://THAT-IP:3000`.
Allow Node.js through the firewall if asked.

## Try the whole flow

1. Register as a customer, add products, check out.
2. Log in as admin in a **different browser or a private window** (one browser holds one login).
3. Admin > Orders: confirm the order, add courier and date, move the status forward.
4. Back as the customer: Track Order.

## Folder guide

| Path | What it does |
|---|---|
| `server.js`, `app.js` | Start the server; connect middleware and routes |
| `config/env.js` | Reads `.env` |
| `config/database.js` | MySQL connection, queries, transactions |
| `config/locations.js` | Bangladesh divisions and districts |
| `routes/*Routes.js` | Which URL calls which controller (auth, product, category/store, cart/wishlist, order, tracking, admin) |
| `controllers/authController.js` | Register, login, profile, addresses |
| `controllers/productController.js` | Listing, search, filters, details, reviews |
| `controllers/categoryController.js` | Categories, store info, newsletter |
| `controllers/cartController.js` | Cart, price quote, wishlist |
| `controllers/orderController.js` | Checkout and order history |
| `controllers/trackingController.js` | A customer's own order tracking |
| `controllers/adminController.js` | Dashboard, orders, shipments, customers, settings |
| `controllers/adminProductController.js` | Products, images, categories, banners |
| `services/orderService.js` | Prices, delivery charge, order creation, status rules |
| `services/imageService.js` | Where uploads are stored (local folder or Railway bucket) |
| `services/emailService.js` | Sends email through Resend |
| `services/verificationService.js` | Email confirmation links |
| `services/paymentService.js` | Payment methods (add online payment here) |
| `services/settingsService.js`, `trackingService.js` | Settings; order details |
| `middleware/` | Login, admin check, security, uploads, errors |
| `utils/validate.js` | Input checks |
| `database/schema.sql` | Tables |
| `database/sample-data.sql` | Sample categories, products, banners, settings |
| `scripts/` | Environment setup, database setup, Netlify build |
| `netlify.toml` | Netlify settings |
| `public/index.html`, `public/pages/` | Customer pages |
| `public/admin/` | Admin pages |
| `public/js/api/client.js` | All calls to the backend |
| `public/js/components/` | Shared header/footer, product card, cart, map, admin sidebar |
| `public/js/pages/`, `public/js/admin/` | One script per page |
| `public/css/` | `main.css` (colors, fonts), `components/`, `pages/`, `admin/` |
| `public/images/` | Sample artwork, grouped by type |
| `uploads/` | Images uploaded through the admin |

## Changing images

The sample images are simple illustrations. To use real photos:
- **Easiest:** upload in the admin (product > Images, Categories, or Media Manager). See `LOCAL-MANUAL.md`.
- **By file:** drop your photo into `public/images/...`, then update its path in MySQL Workbench
  (`product_images.path`, `categories.image_path`, `banners.image_path`).
  Overwriting an `.svg` file only works if the new file is also an SVG.

Use only photos you took or are licensed to use.

## Before real customers use it

- Replace the sample contact details, policy text and social links (Admin > Settings; `public/js/pages/info.js`).
- Remove the demo reviews: `DELETE FROM users WHERE email LIKE 'demo-%@shopease.example';`
- Not included: online payment, SMS, forgotten-password reset, order-status emails, live courier GPS.

## Troubleshooting

| Message | Fix |
|---|---|
| `Access denied for user` | `DB_PASSWORD` in `.env` is wrong |
| `ECONNREFUSED ... 3306` | MySQL is not running (Windows: Services, start the MySQL service) |
| `JWT_SECRET is missing` | Run `npm run setup` |
| `EADDRINUSE` | Port 3000 is busy: set `PORT=3001` in `.env` |
| PowerShell blocks `npm` | Use the Command Prompt terminal in VS Code |
| Forgot admin password | Change `ADMIN_EMAIL` in `.env` to a new address and run `npm run db:setup` |

`npm install` shows 2 moderate warnings from Nodemon (a development-only tool). Do not run `npm audit fix --force`.
