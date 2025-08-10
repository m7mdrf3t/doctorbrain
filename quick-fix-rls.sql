-- Quick fix: Temporarily disable RLS for transcripts and analyses tables
-- This will allow the service role to insert data

-- Disable RLS for transcripts table
ALTER TABLE transcripts DISABLE ROW LEVEL SECURITY;

-- Disable RLS for analyses table  
ALTER TABLE analyses DISABLE ROW LEVEL SECURITY;

-- Disable RLS for structured_notes table
ALTER TABLE structured_notes DISABLE ROW LEVEL SECURITY;

-- Verify the changes
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('transcripts', 'analyses', 'structured_notes');
