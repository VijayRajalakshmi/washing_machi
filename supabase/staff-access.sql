-- Run in the intended Supabase project's SQL Editor as its database owner.
-- Only the private server-side service_role receives staff table privileges.
-- This preserves existing customer RLS policies and does not grant public access.
BEGIN;
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.wm_orders TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.wm_bookings TO service_role;
COMMIT;
NOTIFY pgrst, 'reload schema';
