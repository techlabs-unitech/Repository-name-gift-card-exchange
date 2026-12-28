# Giftly Exchange

Giftly Exchange is a React web prototype for browsing gift cards and exploring sample buy, sell, marketplace, auction, wallet, verification, escrow, and delivery workflows. It uses Vite for development and Supabase for selected account and catalog data.

> **Prototype warning:** Razorpay checkout is integrated (see below), but wallet balances, payouts, gift-card checks, identity and phone verification, risk indicators, escrow, email/SMS, gift-card codes are fulfilled manually by admin after payment, wallet/escrow/KYC remain simulated, and orders are not yet persisted server-side. Do not use live Razorpay keys or take real money until the go-live checklist below is complete.

## Run locally

Prerequisites: Node.js and npm.

```sh
npm install
npm run dev
```

Vite prints the local URL when the development server starts. Other useful commands:

```sh
npm run build      # Create a production build in dist/
npm run preview    # Serve the production build locally
npm run lint       # Run ESLint
```

There is currently no test script or dedicated test directory in `package.json` / `src/`.

## Supabase configuration

Create a `.env.local` file in the project root for the Supabase project used by this app:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

The frontend reads these values in `src/lib/supabase.js`. Use only a Supabase publishable/anon key in browser code; never put a service-role key or other secret in a `VITE_` variable. Supabase email magic-link authentication, the public gift-card catalog, and gift-card verification history require a configured project and the corresponding database schema.

Apply the SQL files in this order from the Supabase SQL editor or your migration workflow:

1. `supabase/migrations/20260930_profiles_roles_rls.sql` creates user profiles, role helpers, an auth-user trigger, and profile row-level security policies.
2. `supabase/migrations/20260930_gift_cards_catalog_inventory.sql` creates catalog, inventory, and verification tables, indexes, triggers, and row-level security policies.
3. Optionally run `supabase/seed/demo_catalog.sql` to add sample categories, brands, and gift cards. This is demo content and is not run automatically.

## How the code is organized

- `src/main.jsx` loads the global styles and mounts the React app.
- `src/App.jsx` contains the storefront and top-level route definitions, customer/admin route guards, shared navigation, and the major shopping pages.
- `src/contexts.jsx` provides authentication, cart, wishlist, and wallet state to the component tree.
- `src/services/` contains catalog access and the local prototype services for wallet, trading, escrow, notifications, delivery, and gift-card checks.
- `src/lib/supabase.js` creates the Supabase client. `src/services/catalogService.js` and `src/services/giftCardVerificationService.js` use it for selected data flows.
- `supabase/` holds the database migrations and optional sample catalog seed.

### Main routes

- Storefront: `/`, `/gift-cards`, `/categories/:category`, `/gift-cards/:id`, `/offers`.
- Marketplace and auctions: `/marketplace`, `/marketplace/:listingId`, `/auctions`, `/auctions/:auctionId`.
- Customer account: `/dashboard`, `/profile`, `/orders`, `/wallet`, `/verification`, `/gift-card-verification`, `/my-listings`, `/my-bids`, `/my-escrows`, `/deliveries`, and `/notifications`.
- Admin workspace: `/admin` plus catalog, user, order, verification, trading, escrow, dispute, delivery, wallet, notification, fraud, and settings pages under `/admin/...`.
- Product information: `/how-it-works`, `/terms`, `/privacy`, `/compliance`, and `/security`.

Customer and admin pages are gated in the React router. Those client-side checks are for the prototype experience; they are not a replacement for server-side authorization or database policies.

## Data and prototype boundaries

- Supabase Auth provides email magic-link sign-in. The app loads the signed-in user's profile and role from `profiles`.
- The public catalog is read from Supabase `gift_card_categories`, `gift_cards`, and related brand records. `src/data.js` also contains fallback/demo product and offer data used by prototype flows.
- Gift-card verification uses mock OCR, detail matching, balance, and risk results from `src/services/giftCardVerification.js`. The workflow submits masked metadata to Supabase and reads saved history from `gift_card_verifications`; the mock result is not a retailer verification.
- Cart, wishlist, orders, local admin records, wallet ledger, trading, escrow, disputes, delivery records, and notifications are primarily stored in this browser's `localStorage`. Some upload previews and dispute evidence exist only in memory for the current browser session.
- Clearing browser storage can remove prototype data. Local browser storage is not a secure database, trusted role system, or financial ledger.

## Folder and file guide

### Project root

- `index.html` — Vite's HTML entry point, page title, favicon reference, and React mount element.
- `package.json` — Project dependencies and `dev`, `build`, `preview`, and `lint` scripts.
- `package-lock.json` — npm's generated dependency lockfile for reproducible installs.
- `vite.config.js` — Enables the Vite React plugin.
- `eslint.config.js` — ESLint rules for JavaScript, React Hooks, and Vite React refresh.
- `.gitignore` — Excludes dependencies, build output, local environment files, logs, and editor files from Git.
- `README.md` — Project setup, architecture, file map, and prototype notes (this document).

