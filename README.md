# Nature Studio: plant nursery storefront

A complete e-commerce site for a plant nursery: catalog, cart, checkout, online payments and cash on delivery, customer accounts, and an admin panel.

## Run it

```bash
npm install
cp .env.example .env.local    # then edit the values
npm run dev                   # http://localhost:3000
```

The database (`data/nature-studio.db`) is created and filled with a sample catalog on first start.

**Admin:** sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`
(default `admin@naturestudio.local` / `change-me-now`; change it before going live). The admin account
is created only when the database has no admin yet.

**Coupons to try:** `GREEN10` (10% off) and `WELCOME100` (₹100 off above ₹799).

## Payments

| Method | Turns on when | Notes |
| --- | --- | --- |
| Razorpay (UPI, cards, netbanking, wallets) | `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` set | Popup checkout; signature verified on the server |
| Stripe (cards) | `STRIPE_SECRET_KEY` set | Redirects to Stripe Checkout; verified on return |
| Cash on delivery | `COD_ENABLED=true` (default) | Admin marks it paid on delivery |
| Demo | No online provider configured | Simulates success/failure so you can test the whole flow |

Use your providers' **test keys** first. Prices are always recalculated on the server; the browser's
cart prices are never trusted.

## Emails

| Email | Sent to | When |
| --- | --- | --- |
| Order confirmation | Customer | Cash-on-delivery order placed, or online payment verified |
| New order alert | `SHOP_EMAIL` | Same moment as the confirmation |
| Shipped / Delivered / Cancelled | Customer | You change the order status in the admin |

Set **one** of these in `.env.local`:

- **Resend:** `RESEND_API_KEY`, plus `EMAIL_FROM` on a domain you've verified in Resend.
- **SMTP** (Gmail, Zoho, your host): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`. Gmail needs an App Password.
- **Neither:** emails are saved as HTML files in `data/outbox/` so you can preview them.

Also set `SITE_URL` (your public address) so links in emails point to the live site. Emails are sent
after the page has responded, so a slow or failing mail server never blocks or breaks an order.

## Put it online for free (Vercel + Turso)

Both have free plans with no card needed. Vercel's free "Hobby" plan is for personal, non-commercial
projects, which fits a demo. A real shop taking orders needs Vercel Pro or another host.

1. **Database:** sign up at [app.turso.tech](https://app.turso.tech), create a database, then copy its
   URL (`libsql://…`) and create a token. Put both in `.env.local` as `TURSO_DATABASE_URL` and
   `TURSO_AUTH_TOKEN`. The first run loads the sample catalog into it.
2. **Vercel:** run `npx vercel login`, then `npx vercel deploy --prod`.
3. In Vercel → Project → Settings → Environment Variables, add `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`,
   a strong `ADMIN_PASSWORD`, and `DEMO_ACCOUNTS=true` if you want the one-click demo logins, then redeploy.

Locally, leave the Turso values blank to keep using the `data/nature-studio.db` file.

## How it is built

- **Next.js 16 (App Router) + TypeScript**: storefront, API and admin in one app.
- **SQLite via libSQL**: a local file in development, and [Turso](https://turso.tech) (hosted SQLite) online.
  All access goes through `src/lib/db.ts`.
- Orders are created in a single **database transaction**: stock is reserved, and an order is never
  half-written. Cancelled or failed payments put the stock back.
- Product images are SVG illustrations (`src/components/PlantArt.tsx`) until you add a photo URL per
  product in the admin.

```
src/lib/          db, seed data, auth, catalog, orders/pricing, payments, config
src/components/   header/footer, product card, cart, plant illustrations, leaf decorations
src/app/          pages (shop, product, cart, checkout, order, account, admin) and /api routes
```

## Before going live

- [ ] Set a strong `ADMIN_PASSWORD`, real contact details (`src/app/contact/page.tsx`) and your policies
- [ ] Add live Razorpay/Stripe keys and set up their **webhooks** (recommended, so payments are confirmed even if the shopper closes the tab)
- [ ] Upload real product photos
- [ ] Connect an email provider (Resend or SMTP) and set `SHOP_EMAIL` and `SITE_URL`
- [ ] Use a paid hosting plan for commercial use (Vercel Pro, or similar)
