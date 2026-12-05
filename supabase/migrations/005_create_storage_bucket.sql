-- Migration 005: Create Storage bucket for delivery photos
-- NOTA: O bucket deve ser criado manualmente no dashboard Supabase em Storage
-- Esta migration apenas cria as policies de acesso

-- Este script assume que o bucket 'delivery-photos' já foi criado manualmente no dashboard
-- Para criar: Dashboard > Storage > "New bucket" > Name: "delivery-photos" > Public bucket: YES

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

-- INSTRUÇÕES:
-- 1. Vá em Storage no dashboard Supabase
-- 2. Clique em "New bucket"
-- 3. Nome: delivery-photos
-- 4. Public bucket: YES (habilitar)
-- 5. File size limit: 5 MB
-- 6. Allowed MIME types: image/jpeg, image/png, image/webp
-- 7. Depois execute esta migration para criar as policies
