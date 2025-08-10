-- DoctorBrain Recording Functionality Database Updates
-- Run these commands in your Supabase SQL Editor

-- 1. Add new columns to encounters table for recording functionality
ALTER TABLE encounters 
ADD COLUMN IF NOT EXISTS recording_session_id TEXT,
ADD COLUMN IF NOT EXISTS recording_started_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS recording_ended_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS recording_duration_seconds INTEGER,
ADD COLUMN IF NOT EXISTS audio_file_path TEXT,
ADD COLUMN IF NOT EXISTS audio_file_url TEXT;

-- 2. Update the status check constraint to include 'recording' status
ALTER TABLE encounters 
DROP CONSTRAINT IF EXISTS encounters_status_check;

ALTER TABLE encounters 
ADD CONSTRAINT encounters_status_check 
CHECK (status IN ('created', 'recording', 'uploaded', 'transcribed', 'parsed', 'analyzed', 'failed'));

-- 3. Update existing encounters to have 'created' status if they don't have a status
UPDATE encounters 
SET status = 'created' 
WHERE status IS NULL;

-- 4. Create indexes for better performance on recording queries
CREATE INDEX IF NOT EXISTS idx_encounters_recording_session_id ON encounters(recording_session_id);
CREATE INDEX IF NOT EXISTS idx_encounters_recording_started_at ON encounters(recording_started_at);
CREATE INDEX IF NOT EXISTS idx_encounters_status_doctor_id ON encounters(status, doctor_id);

-- 5. Add comments to document the new columns
COMMENT ON COLUMN encounters.recording_session_id IS 'Unique identifier for recording session';
COMMENT ON COLUMN encounters.recording_started_at IS 'Timestamp when recording started';
COMMENT ON COLUMN encounters.recording_ended_at IS 'Timestamp when recording ended';
COMMENT ON COLUMN encounters.recording_duration_seconds IS 'Duration of recording in seconds';
COMMENT ON COLUMN encounters.audio_file_path IS 'Path to audio file in storage';
COMMENT ON COLUMN encounters.audio_file_url IS 'Public URL for audio file';

-- 6. Verify the changes
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'encounters' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- 7. Check the status constraint
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'encounters'::regclass 
  AND contype = 'c';
