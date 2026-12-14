# ShopEase: your instructions

    Visitor -> Netlify (pages) -> Render (Express API) -> Railway (MySQL + image bucket)
                                          |
                                          +-> Resend (emails)

# Part 1: Run on your computer

The detailed version with a test checklist is `LOCAL-MANUAL.md`.

1. Install Node.js 22+, MySQL 8 (note the root password), MySQL Workbench, VS Code and Git.
2. Unzip, open the `ShopEase` folder in VS Code, open the terminal.
3. Run `npm install`, then `npm run setup`.
4. In `.env` fill `DB_PASSWORD` and `ADMIN_PASSWORD` (8+ characters).
5. Run `npm run db:setup`, then `npm run dev`.
6. Store: http://localhost:3000 . Admin: http://localhost:3000/admin/login.html

Email on your computer: without a Resend key nothing is sent; the confirmation link is printed in the terminal.
To send real email, put your key in `RESEND_API_KEY` and restart.

Already ran the previous version? Copy your old `.env` into this folder, add `SITE_URL=http://localhost:3000`,
and run `npm install` and `npm run db:setup` again.

# Part 2: Put it online (do these in order)

## A. GitHub
Create an empty repository, then:

    git init
    git add .
    git commit -m "ShopEase"
    git branch -M main
    git remote add origin https://github.com/YOUR-NAME/shopease.git
    git push -u origin main

Check that `.env` and `.env.online` are NOT on GitHub.

## B. Railway: database and image storage
1. Sign up at railway.com with GitHub. New project > add **MySQL**. Pick the Singapore region if offered.
2. In the same project add a **Bucket**.
3. Copy `.env.online.example` to `.env.online`. From MySQL > Variables use the **public** connection
   (`MYSQL_PUBLIC_URL` looks like `mysql://root:PASSWORD@HOST:PORT/railway`) to fill host, port and password.
   Set a strong `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
4. Run `npm run db:setup:online` once.
5. Open the bucket's **Credentials** tab. Put those values in the `S3_...` lines of `.env.online`,
   and keep the tab open for step D.
6. If you added your own photos or products on your computer, run `npm run publish:online`.
   It copies categories, products, images, banners and settings (not customers, orders or reviews).
   Test orders lower stock, so check stock numbers in your local Admin first.

## C. Resend: email
1. Sign up at resend.com and create an API key.
2. **Without your own domain**, Resend only delivers to the email address of your Resend account.
   For a demo, register in the shop with that same address.
3. To email real customers: add and verify your domain in Resend, then set
   `EMAIL_FROM=ShopEase <orders@yourdomain.com>`.

## D. Render: backend
New > Web Service > your repository. Region: Singapore. Instance: Free.

- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Environment variables:

    NODE_ENV=production
    DB_HOST=(Railway public host)
    DB_PORT=(Railway public port)
    DB_USER=root
    DB_PASSWORD=(Railway password)
    DB_NAME=railway
    DB_SSL=require
    JWT_SECRET=(long random text, see below)
    S3_BUCKET=(bucket BUCKET value)
    S3_ENDPOINT=(bucket ENDPOINT value)
    S3_REGION=(bucket REGION value)
    S3_ACCESS_KEY_ID=(bucket ACCESS_KEY_ID)
    S3_SECRET_ACCESS_KEY=(bucket SECRET_ACCESS_KEY)
    S3_FORCE_PATH_STYLE=false
    RESEND_API_KEY=(your key)
    EMAIL_FROM=ShopEase <onboarding@resend.dev>
    SITE_URL=(fill in after step E)

Set `S3_FORCE_PATH_STYLE=true` only if the Credentials tab says the bucket uses path style.

Make `JWT_SECRET` with:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Deploy, then copy the address, e.g. `https://shopease-abc.onrender.com`.

## E. Netlify: frontend
1. Add new project > import your GitHub repository. Build settings come from `netlify.toml`.
2. Add the environment variable `BACKEND_URL` = your Render address.
3. Deploy and copy the Netlify address.

## F. Connect them
In Render set `SITE_URL` = your Netlify address (e.g. `https://shopease.netlify.app`) and redeploy.
**If you skip this, login, cart and checkout are blocked on the live site.**

## G. Test the live site
- Open the Netlify address on a phone and a computer.
- Register, confirm the email, place an order, check the order email, track the order.
- Admin: upload a product image, redeploy Render, check the image is still there.

# Free-tier limits (checked 8 December 2026)

| Service | Limit |
|---|---|
| Netlify | 300 credits a month; each production deploy costs 15. Sites pause when credits run out, so push changes in batches |
| Render | Sleeps after 15 idle minutes, about 1 minute to wake; 750 hours a month |
| Railway | 30-day trial, then a Free plan with $5 usage a month, 1 bucket (10 GB). Services stop if usage runs out and may sleep when idle |
| Resend | 100 emails a day, 3,000 a month |

**Railway warning:** when the trial ends, move to the Free plan and redeploy. Trial data volumes are deleted
30 days after the credits expire unless you upgrade.

**Before a demo:** open the site a few minutes early so the sleeping services wake up.
Netlify gives up on a request after 26 seconds, so the very first visit may show a "waking up" message: refresh.

Pricing pages: https://www.netlify.com/pricing/ , https://render.com/docs/free ,
https://docs.railway.com/pricing/free-plan , https://resend.com/docs/knowledge-base/account-quotas-and-limits

# Updating the live site

    git add .
    git commit -m "what changed"
    git push

# If something fails online

| Problem | Check |
|---|---|
| "Request blocked" when logging in | `SITE_URL` in Render must match the Netlify address exactly |
| "Not found" or no products | `BACKEND_URL` in Netlify; redeploy after changing it |
| "Something went wrong" | Render > Logs; usually a wrong `DB_*` value or Railway stopped |
| No email | Render > Logs; a 403 means you need a verified domain |
| Image upload fails | Bucket values; try `S3_FORCE_PATH_STYLE=true`; for large files use the Render address's `/admin/login.html` |
