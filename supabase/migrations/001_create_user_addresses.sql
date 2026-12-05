-- Migration 001: Create user_addresses table
-- Stores user delivery addresses with flexible structure for cascade flow

CREATE TABLE IF NOT EXISTS public.user_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Location type for cascade logic
  location_type TEXT NOT NULL CHECK (location_type IN (
    'casa',
    'condominio',
    'vila_quintal',
    'sitio_parque',
    'comercio'
  )),
  
  -- Main address fields
  cep TEXT NOT NULL,
  street TEXT NOT NULL,
  main_number TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  
  -- Dynamic details from cascade decision tree (JSONB for flexibility)
  details JSONB NOT NULL DEFAULT '{}',
  
  -- Pre-formatted instructions for delivery person (generated from details)
  formatted_instructions TEXT NOT NULL,
  
  -- Authorized receivers (e.g., ['Portaria', 'Balcão', 'Vizinho Casa 2'])
  authorized_receivers TEXT[] DEFAULT ARRAY[]::TEXT[],
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_user_addresses_user_id ON public.user_addresses(user_id);
CREATE INDEX idx_user_addresses_cep ON public.user_addresses(cep);
CREATE INDEX idx_user_addresses_location_type ON public.user_addresses(location_type);

-- RLS (Row Level Security) Policies
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;

-- Users can only see their own addresses
CREATE POLICY "Users can view own addresses"
  ON public.user_addresses
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own addresses
CREATE POLICY "Users can insert own addresses"
  ON public.user_addresses
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own addresses
CREATE POLICY "Users can update own addresses"
  ON public.user_addresses
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own addresses
CREATE POLICY "Users can delete own addresses"
  ON public.user_addresses
  FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_addresses_updated_at
  BEFORE UPDATE ON public.user_addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE public.user_addresses IS 'Stores user delivery addresses with cascade flow structure';
COMMENT ON COLUMN public.user_addresses.location_type IS 'Type of location: casa, condominio, vila_quintal, sitio_parque, comercio';
COMMENT ON COLUMN public.user_addresses.details IS 'Dynamic JSONB storing cascade flow answers';
COMMENT ON COLUMN public.user_addresses.formatted_instructions IS 'Human-readable delivery instructions for courier';
