-- Fix RLS policies for transcripts and analyses tables
-- The service role should be able to bypass RLS for these tables

-- Drop existing policies
DROP POLICY IF EXISTS "Service role can insert transcripts" ON transcripts;
DROP POLICY IF EXISTS "Service role can insert analyses" ON analyses;
DROP POLICY IF EXISTS "Service role can insert structured notes" ON structured_notes;

-- Create new policies that allow service role to bypass RLS
CREATE POLICY "Service role can insert transcripts" ON transcripts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Service role can insert analyses" ON analyses
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Service role can insert structured notes" ON structured_notes
  FOR INSERT WITH CHECK (true);

-- Also add policies for service role to update these tables
CREATE POLICY "Service role can update transcripts" ON transcripts
  FOR UPDATE USING (true);

CREATE POLICY "Service role can update analyses" ON analyses
  FOR UPDATE USING (true);

CREATE POLICY "Service role can update structured notes" ON structured_notes
  FOR UPDATE USING (true);

-- Add policies for service role to delete these tables (if needed)
CREATE POLICY "Service role can delete transcripts" ON transcripts
  FOR DELETE USING (true);

CREATE POLICY "Service role can delete analyses" ON analyses
  FOR DELETE USING (true);

CREATE POLICY "Service role can delete structured notes" ON structured_notes
  FOR DELETE USING (true);

-- Verify the policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename IN ('transcripts', 'analyses', 'structured_notes')
ORDER BY tablename, policyname;
