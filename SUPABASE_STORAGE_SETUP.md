# Supabase Storage Setup Guide

## The Problem
The "new row violates row-level security policy" error occurs because:
1. The `audio` bucket doesn't exist in Supabase storage
2. RLS policies are blocking storage operations
3. The service role key might not have proper permissions

## Solution: Manual Setup in Supabase Dashboard

### Step 1: Create the Audio Bucket

1. **Go to your Supabase Dashboard**
   - Navigate to your DoctorBrain project
   - Click on **"Storage"** in the left sidebar

2. **Create New Bucket**
   - Click **"Create a new bucket"**
   - Fill in the details:
     - **Name:** `audio`
     - **Public:** ✅ **Yes** (check this box)
     - **File size limit:** `50MB` or higher
     - **Allowed MIME types:** `audio/*` or `audio/webm,audio/mp3,audio/wav`

3. **Click "Create bucket"**

### Step 2: Verify Bucket Settings

After creating the bucket:
1. Click on the `audio` bucket
2. Go to **"Settings"** tab
3. Ensure:
   - **Public bucket** is enabled
   - **File size limit** is 50MB or higher
   - **Allowed MIME types** includes `audio/webm`

### Step 3: Check RLS Policies

1. Go to **"SQL Editor"** in Supabase
2. Run this query to check current storage policies:

```sql
-- Check current storage policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage';
```

3. If no policies exist, run this to create them:

```sql
-- Create storage policies for audio bucket
CREATE POLICY "Allow authenticated uploads to audio bucket" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'audio' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Allow authenticated users to view audio files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'audio' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Service role can access all audio files" ON storage.objects
FOR ALL USING (
  bucket_id = 'audio' AND
  auth.role() = 'service_role'
);
```

### Step 4: Test the Setup

1. **Try recording audio** in your DoctorBrain app
2. **Check the browser console** for any errors
3. **Verify upload completes** successfully
4. **Check Supabase Storage** to see if files appear

## Alternative: Disable RLS Temporarily

If the above doesn't work, temporarily disable RLS:

```sql
-- Temporarily disable RLS on storage objects
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
```

**Note:** This is less secure but will definitely work for testing.

## Environment Variables Check

Make sure these are set in your `.env.local`:

```bash
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## Troubleshooting

### Issue: "Bucket not found"
- Create the bucket manually in Supabase Dashboard
- Ensure the bucket name is exactly `audio`

### Issue: "Permission denied"
- Check that your service role key is correct
- Verify the bucket is public
- Try disabling RLS temporarily

### Issue: "File too large"
- Increase the bucket's file size limit in Supabase Dashboard

### Issue: "Invalid MIME type"
- Add `audio/webm` to the bucket's allowed MIME types

## Expected Result

After following these steps:
- ✅ Audio bucket exists in Supabase Storage
- ✅ Bucket is public and accessible
- ✅ Voice recording uploads work
- ✅ No more RLS policy errors
- ✅ Files are stored in Supabase cloud storage

## Next Steps

Once storage works:
1. Test voice recording functionality
2. Verify AI processing pipeline works
3. Check that audio files are accessible
4. Re-enable RLS with proper policies if needed

