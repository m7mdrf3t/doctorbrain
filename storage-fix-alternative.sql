-- Alternative Storage Fix (No RLS modification needed)
-- This approach works with limited permissions

-- 1. Create the audio bucket if it doesn't exist
-- Note: This will only work if you have bucket creation permissions
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'audio', 
  'audio', 
  true, 
  52428800, -- 50MB limit
  ARRAY['audio/webm', 'audio/mp3', 'audio/wav', 'audio/mpeg']
)
ON CONFLICT (id) DO UPDATE SET 
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['audio/webm', 'audio/mp3', 'audio/wav', 'audio/mpeg'];

-- 2. Create storage policies that work with your permissions
-- Drop any existing policies first
DROP POLICY IF EXISTS "Allow authenticated uploads to audio bucket" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to view audio files" ON storage.objects;
DROP POLICY IF EXISTS "Public access to audio files" ON storage.objects;

-- 3. Create a simple policy for authenticated users
CREATE POLICY "Allow authenticated uploads to audio bucket" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'audio' AND
  auth.uid() IS NOT NULL
);

-- 4. Create a policy for viewing audio files
CREATE POLICY "Allow authenticated users to view audio files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'audio' AND
  auth.uid() IS NOT NULL
);

-- 5. Verify the bucket exists
SELECT * FROM storage.buckets WHERE id = 'audio';

-- 6. Check current storage policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage';

