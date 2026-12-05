-- Migration 003: Create delivery_events table
-- Auditable history of delivery status changes

CREATE TABLE IF NOT EXISTS public.delivery_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Reference to delivery
  delivery_id UUID NOT NULL REFERENCES public.deliveries(id) ON DELETE CASCADE,
  
  -- Event status
  status TEXT NOT NULL CHECK (status IN (
    'pending',
    'delivered',
    'left_at_counter_third_party',
    'not_delivered_issue'
  )),
  
  -- Courier observation (e.g., "Deixado no balcão com Maria")
  observation TEXT,
  
  -- Photo proof URL (Supabase Storage path)
  photo_url TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_delivery_events_delivery_id ON public.delivery_events(delivery_id);
CREATE INDEX idx_delivery_events_created_at ON public.delivery_events(created_at DESC);
CREATE INDEX idx_delivery_events_status ON public.delivery_events(status);

-- RLS (Row Level Security) Policies
ALTER TABLE public.delivery_events ENABLE ROW LEVEL SECURITY;

-- Anyone can view events for a delivery they can access
CREATE POLICY "Anyone can view delivery events"
  ON public.delivery_events
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.deliveries
      WHERE id = delivery_events.delivery_id
    )
  );

-- Authenticated users and public (with qr_token) can insert events
CREATE POLICY "Anyone can create delivery events"
  ON public.delivery_events
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.deliveries
      WHERE id = delivery_events.delivery_id
    )
  );

-- Trigger to update delivery.current_status when event is created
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

CREATE TRIGGER trigger_update_delivery_status
  AFTER INSERT ON public.delivery_events
  FOR EACH ROW
  EXECUTE FUNCTION update_delivery_status();

-- Comments for documentation
COMMENT ON TABLE public.delivery_events IS 'Auditable history of delivery status changes';
COMMENT ON COLUMN public.delivery_events.observation IS 'Courier notes (e.g., "Left with security guard Maria")';
COMMENT ON COLUMN public.delivery_events.photo_url IS 'Path to proof photo in Supabase Storage bucket delivery-photos';
