# AGENTS.md

## Stack

- Node.js application using CommonJS modules.
- Express 4 serves the HTTP API and static files.
- `body-parser` parses JSON request bodies.
- The UI is vanilla HTML, CSS, and JavaScript under `public/`.
- Persistence is a local JSON file at `data/db.json`, accessed synchronously through `lib/store.js`.
- Runtime and business settings are defined in `config.js`.

## Module map

- `server.js`: creates the Express app, serves `public/`, mounts the API routers, and renders the invoice route.
- `public/index.html`, `public/css/style.css`, `public/js/app.js`: browser UI, styling, and client-side API interactions.
- `routes/products.js`: product and active-coupon endpoints.
- `routes/orders.js`: order listing, creation, lookup, and cancellation endpoints.
- `routes/customers.js`: customer listing and Khata settlement endpoints.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/store.js`: reads, normalizes, writes, and audits `data/db.json`.
- `lib/inventory.js`: product lookup, sellable stock, stock checks, reservations, releases, and summaries.
- `lib/pricing.js`: subtotals, discounts, and order totals.
- `lib/coupons.js`: coupon normalization, validation, discount calculation, and active-coupon listing.
- `lib/tax.js`: GST rate resolution and CGST/SGST splitting.
- `lib/orders.js`: order creation, lookup, listing, and cancellation behavior.
- `lib/ledger.js`: customer Khata balances, order charges, reversals, and settlements.
- `lib/reports.js`: dashboard summaries and GST reconciliation.
- `lib/invoice.js`: invoice figures and printable HTML invoice rendering.
- `lib/dates.js`: date formatting, normalization, and fiscal-year helpers.

## Commands

- `npm start`: starts `server.js` on the configured port, defaulting to `3000`.
- `npm test`: currently runs the placeholder command in `package.json` and exits with status 1; no test runner is configured.

## Rules

- Write characterization tests before changing behaviour.
- Change only the module the ticket is about.
- Tests must never touch `data/db.json`.
- Add no dependencies.
