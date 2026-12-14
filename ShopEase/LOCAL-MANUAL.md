# ShopEase: your local testing manual

Everything here runs on your own computer. Images are saved in the `uploads` folder inside the project.
No Cloudinary, Netlify, Render, Railway or Resend account is needed yet.

## Step 1: Install (one time)

| Program | Get it from | Notes |
|---|---|---|
| Node.js (22 or newer, LTS) | https://nodejs.org | Default options |
| MySQL Community Server 8.4 LTS | https://dev.mysql.com/downloads/mysql/ | **Write down the root password** |
| MySQL Workbench | https://dev.mysql.com/downloads/workbench/ | To look inside the database |
| VS Code | https://code.visualstudio.com | |
| Git | https://git-scm.com | Needed later to go live |

## Step 2: Open the project
1. Unzip `ShopEase-v3.zip`.
2. VS Code > File > Open Folder > choose `ShopEase` (the folder that contains `package.json`).
3. Terminal > New Terminal. On Windows choose **Command Prompt** from the arrow beside the + button.

## Step 3: Set up (one time)
Type one command, press Enter, wait for it to finish.

    npm install

Warnings about 2 moderate vulnerabilities are expected. Do not run `npm audit fix --force`.

    npm run setup

This creates a file named `.env`. Open it, fill these two lines and **save** (Ctrl+S):

    DB_PASSWORD=your MySQL root password
    ADMIN_PASSWORD=choose a password, 8 or more characters

Then:

    npm run db:setup

You should see **Database is ready.**

## Step 4: Start the website

    npm run dev

You should see **ShopEase is running at http://localhost:3000**. Keep this terminal open.

- Store: http://localhost:3000
- Admin: http://localhost:3000/admin/login.html
  - Email: `admin@shopease.local`
  - Password: your `ADMIN_PASSWORD`

Stop with Ctrl+C. Next time you only need Step 4.

## Step 5: Replace the sample images

Log in to Admin first. Choose photos you took or are licensed to use.

| Image | Where in Admin | What to do | Best size (pixels) |
|---|---|---|---|
| Product | Products > Edit | Under an image choose **Replace**, or **Add images** > Upload | 1000 x 1000 |
| Main product photo | Products > Edit | **Make main**, or the arrows to reorder | |
| Category | Categories > Edit | **Change image** > Save category | 600 x 600 |
| Hero (big homepage picture) | Media Manager | Replace image > Save | 1200 x 800 |
| Deal, New Arrivals, Offers | Media Manager | Replace image > Save | 1400 x 660 |
| Two collections | Media Manager | Replace image > Save | 1400 x 840 |
| Logo | Media Manager | Replace image > Save | 440 x 100, transparent PNG |

Rules: JPG, PNG or WEBP only, each under 4 MB. Phone photos are often bigger, so resize them first.
Each product has 2 sample images: replace or delete both.
After saving, refresh the store (Ctrl+F5).

Your photos are in two places on your computer: the files in `uploads/`, and their paths in MySQL.
**Keep both.** Do not delete the `uploads` folder.

## Step 6: Test checklist

Use your normal browser for the customer and a **private window** for the admin.

Customer
- [ ] Homepage shows your images
- [ ] Search, category filter, price filter and sorting work
- [ ] Product page shows several images; quantity and Add to Cart work
- [ ] Wishlist and cart keep items after closing the browser
- [ ] Register. The terminal prints a **Confirmation link**: open it and press Confirm
- [ ] Add an address in My account
- [ ] Checkout with Cash on Delivery gives an order number
- [ ] Track Order shows the timeline and map (the map needs internet)

Admin
- [ ] Dashboard shows the new order
- [ ] Add, edit and delete a test product
- [ ] Add, hide and delete a test category
- [ ] Orders: confirm, add courier and estimated date, move status to Delivered
- [ ] Customer sees each status change
- [ ] Settings: change delivery charge and check it in the cart

Phone (same Wi-Fi as the computer)
- [ ] Run `ipconfig`, find **IPv4 Address**, open `http://THAT-ADDRESS:3000` on the phone
- [ ] If it does not open, allow Node.js through Windows Firewall (private networks)

Real email is optional here. Without a Resend key nothing is sent, which is normal.

## If something goes wrong

| You see | Do this |
|---|---|
| `Access denied for user` | Fix `DB_PASSWORD` in `.env`, save, try again |
| `ECONNREFUSED` | Start MySQL: Windows key > Services > MySQL > Start |
| `ADMIN_PASSWORD of 8+ characters` | Fill it in `.env` and save |
| `EADDRINUSE` | The site is already running, or set `PORT=3001` in `.env` |
| `npm` is not recognized | Install Node.js, then close and reopen VS Code |
| "Only JPG, PNG or WEBP" | Convert the photo (iPhone HEIC is not supported) |
| "Each image must be under 4 MB" | Resize the photo |

## Step 7: Ready to go live
1. Check stock numbers (test orders lower them) and delete test products.
2. Follow **Part 2** in `INSTRUCTIONS.md`: GitHub, Railway, Resend, Render, Netlify.
3. In step B, `npm run publish:online` sends your products and photos to the live site.
   Run it **before the first live order**. After that, change images in the live Admin.
