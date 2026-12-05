-- Migration 005: Create Storage bucket for delivery photos
-- Public read, authenticated/qr_token write

-- Create bucket if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('delivery-photos', 'delivery-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Anyone can read from delivery-photos bucket
CREATE POLICY "Public can view delivery photos"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'delivery-photos');

-- Policy: Authenticated users can upload to delivery-photos
CREATE POLICY "Authenticated users can upload delivery photos"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'delivery-photos');

-- Policy: Allow uploads with valid delivery reference (for anonymous courier uploads)
-- Path format: delivery-photos/{delivery_id}/{filename}
CREATE POLICY "Anyone can upload with valid delivery path"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'delivery-photos' AND
    (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.deliveries
    )
  );

-- Policy: Users can delete their own delivery photos
CREATE POLICY "Users can delete own delivery photos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'delivery-photos' AND
    (storage.foldername(name))[1] IN (
      SELECT d.id::text 
      FROM public.deliveries d
      WHERE d.customer_id = auth.uid()
    )
  );

-- Comments
COMMENT ON TABLE storage.buckets IS 'delivery-photos bucket stores delivery proof photos';