### `public/`

Static files served from the site root without being imported through JavaScript.

- `favicon.svg` — Browser tab icon referenced by `index.html`.
- `icons.svg` — SVG symbol collection available as a static asset.

### `src/` application entry, shared state, and data

- `main.jsx` — Mounts `<App />` in React strict mode and imports the global stylesheets.
- `App.jsx` — Storefront layout, catalog and cart pages, login, account dashboard, route guards, admin layout, and all public/customer/admin route registrations.
- `contexts.jsx` — React providers and hooks for Supabase authentication/profile state, local cart and wishlist, gift-card verification records, and wallet actions.
- `data.js` — Sample catalog categories, gift cards, offers, sample orders/exchanges, and INR formatting helper.
- `index.css` — Font imports, global reset, and base document styles.
- `App.css` — Main design system and shared storefront, forms, tables, account, and admin styles, including responsive rules.
- `AppShell.css` — Additional storefront, product, dashboard, and admin-shell layout refinements.

### `src/` page modules

Each page module contains React components for a product area. Where a matching stylesheet exists, it supplies that area's page-specific layout and styles.

- `AdminDeliveries.jsx` / `AdminDeliveries.css` — Admin delivery queue, filters, masked delivery details, channel status, and cancellation action.
- `AdminManagement.jsx` / `AdminManagement.css` — Admin catalog/category/order/user/exchange/offer/settings screens, local record editing, and the prototype fraud review page.
- `AdminWallet.jsx` / `AdminWallet.css` — Admin wallet overview, simulated ledger, currency totals, and cash-out review actions.
- `Deliveries.jsx` / `Deliveries.css` — Customer list of delivery records associated with their prototype transactions.
- `Delivery.jsx` / `Delivery.css` — Single delivery status, simulated notification channels, timeline, and buyer-only masked delivery reveal.
- `Escrow.jsx` / `Escrow.css` — Customer/admin escrow dashboards, transaction detail, buyer confirmation, dispute reporting/review, and escrow activity.
- `GiftCardVerification.jsx` / `GiftCardVerification.css` — Multi-step gift-card verification demo, upload previews, masked result/history, and admin review queue.
- `GlobalPreferences.jsx` / `GlobalPreferences.css` — Country and preferred-currency selectors used in the storefront navigation.
- `LegalPages.jsx` / `LegalPages.css` — Prototype terms, privacy, compliance, security, and how-it-works information pages.
- `Notifications.jsx` / `Notifications.css` — Customer notification inbox and admin notification management, including read/delete filters.
- `Operations.jsx` / `Operations.css` — Admin operations dashboard with local metrics, recent activity, and review shortcuts.
- `Trading.jsx` / `Trading.css` — Selling-method selection, simulated cash-out, P2P listing and auction creation, marketplace browsing, and listing details.
- `TradingPages.jsx` — Auction browsing/detail, bids, customer listings and transaction history, and admin trading review. It shares `Trading.css` with `Trading.jsx`.
- `Verification.jsx` / `Verification.css` — Mock phone and identity verification journey and admin identity review queue.
- `Wallet.jsx` / `Wallet.css` — Customer wallet overview, simulated deposits/withdrawals/conversions, and transaction history/detail.

### `src/lib/`

- `supabase.js` — Initializes and exports the Supabase JavaScript client from the Vite environment variables.

### `src/services/`

Service modules keep data access and prototype business rules out of most page components. Many services intentionally use browser storage rather than a production API.

- `adminPrototypeService.js` — Reads/writes local admin collections and composes admin operation metrics and recent activity.
- `api.js` — Small async facade for catalog, offers, local orders/exchanges, and sample exchange requests.
- `catalogService.js` — Fetches active categories/cards from Supabase and maps database rows to the storefront catalog model.
- `countryData.js` — Supported country, phone-code, currency, and region options plus preference helpers.
- `deliveryService.js` — Creates and updates local delivery records and simulates in-app, email, and SMS channel statuses.
- `escrowService.js` — Local prototype escrow/dispute state transitions and linked simulated transaction records.
- `giftCardVerification.js` — Simulated image scan/OCR, card-detail check, balance lookup, risk scoring, and masking helpers.
- `giftCardVerificationService.js` — Inserts masked verification submissions and retrieves the signed-in user's verification history from Supabase.
- `notificationService.js` — Local notification creation, access checks, unread counts, read state, and deletion.
- `tradingService.js` — Local P2P listings, auctions, bids, cash-outs, transaction records, and associated escrow creation.
- `walletService.js` — Local multi-currency wallet ledger, fixed demo exchange rates, and simulated deposits, withdrawals, and conversions.

### `src/assets/`

- `hero.png` — Storefront hero artwork imported by `App.jsx`.
- `react.svg` and `vite.svg` — Starter assets retained in the source tree; the app does not currently import them.

