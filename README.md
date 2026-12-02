# Washing Machi

**Current setup:** See [SETUP-STATUS.md](SETUP-STATUS.md). Staff login now uses Supabase Auth email/password and server-controlled `app_metadata.role = staff_admin`. The historical ADMIN_PASSWORD/ADMIN_SECURE_COOKIE settings below are obsolete. Database service-role grants still require the included SQL fix before orders and reservations can load.

A full-stack Next.js + Supabase laundromat storefront, drop-off slot booking, and staff dashboard for **Arumbakkam** and **Vadapalani**, Chennai.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Actions, Proxy)
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with Row-Level Security (RLS)
- **Payments:** Counter payment, simulated demo checkout, and optional Razorpay checkout + webhook verification
- **Hosting:** Vercel-ready (zero local filesystem state)

## Pricing

| Service | Load weight | Total |
| --- | --- | --- |
| Basic wash | Up to 6.5 kg (1 wash) | INR 140 |
| Basic wash | 6.6–12.4 kg (2 washes, 12 kg billing capacity) | INR 280 |
| Basic wash | 12.5–18.4 kg (3 washes) | INR 420 |
| Basic wash | Each subsequent 6 kg band | Additional INR 140 |
| Drying | Up to 4 kg | INR 170 |

Prices are calculated server-side per load in 0.1 kg increments.
At 12.5 kg, 18.5 kg, and subsequent 6 kg boundaries, the next wash applies. Basic-wash input is capped at 600 kg per order; drying retains its 4 kg maximum. Run `node --test lib/pricing.test.mjs` to verify boundaries.

Checkout collects name, mobile and email in that order. Apply `supabase/customer-email.sql` before using this checkout. Email delivery and post-email QR display are pending selection/configuration of the email sender and QR destination; entering an email alone does not send a message.

## Environment Variables

Copy `.env.example` to `.env.local` for local development, and configure the same variables in **Vercel → Project Settings → Environment Variables**:

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase Publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | Yes (for `/admin` & Razorpay) | Supabase Secret key (`sb_secret_...`) or legacy `SUPABASE_SERVICE_ROLE_KEY`. Server-only — never expose to the browser. |
| `ADMIN_PASSWORD` | Yes (for `/admin`) | Long, unique staff password |
| `ADMIN_SECURE_COOKIE` | Optional | Automatically `true` in production (`NODE_ENV=production`) |
| `RAZORPAY_KEY_ID` | Optional | Razorpay API Key ID |
| `RAZORPAY_KEY_SECRET` | Optional | Razorpay API Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Optional | Razorpay webhook secret for `/api/payments/webhook` |

## Run Locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Storefront (`/`)**: Service pricing, Chennai locations, and live weight-based laundry checkout.
- **Customer Account & Reservations (`/account`)**: Supabase Auth email/password sign-up & sign-in, real-time drop-off slot booking (next 14 days IST, closed Tuesdays), slot cancellation, and live laundry order tracking.
- **Staff Admin Dashboard (`/admin`)**: Filter orders by stage (`Received`, `In progress`, `Ready`, `Collected`), mark counter payments as paid, and manage drop-off reservations.
- **Auth Callback (`/auth/callback`)**: Handles Supabase email confirmation links.

## Deploy on Vercel

1. Import this GitHub repository in [Vercel](https://vercel.com/new).
2. Add the environment variables listed above.
3. In **Supabase → Authentication → URL Configuration**, add your Vercel URL (`https://<your-app>.vercel.app`) to **Site URL** and `https://<your-app>.vercel.app/auth/callback` to **Redirect URLs**.
4. Deploy!
