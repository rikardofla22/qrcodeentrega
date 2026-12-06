-- =============================================================================
-- EXECUTE TODAS AS MIGRATIONS DE UMA VEZ
-- =============================================================================
-- Copie TODO este arquivo e cole no SQL Editor do dashboard Supabase
-- Depois clique em RUN
-- =============================================================================

-- Migration 001: Create user_addresses table
CREATE TABLE IF NOT EXISTS public.user_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_type TEXT NOT NULL CHECK (location_type IN (
    'casa',
    'condominio',
    'vila_quintal',
    'sitio_parque',
    'comercio'
  )),
  cep TEXT NOT NULL,
  street TEXT NOT NULL,
  main_number TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}',
  formatted_instructions TEXT NOT NULL,
  authorized_receivers TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON public.user_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_addresses_cep ON public.user_addresses(cep);
CREATE INDEX IF NOT EXISTS idx_user_addresses_location_type ON public.user_addresses(location_type);

ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own addresses" ON public.user_addresses;
CREATE POLICY "Users can view own addresses"
  ON public.user_addresses FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own addresses" ON public.user_addresses;
CREATE POLICY "Users can insert own addresses"
  ON public.user_addresses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own addresses" ON public.user_addresses;
CREATE POLICY "Users can update own addresses"
  ON public.user_addresses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own addresses" ON public.user_addresses;
CREATE POLICY "Users can delete own addresses"
  ON public.user_addresses FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_user_addresses_updated_at ON public.user_addresses;
CREATE TRIGGER update_user_addresses_updated_at
  BEFORE UPDATE ON public.user_addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Migration 002: Create deliveries table
CREATE OR REPLACE FUNCTION generate_qr_token()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..32 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql VOLATILE;

CREATE TABLE IF NOT EXISTS public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_token TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_whatsapp TEXT NOT NULL,
  address_id UUID NOT NULL REFERENCES public.user_addresses(id) ON DELETE RESTRICT,
  current_status TEXT NOT NULL DEFAULT 'pending' CHECK (current_status IN (
    'pending',
    'delivered',
    'left_at_counter_third_party',
    'not_delivered_issue'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION set_qr_token()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.qr_token IS NULL OR NEW.qr_token = '' THEN
    NEW.qr_token := generate_qr_token();
    FOR i IN 1..5 LOOP
      BEGIN
        PERFORM 1 FROM public.deliveries WHERE qr_token = NEW.qr_token;
        IF NOT FOUND THEN
          EXIT;
        END IF;
        NEW.qr_token := generate_qr_token();
      END;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_qr_token ON public.deliveries;
CREATE TRIGGER trigger_set_qr_token
  BEFORE INSERT ON public.deliveries
  FOR EACH ROW
  EXECUTE FUNCTION set_qr_token();

CREATE UNIQUE INDEX IF NOT EXISTS idx_deliveries_qr_token ON public.deliveries(qr_token);
CREATE INDEX IF NOT EXISTS idx_deliveries_customer_id ON public.deliveries(customer_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_address_id ON public.deliveries(address_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_current_status ON public.deliveries(current_status);
CREATE INDEX IF NOT EXISTS idx_deliveries_created_at ON public.deliveries(created_at DESC);

ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view delivery by qr_token" ON public.deliveries;
CREATE POLICY "Anyone can view delivery by qr_token"
  ON public.deliveries FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create deliveries" ON public.deliveries;
CREATE POLICY "Authenticated users can create deliveries"
  ON public.deliveries FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Customers can view own deliveries" ON public.deliveries;
CREATE POLICY "Customers can view own deliveries"
  ON public.deliveries FOR SELECT
  USING (auth.uid() = customer_id);

DROP POLICY IF EXISTS "Anyone can update delivery status" ON public.deliveries;
CREATE POLICY "Anyone can update delivery status"
  ON public.deliveries FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP TRIGGER IF EXISTS update_deliveries_updated_at ON public.deliveries;
CREATE TRIGGER update_deliveries_updated_at
  BEFORE UPDATE ON public.deliveries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Migration 003: Create delivery_events table
CREATE TABLE IF NOT EXISTS public.delivery_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id UUID NOT NULL REFERENCES public.deliveries(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN (
    'pending',
    'delivered',
    'left_at_counter_third_party',
    'not_delivered_issue'
  )),
  observation TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_events_delivery_id ON public.delivery_events(delivery_id);
CREATE INDEX IF NOT EXISTS idx_delivery_events_created_at ON public.delivery_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_delivery_events_status ON public.delivery_events(status);

ALTER TABLE public.delivery_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view delivery events" ON public.delivery_events;
CREATE POLICY "Anyone can view delivery events"
  ON public.delivery_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.deliveries
      WHERE id = delivery_events.delivery_id
    )
  );

DROP POLICY IF EXISTS "Anyone can create delivery events" ON public.delivery_events;
CREATE POLICY "Anyone can create delivery events"
  ON public.delivery_events FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.deliveries
      WHERE id = delivery_events.delivery_id
    )
  );

CREATE OR REPLACE FUNCTION update_delivery_status()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.deliveries
  SET 
    current_status = NEW.status,
    updated_at = NOW()
  WHERE id = NEW.delivery_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_delivery_status ON public.delivery_events;
CREATE TRIGGER trigger_update_delivery_status
  AFTER INSERT ON public.delivery_events
  FOR EACH ROW
  EXECUTE FUNCTION update_delivery_status();

-- Migration 004: Create push_subscriptions table
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_push_subscriptions_endpoint ON public.push_subscriptions(endpoint);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON public.push_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_delivery_id ON public.push_subscriptions(delivery_id);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.push_subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON public.push_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own subscriptions" ON public.push_subscriptions;
CREATE POLICY "Users can insert own subscriptions"
  ON public.push_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can delete own subscriptions" ON public.push_subscriptions;
CREATE POLICY "Users can delete own subscriptions"
  ON public.push_subscriptions FOR DELETE
  USING (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Service role can read all subscriptions" ON public.push_subscriptions;
CREATE POLICY "Service role can read all subscriptions"
  ON public.push_subscriptions FOR SELECT
  TO service_role
  USING (true);

-- =============================================================================
-- VERIFICAÇÃO FINAL
-- =============================================================================
SELECT 
  'Migrations executadas com sucesso!' as status,
  COUNT(*) as total_tabelas
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('user_addresses', 'deliveries', 'delivery_events', 'push_subscriptions');
