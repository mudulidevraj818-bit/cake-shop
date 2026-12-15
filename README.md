# Petal & Crumb — Cake Shop

A responsive cake shop website with a glass-style design, cake menu, and online order request form.

## Included
- `index.html` — storefront and cake order form
- `admin.html` — private order dashboard
- `api/orders.js` — validates and saves new orders
- `api/order-status.js` — lets the owner update order statuses

## Run locally
Install Node.js, then run:

```sh
npm install
npm run dev
```

## Deploy with Vercel
1. Import this GitHub repository into Vercel.
2. Connect a Vercel Postgres database to the project.
3. Add an `ADMIN_TOKEN` environment variable in Vercel with a long, private random value (at least 32 characters). Do not commit the token to GitHub.
4. Deploy. The first customer order creates the database table automatically.
5. Open `/admin.html` on the deployed site and enter the owner token to view orders.

The menu, business name, sample prices, email address, and currency in the page are sample details. Replace them before using the shop for real orders. This site does not take card payments.
