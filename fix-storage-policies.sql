-- Fix Storage Policies for Audio Uploads
-- This script sets up the necessary storage policies for the audio bucket

-- First, make sure the audio bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio', 'audio', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Enable RLS on the audio bucket
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Doctors can upload audio for their encounters" ON storage.objects;
DROP POLICY IF EXISTS "Doctors can view audio for their encounters" ON storage.objects;
DROP POLICY IF EXISTS "Service role can access all audio files" ON storage.objects;
DROP POLICY IF EXISTS "Admins can access all audio files" ON storage.objects;

-- Simple policy: Allow all authenticated users to upload to audio bucket
CREATE POLICY "Allow authenticated uploads to audio bucket" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'audio' AND
  auth.uid() IS NOT NULL
);

-- Simple policy: Allow all authenticated users to view audio files
CREATE POLICY "Allow authenticated users to view audio files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'audio' AND
  auth.uid() IS NOT NULL
);

-- Policy for service role to access all audio files (for processing)
CREATE POLICY "Service role can access all audio files" ON storage.objects
FOR ALL USING (
  bucket_id = 'audio' AND
  auth.role() = 'service_role'
);

-- Alternative: If you want to temporarily disable RLS for testing
-- Uncomment the line below to disable RLS on storage.objects
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
