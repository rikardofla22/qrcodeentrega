-- Migration: Fix permissions for locations table
-- Allow anonymous users to create locations (for /criar-local page)

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Authenticated users can create locations" ON public.locations;

-- Create new policy allowing anyone (including anon) to create locations
CREATE POLICY "Anyone can create locations"
  ON public.locations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Ensure the table is accessible
GRANT INSERT ON public.locations TO anon;
GRANT SELECT ON public.locations TO anon;

-- Update policy for viewing locations (already exists but let's ensure it's correct)
DROP POLICY IF EXISTS "Anyone can view location by qr_token" ON public.locations;
CREATE POLICY "Anyone can view locations"
  ON public.locations
  FOR SELECT
  TO anon, authenticated
  USING (true);

COMMENT ON POLICY "Anyone can create locations" ON public.locations IS 
  'Allows anyone to create a physical location. No authentication required for /criar-local page.';

