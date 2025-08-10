-- Manual Trigger Test
-- Run this in your Supabase SQL Editor to test the trigger manually

-- 1. First, let's see what the trigger function looks like
SELECT 'Current trigger function:' as test_step;
SELECT pg_get_functiondef(oid) as function_definition
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- 2. Test the function with sample data (this will show if there are syntax errors)
SELECT 'Testing function with sample data...' as test_step;

-- Create a test record to simulate what the trigger would receive
DO $$
DECLARE
  test_user_id UUID := gen_random_uuid();
  test_email TEXT := 'test@example.com';
  test_full_name TEXT := 'Test User';
  test_role TEXT := 'doctor';
  test_phone TEXT := '1234567890';
BEGIN
  -- Simulate the trigger function call
  INSERT INTO profiles (user_id, email, full_name, role, phone)
  VALUES (
    test_user_id,
    test_email,
    test_full_name,
    test_role::user_role,
    test_phone
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RAISE NOTICE 'Test profile created successfully with ID: %', test_user_id;
  
  -- Clean up the test data
  DELETE FROM profiles WHERE user_id = test_user_id;
  RAISE NOTICE 'Test data cleaned up';
END $$;

-- 3. Check if there are any constraint violations
SELECT 'Checking for constraint issues...' as test_step;
SELECT 
  conname as constraint_name,
  contype as constraint_type,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'profiles'::regclass;

-- 4. Check if the phone column can accept NULL values
SELECT 'Checking phone column constraints...' as test_step;
SELECT 
  column_name,
  is_nullable,
  data_type,
  column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name = 'phone';

