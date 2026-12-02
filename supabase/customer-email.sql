-- Apply in Supabase SQL Editor before deploying the new checkout.
-- Historical orders remain valid; new checkout requests require email in the API.
ALTER TABLE public.wm_orders ADD COLUMN IF NOT EXISTS customer_email text;
NOTIFY pgrst, 'reload schema';