### `supabase/`

- `migrations/20260930_profiles_roles_rls.sql` — Profile table, user-created trigger, role helper, and profile access policies.
- `migrations/20260930_gift_cards_catalog_inventory.sql` — Gift-card catalog, inventory, and verification schema; indexes, update/security triggers, and row-level security policies.
- `seed/demo_catalog.sql` — Optional idempotent demo categories, brands, and catalog products for local prototype testing.

## Dependencies

The app uses React 19, React DOM, React Router, Supabase JS, and Lucide React icons. Vite and ESLint are the development/build tools. See `package.json` for the exact dependency versions/ranges.

## Razorpay payments (Vercel)

Checkout uses Razorpay. The browser never sees the key secret:

- `POST /api/create-order` validates the amount, items and customer, then creates a Razorpay order (INR, amount in paise) with `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
- The storefront loads Razorpay Checkout.js, opens it with the order id, and supports UPI, cards, netbanking and wallets.
- `POST /api/verify-payment` verifies `razorpay_signature` (HMAC SHA256 of `razorpay_order_id|razorpay_payment_id`) server-side before the order is saved as Paid. Cancelled or failed payments do not clear the bag or create an order.
- `POST /api/razorpay-webhook` verifies the `x-razorpay-signature` header against the raw request body using `RAZORPAY_WEBHOOK_SECRET`.

### Vercel environment variables

In Vercel: **Project Settings -> Environment Variables**, set for Production (and Preview if testing there):

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=YOUR_RAZORPAY_KEY_SECRET
RAZORPAY_WEBHOOK_SECRET=YOUR_RAZORPAY_WEBHOOK_SECRET
```

The `RAZORPAY_*` variables are server-only: never prefix them with `VITE_`, never commit real values, and redeploy after changing them.

### Razorpay dashboard setup

1. Start with **test mode** keys (`rzp_test_...`) and Razorpay test payment methods. Switch to **live keys** (`rzp_live_...`) only after end-to-end testing, KYC/activation and manager approval.
2. Add a webhook in the Razorpay Dashboard pointing to `https://YOUR_DOMAIN/api/razorpay-webhook`, subscribe to payment/order events you need (for example `payment.captured`, `payment.failed`, `order.paid`), and copy its secret into `RAZORPAY_WEBHOOK_SECRET`.
3. Test a successful payment, a cancelled checkout, a failed payment and a webhook delivery before going live.

> **Before taking real money:** orders are still saved in browser `localStorage` after signature verification, item prices still come from the browser catalog, and fulfilment is not automated. Persist orders/payments in Supabase (created server-side before checkout, updated by the webhook), re-price items from Supabase inventory in `/api/create-order`, and connect real gift-card fulfilment, refunds, receipts and support processes first.

## Go-live checklist

The Ollama/AI support chat has been removed from the application.

Before accepting real users or real money, complete these production steps:

1. Configure the production Supabase project, apply the migrations in `supabase/migrations/`, and set the Supabase and Razorpay environment variables above in Vercel.
2. Persist orders and payments in Supabase with server-side APIs, and replace simulated wallet, payouts, escrow, verification and delivery flows with licensed providers. Never trust browser `localStorage` for money or ownership.
3. Add server-side authorisation for every customer/admin action and review Supabase row-level security policies.
4. Add production error monitoring, backups, rate limiting, fraud checks, audit logs and a support contact process.
5. Deploy to Vercel (`npm run build`, output `dist/`). SPA fallback that excludes `/api/` is included through `vercel.json`; `public/_redirects` covers Netlify-style hosts.
6. Connect the custom domain and HTTPS, configure the Razorpay webhook for that domain, then test sign-in, catalog, cart, Razorpay checkout (test mode first) and admin flows on the live URL.


## Manual fulfilment, placeholder business details and admin access

- **Manual fulfilment:** after verified Razorpay payment an order is saved as `Paid — awaiting code`. In **Admin → Orders**, open the order, paste the gift-card code(s) (one per line), and click **Mark fulfilled / code sent**; the order becomes `Code sent` with the codes and `fulfilledAt` stored on it. The admin must still email the code to the customer manually — no email is sent automatically yet. Orders/codes are currently stored in browser `localStorage`, so **Supabase order persistence is still required** before relying on this across devices or for real-money operations.
- **Placeholder business details (replace before live launch):** company name `Giftly Exchange`, support email `support@giftlyexchange.example` (placeholder, not a real mailbox), service fee **2%** at checkout. Refund policy shown in Terms: replacement/refund if a code is invalid or not delivered; no refund after successful delivery/redemption.
- **Placeholder admin:** there is no hardcoded admin login or password. Admin access comes from the signed-in user's Supabase profile role. To make the manager an admin later, set that user's row in Supabase `profiles` to `role = 'admin'` (for the manager's email) after they sign in once, then have them sign in again. Change/revoke by updating the same role value.
