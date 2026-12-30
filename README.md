# Taroka

A gadget store in Bangla and English, with its own admin panel. Built as a portfolio project; every brand and product in it is invented.

**Stack:** Next.js 16, TypeScript, Tailwind CSS 4, PostgreSQL, Drizzle ORM

Animation: [Bklit UI](https://bklit.com) (charts, a beta release pinned to an exact version), [Motion](https://motion.dev) (menus, page and photo changes), [Anime.js](https://animejs.com) (icons and bars), and parts adapted from [KokonutUI](https://kokonutui.com) (rolling numbers, period switch).

Products without an uploaded photo show a sample picture (`public/samples`) or a stand-in from Unsplash, listed in `src/lib/demo-photos.ts`.

## What it does

**Shoppers** can search and filter products, pick a model and colour, see monthly instalments, use coupons, order as a guest or with an account, pay cash on delivery, by bKash or Nagad Send Money, or through SSLCommerz, track an order, and review what they received.

**The shop** manages products, photos, variants, stock, orders, refunds, categories, coupons, banners, reviews and settings, and sees sales for the last 30 days. Orders export to CSV.

**Portfolio visitors** can open the admin panel read-only from `/admin/login`. Customer details are masked. Set `DEMO_ADMIN=0` to turn this off.

## Run it locally

You need Node.js 20.9+ and PostgreSQL.

```bash
npm install
cp .env.example .env        # set DATABASE_URL and an ADMIN_PASSWORD of 10+ characters
npm run db:migrate
npm run db:seed -- --demo-orders   # leave the flag off to start with no sample orders
npm run dev
```

Log in at `/admin/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Put it online

1. Create a PostgreSQL database (Neon and Supabase both work).
2. Import this repository in Vercel and set `DATABASE_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. On Supabase, use the **Transaction pooler** address.
3. Deploy. Production deploys create the tables, the admin account and the sample catalogue themselves; later deploys leave your data alone.

On another host, run `npm run db:migrate` and `npm run db:seed` once, and set `SITE_URL` to the real `https://` address: login cookies, uploads and payment callbacks depend on it. On Vercel it is detected; set it when you use your own domain.

Run the site behind a proxy that sets `X-Real-IP` or `X-Forwarded-For` itself (Vercel does). Login and order limits count by that address.

## bKash and Nagad

Under **Settings** the admin picks a mode. *Demo* (the default) shows the whole flow with a sample number, *On* shows your own numbers, *Off* hides both. The customer orders first, sends the money, then types the transaction ID on the order page. Someone at the shop checks it in the bKash or Nagad account and presses "Money received"; nothing is marked paid before that. Orders with no ID after 24 hours release their stock.

## Online payment

Register for a sandbox store at SSLCommerz and set `SSLCZ_STORE_ID` and `SSLCZ_STORE_PASSWORD`. Without them the shop offers cash on delivery only. Register `https://your-site/api/payment/ipn` as the IPN address. `SSLCZ_MODE=live` takes real money and needs an approved merchant account.

## How it stays correct

- Prices, stock, coupons and delivery fees are calculated on the server inside one transaction with row locks, so two people cannot buy the last item.
- A payment counts only after the server asks SSLCommerz itself and the amount, currency and order match.
- Abandoned online orders release their stock after two hours, when the next order is placed or the dashboard is opened.
- Every admin action checks the role on the server.

## Tests

```bash
createdb taroka_test
export DATABASE_URL=postgres://localhost/taroka_test
npm run db:migrate && npm test
```

## Not included yet

Email or SMS notifications, password reset by email, and courier integration.
