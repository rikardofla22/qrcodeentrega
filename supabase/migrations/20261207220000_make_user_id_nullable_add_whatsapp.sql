-- Migration: Make user_id nullable and add whatsapp field to user_addresses
-- This allows residents to register without authentication, identified by phone number

-- Make user_id nullable (allow registration without login)
ALTER TABLE public.user_addresses
  ALTER COLUMN user_id DROP NOT NULL;

-- Add whatsapp field for identification and notifications
ALTER TABLE public.user_addresses
  ADD COLUMN IF NOT EXISTS whatsapp TEXT;

-- Create index for whatsapp lookups
CREATE INDEX IF NOT EXISTS idx_user_addresses_whatsapp 
  ON public.user_addresses(whatsapp);

-- Update RLS policies to allow unauthenticated inserts when linked to a location
DROP POLICY IF EXISTS "Users can insert own addresses" ON public.user_addresses;
CREATE POLICY "Users can insert own addresses or location residents"
  ON public.user_addresses
  FOR INSERT
  WITH CHECK (
    -- Authenticated users can insert their own
    (auth.uid() = user_id) OR
    -- Anyone can insert if linked to a valid location (unauthenticated residents)
    (location_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.locations WHERE id = location_id
    ))
  );

-- Allow users to view their own addresses OR addresses linked to locations (for delivery driver)
DROP POLICY IF EXISTS "Users can view own addresses" ON public.user_addresses;
CREATE POLICY "Users can view own addresses or location addresses"
  ON public.user_addresses
  FOR SELECT
  USING (
    -- Own addresses
    (auth.uid() = user_id) OR
    -- Anyone can view addresses linked to locations (needed for delivery driver page)
    (location_id IS NOT NULL)
  );

-- Update policy: Users can update own addresses OR location-linked addresses by whatsapp
DROP POLICY IF EXISTS "Users can update own addresses" ON public.user_addresses;
CREATE POLICY "Users can update own addresses or by whatsapp"
  ON public.user_addresses
  FOR UPDATE
  USING (
    (auth.uid() = user_id) OR
    -- Allow update by matching whatsapp (for residents without auth)
    (whatsapp IS NOT NULL AND whatsapp = current_setting('request.jwt.claims', true)::json->>'phone')
  )
  WITH CHECK (
    (auth.uid() = user_id) OR
    (whatsapp IS NOT NULL AND whatsapp = current_setting('request.jwt.claims', true)::json->>'phone')
  );

COMMENT ON COLUMN public.user_addresses.whatsapp IS 'WhatsApp number for notifications and identification (optional for authenticated users, required for anonymous residents)';

