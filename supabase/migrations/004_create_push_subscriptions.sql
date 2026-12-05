-- Migration 004: Create push_subscriptions table
-- Stores Web Push API subscriptions for real-time notifications

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Link to user (nullable for guest subscriptions)
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Link to specific delivery (nullable for general user subscriptions)
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE CASCADE,
  
  -- Web Push subscription details (from PushSubscription.toJSON())
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL, -- Public key for encryption
  auth TEXT NOT NULL,   -- Auth secret for encryption
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE UNIQUE INDEX idx_push_subscriptions_endpoint ON public.push_subscriptions(endpoint);
CREATE INDEX idx_push_subscriptions_user_id ON public.push_subscriptions(user_id);
CREATE INDEX idx_push_subscriptions_delivery_id ON public.push_subscriptions(delivery_id);

-- RLS (Row Level Security) Policies
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON public.push_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own subscriptions
CREATE POLICY "Users can insert own subscriptions"
  ON public.push_subscriptions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Users can delete their own subscriptions
CREATE POLICY "Users can delete own subscriptions"
  ON public.push_subscriptions
  FOR DELETE
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Service role can read all subscriptions (for Edge Function)
CREATE POLICY "Service role can read all subscriptions"
  ON public.push_subscriptions
  FOR SELECT
  TO service_role
  USING (true);

-- Comments for documentation
COMMENT ON TABLE public.push_subscriptions IS 'Web Push API subscriptions for delivery notifications';
COMMENT ON COLUMN public.push_subscriptions.endpoint IS 'Unique push service endpoint URL';
COMMENT ON COLUMN public.push_subscriptions.p256dh IS 'Client public key (base64)';
COMMENT ON COLUMN public.push_subscriptions.auth IS 'Authentication secret (base64)';
