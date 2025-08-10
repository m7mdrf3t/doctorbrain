-- Quick Fix for Storage Upload Issues
-- Run this in your Supabase SQL Editor

-- 1. Make sure audio bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio', 'audio', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Disable RLS on storage objects (temporary fix)
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- 3. Verify the bucket exists
SELECT * FROM storage.buckets WHERE id = 'audio';

-- 4. Check if RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'objects' AND schemaname = 'storage';

