# Washing Machi setup

- Extracted independently under `washing-machi`; original Laun monorepo preserved.
- Local Supabase configuration is in ignored `.env.local`. Do not distribute that file.
- Staff login: `/admin`, email `admin@washingmachi.com`, using the password supplied by the owner.
- Staff account provisioned in Supabase Auth and password login verified.
- Authorization checks verified Supabase user `app_metadata.role = staff_admin`, not customer-editable metadata or an email alone.
- Removed shared-password signed-cookie authentication. Supabase manages session validation and refresh.
- Dependencies installed from the ZIP lockfile; install audit reported zero vulnerabilities.
- Production build passed; local production server runs at http://127.0.0.1:3002/admin.

## Remaining database step

The existing `wm_orders` and `wm_bookings` tables return HTTP 403, `permission denied for table`, even for the supplied server key. Run `supabase/staff-access.sql` in this project's Supabase SQL Editor. The publishable and secret API keys do not authorize SQL schema administration. A database connection string or Supabase management access is required to apply this remotely.

Customer table grants/RLS, order creation and reservations still need end-to-end verification after database access is repaired. No existing RLS policies have been weakened. Razorpay is not configured.

## Run

From this directory, run `npm run dev -- --port 3002`, then open `http://localhost:3002/admin`. Use a separate terminal for other development servers.

The requested initial password is weak and the server key was shared in chat. Replace the password in Supabase Auth and rotate the server key before public deployment. Neither value should be committed. ADMIN_PASSWORD is no longer used for runtime authentication.
