-- Grant table permissions to authenticated and anon roles for RLS-protected tables

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_addresses TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.deliveries TO anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.delivery_events TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.push_subscriptions TO anon, authenticated;
