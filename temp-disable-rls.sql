-- Temporary: Disable RLS for testing
-- Run this in your Supabase SQL Editor to temporarily disable RLS

-- Disable RLS on patients table
ALTER TABLE patients DISABLE ROW LEVEL SECURITY;

-- Disable RLS on encounters table  
ALTER TABLE encounters DISABLE ROW LEVEL SECURITY;

-- Disable RLS on profiles table
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Disable RLS on transcripts table
ALTER TABLE transcripts DISABLE ROW LEVEL SECURITY;

-- Disable RLS on structured_notes table
ALTER TABLE structured_notes DISABLE ROW LEVEL SECURITY;

-- Disable RLS on analyses table
ALTER TABLE analyses DISABLE ROW LEVEL SECURITY;

-- Disable RLS on notifications table
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;

-- Disable RLS on audit_logs table
ALTER TABLE audit_logs DISABLE ROW LEVEL SECURITY;

-- Disable RLS on storage objects (for audio uploads)
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- To re-enable RLS later, run:
-- ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE transcripts ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE structured_notes ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
