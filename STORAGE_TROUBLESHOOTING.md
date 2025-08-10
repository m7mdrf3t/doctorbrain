# Storage Upload Troubleshooting Guide

## Issue: "new row violates row-level security policy" Error

This error occurs when trying to upload audio files to Supabase storage due to RLS (Row Level Security) policies.

## Quick Fixes (Try in Order)

### 1. Run the Quick Fix Script
Execute this in your Supabase SQL Editor:

```sql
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
```

### 2. Check Bucket Configuration
In your Supabase Dashboard:
1. Go to Storage
2. Check if the `audio` bucket exists
3. Make sure it's set to **Public**
4. Verify file size limits are appropriate (50MB+)

### 3. Verify Environment Variables
Make sure these are set in your `.env.local`:
```
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## Advanced Solutions

### Option 1: Proper Storage Policies
If you want to keep RLS enabled, run this script:

```sql
-- Enable RLS on the audio bucket
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Allow authenticated uploads to audio bucket" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to view audio files" ON storage.objects;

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
```

### Option 2: Manual Bucket Creation
In Supabase Dashboard:
1. Go to Storage
2. Click "Create a new bucket"
3. Name: `audio`
4. Public: ✅ Yes
5. File size limit: 50MB
6. Allowed MIME types: `audio/*`

## Testing the Fix

1. Try recording audio in the encounter creation page
2. Check browser console for any errors
3. Verify the upload completes successfully
4. Check that the encounter status updates correctly

## Common Issues

### Issue: "Bucket not found"
**Solution**: Create the bucket manually in Supabase Dashboard or run the quick fix script.

### Issue: "Permission denied"
**Solution**: Disable RLS temporarily or set up proper storage policies.

### Issue: "File too large"
**Solution**: Increase the bucket's file size limit in Supabase Dashboard.

### Issue: "Invalid MIME type"
**Solution**: Add `audio/webm` to the bucket's allowed MIME types.

## Re-enabling RLS (After Testing)

Once everything works, you can re-enable RLS with proper policies:

```sql
-- Re-enable RLS
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Add proper policies (see Option 1 above)
```

## Support

If the issue persists:
1. Check the browser console for detailed error messages
2. Verify all environment variables are correct
3. Ensure you're using the latest version of the code
4. Check Supabase project logs for additional error details

