# CLEO FASHION — E-commerce Storefront

Next.js 14 (App Router) + Supabase + TypeScript + Paystack. Built to match your existing
stack so it drops straight into your usual GitHub → Vercel flow.

## What's in here

- **Storefront** — home page (hero + animated FlowingMenu category showcase + featured
  products), shop/catalog with category filters, product detail with size/variant
  selection, cart drawer + full cart page.
- **Checkout** — collects customer + delivery address, re-verifies prices and stock
  **server-side** (never trusts the client), creates the order in Supabase, then hands
  off to Paystack.
- **Payments** — Paystack Checkout (ZAR). A webhook is the source of truth for marking
  orders "paid" (idempotent, signature-verified); the success page also does a
  fallback verification so customers never see a false "pending" state.
- **Admin dashboard** (`/admin`) — protected by Supabase Auth. Orders table with status
  updates, revenue/order stats, and a basic product add/hide screen.
- **Database** — full schema with RLS: `categories`, `products`, `product_images`,
  `product_variants` (size/color/stock), `customers`, `addresses`, `orders`,
  `order_items`, plus triggers for order numbers and stock decrement on payment.

## 1. Supabase setup

1. Create a new project at supabase.com.
2. Open the SQL Editor and run everything in `supabase/schema.sql` — this creates all
   tables, RLS policies, triggers, and seeds 4 starter categories/products (edit or
   delete the seed rows at the bottom of the file once you're adding real stock).
3. Go to **Storage** → create a new **public** bucket named `product-images`. Upload
   your product photos there and use the public URL when adding products.
4. Go to **Authentication → Users** → add yourself as a user (email + password) — this
   is your admin login for `/admin`.
5. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ never expose this to the
     browser — it's only used in API routes / server actions)

## 2. Paystack setup

1. Create a Paystack account (South Africa / ZAR supported).
2. Get your **Secret Key** and **Public Key** from Settings → API Keys & Webhooks.
3. Once deployed, set the webhook URL in Paystack to:
   `https://yourdomain.com/api/webhook/paystack`
4. Start with the **test** keys, place a test order, confirm the order shows as
   "paid" in `/admin`, then switch to live keys.

## 3. Environment variables

Copy `.env.example` to `.env.local` for local dev, and add the same variables in
Vercel's Project Settings → Environment Variables for production:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
PAYSTACK_SECRET_KEY=
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=
NEXT_PUBLIC_SITE_URL=
```

## 4. Deploy (your usual flow)

1. Create a new GitHub repo, and drag-and-drop / upload this whole folder through the
   GitHub web UI (Add file → Upload files) — no local git needed.
2. Import the repo into Vercel, paste in the environment variables above, deploy.
3. Update `NEXT_PUBLIC_SITE_URL` to your real Vercel/custom domain and redeploy once
   you know it (Paystack's callback URL depends on it).

## 5. Adding real stock

- Quick way: `/admin/products` — add name, price, category, description, and one
  image URL from your `product-images` Storage bucket.
- Sizes/colors/stock counts: add rows directly in the Supabase Table Editor under
  `product_variants` (linked to the product's `id`). This keeps the admin UI light for
  now — a full variant editor UI is a natural next feature once the store is live.

## 6. Local development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. Paystack test-mode payments work end-to-end locally if
you expose your webhook with a tunnel (e.g. `ngrok http 3000`) and point Paystack's
webhook URL at the tunnel during testing.

## Notes on the checkout flow (why it's built this way)

- **Prices are recomputed server-side** from the database on every checkout — the
  cart in the browser is just a convenience; nothing about pricing is trusted from
  the client, which closes the obvious "edit the request in devtools" exploit.
- **Stock is decremented only when an order is confirmed paid** (via a database
  trigger), not when it's added to cart or even when the order is first created —
  so abandoned checkouts never lock up stock.
- **The webhook is signature-verified and idempotent** (`neq("status", "paid")` guard)
  so Paystack retrying the webhook can't double-decrement stock.
