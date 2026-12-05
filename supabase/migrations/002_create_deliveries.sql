-- Migration 002: Create deliveries table
-- Stores delivery orders with unique QR token

CREATE TABLE IF NOT EXISTS public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Unique QR token for secure URL access (/e/:qr_token)
  qr_token TEXT NOT NULL UNIQUE,
  
  -- Customer info (nullable for guest/one-time deliveries)
  customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_whatsapp TEXT NOT NULL, -- Format: 5521999999999 (international)
  
  -- Delivery address
  address_id UUID NOT NULL REFERENCES public.user_addresses(id) ON DELETE RESTRICT,
  
  -- Current delivery status
  current_status TEXT NOT NULL DEFAULT 'pending' CHECK (current_status IN (
    'pending',
    'delivered',
    'left_at_counter_third_party',
    'not_delivered_issue'
  )),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Function to generate secure QR token (high entropy, URL-safe)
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

-- Trigger to auto-generate qr_token on insert if not provided
CREATE OR REPLACE FUNCTION set_qr_token()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.qr_token IS NULL OR NEW.qr_token = '' THEN
    NEW.qr_token := generate_qr_token();
    -- Ensure uniqueness (retry up to 5 times if collision)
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

CREATE TRIGGER trigger_set_qr_token
  BEFORE INSERT ON public.deliveries
  FOR EACH ROW
  EXECUTE FUNCTION set_qr_token();

-- Indexes for performance
CREATE UNIQUE INDEX idx_deliveries_qr_token ON public.deliveries(qr_token);
CREATE INDEX idx_deliveries_customer_id ON public.deliveries(customer_id);
CREATE INDEX idx_deliveries_address_id ON public.deliveries(address_id);
CREATE INDEX idx_deliveries_current_status ON public.deliveries(current_status);
CREATE INDEX idx_deliveries_created_at ON public.deliveries(created_at DESC);

-- RLS (Row Level Security) Policies
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

-- Public can view delivery by qr_token (for courier access)
CREATE POLICY "Anyone can view delivery by qr_token"
  ON public.deliveries
  FOR SELECT
  USING (true); -- We rely on qr_token secrecy for security

-- Only authenticated users can create deliveries
CREATE POLICY "Authenticated users can create deliveries"
  ON public.deliveries
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Customers can view their own deliveries
CREATE POLICY "Customers can view own deliveries"
  ON public.deliveries
  FOR SELECT
  USING (auth.uid() = customer_id);

-- Only delivery status can be updated (by courier with qr_token)
CREATE POLICY "Anyone can update delivery status"
  ON public.deliveries
  FOR UPDATE
  USING (true)
  WITH CHECK (true); -- Application logic validates qr_token

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_deliveries_updated_at
  BEFORE UPDATE ON public.deliveries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE public.deliveries IS 'Main deliveries table with QR code tokens';
COMMENT ON COLUMN public.deliveries.qr_token IS 'Unique 32-char token for secure URL access';
COMMENT ON COLUMN public.deliveries.customer_whatsapp IS 'International format: 5521999999999';
COMMENT ON COLUMN public.deliveries.current_status IS 'pending, delivered, left_at_counter_third_party, not_delivered_issue';
