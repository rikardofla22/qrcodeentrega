-- Migration: Create locations table (1 QR code per physical location)
-- and link user_addresses to a location_id so multiple residents
-- in a condominium or vila/quintal share the same QR code.

CREATE TABLE IF NOT EXISTS public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_token TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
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
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Reuse generate_qr_token() from migration 002
CREATE OR REPLACE FUNCTION set_location_qr_token()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.qr_token IS NULL OR NEW.qr_token = '' THEN
    NEW.qr_token := generate_qr_token();
    FOR i IN 1..5 LOOP
      BEGIN
        PERFORM 1 FROM public.locations WHERE qr_token = NEW.qr_token;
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

CREATE TRIGGER trigger_set_location_qr_token
  BEFORE INSERT ON public.locations
  FOR EACH ROW
  EXECUTE FUNCTION set_location_qr_token();

CREATE TRIGGER update_locations_updated_at
  BEFORE UPDATE ON public.locations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE UNIQUE INDEX idx_locations_qr_token ON public.locations(qr_token);
CREATE INDEX idx_locations_created_by ON public.locations(created_by);

-- Link user_addresses to locations
ALTER TABLE public.user_addresses
  ADD COLUMN IF NOT EXISTS location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_user_addresses_location_id
  ON public.user_addresses(location_id);

-- RLS for locations
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view location by qr_token"
  ON public.locations
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create locations"
  ON public.locations
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Creators can update own locations"
  ON public.locations
  FOR UPDATE
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Allow public/courier listing of residents linked to a location
CREATE POLICY "Anyone can view addresses linked to a location"
  ON public.user_addresses
  FOR SELECT
  USING (location_id IS NOT NULL);

-- Grant permissions for anon and authenticated roles
GRANT SELECT ON public.locations TO anon, authenticated;
GRANT INSERT, UPDATE ON public.locations TO authenticated;
GRANT INSERT ON public.deliveries TO anon;

CREATE POLICY "Anyone can create delivery for a location resident"
  ON public.deliveries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_addresses ua
      WHERE ua.id = address_id AND ua.location_id IS NOT NULL
    )
  );

COMMENT ON TABLE public.locations IS 'Physical locations (condo, vila/quintal, house) that share a single QR code';
COMMENT ON COLUMN public.user_addresses.location_id IS 'Optional link to a shared physical location';
