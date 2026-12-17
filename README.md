# Petal & Crumb — Cake Shop

A responsive cake-shop website with a glass-style design, a searchable cake menu, and a database-backed order request form.

## What customers can do

- Browse 18 cake choices, search by name, and filter by flavor group.
- Use the free cake finder to get a simple flavor and size suggestion.
- Add more than one cake to an order and choose quantities and sizes.
- Request a cake inscription, decoration style, pickup date, and share allergy or ingredient questions.
- Ask the bakery to confirm the Christmas buy-one-get-one offer.
- Contact the shop through WhatsApp and share a photo or feedback. The site asks permission before any photo is shared publicly.

The three original menu cakes keep their displayed prices. The other 15 entries are flavor ideas with prices on request. The cake finder and menu do not promise availability, calculate a final price, or confirm that an allergy can be accommodated.

## How the code is organized

- `index.html` — the storefront, sections, and form labels.
- `catalog.css` — the menu, filters, cake finder, basket, and mobile styling.
- `menu.js` — the shared cake list and allowed sizes used by both the website and API.
- `shop.js` — search, filters, cake finder, basket, and form submission.
- `api/orders.js` — checks requests and saves them in the database.
- `api/order-status.js` — lets the owner update an order's status.
- `admin.html` — private order dashboard at `/admin.html`.

## Where orders are saved

The order form sends the customer details and cake basket to `/api/orders`. The API checks the submitted cake IDs, sizes, quantities, email, phone, pickup date, and custom requests before saving them to the `cake_orders` table. It adds the `items` and `customization` columns automatically if an older database table does not have them yet, so existing orders stay in place.

The dashboard reads those saved orders through the same API. It needs the private `ADMIN_TOKEN`; customers cannot use the dashboard without it. Status changes are saved through `/api/order-status`.

## Run locally

Install Node.js, then run:

```sh
npm install
npm run dev
```

The order API needs the Vercel database connection and `ADMIN_TOKEN` environment variable to work. In Vercel, keep the token private and do not put it in website code or GitHub.

## Deploy with Vercel

1. Import this GitHub repository into Vercel.
2. Connect the project's Neon/Vercel Postgres database.
3. Add `ADMIN_TOKEN` in Vercel with a long, private random value (at least 32 characters). Do not commit it to GitHub.
4. Deploy. The database table and any new order columns are created automatically on the first API request.
5. Open `/admin.html` on the deployed site and enter the owner token to view orders.

The business name, email address, currency, and three displayed prices are sample details. Confirm or replace them with the bakery's real details before accepting real orders. New flavor ideas have no listed price until the bakery confirms one. This site saves order requests; it does not take card payments or automatically apply discounts.
