-- Comprehensive Debugging for User Signup Issues
-- Run this in your Supabase SQL Editor

-- 1. Check if the user_role enum exists and has correct values
SELECT 'Checking user_role enum...' as debug_step;
SELECT unnest(enum_range(NULL::user_role)) as available_roles;

-- 2. Check profiles table structure
SELECT 'Checking profiles table structure...' as debug_step;
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default,
  character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Check if there are any existing profiles (might cause conflicts)
SELECT 'Checking existing profiles...' as debug_step;
SELECT COUNT(*) as total_profiles FROM profiles;

-- 4. Check trigger status
SELECT 'Checking trigger...' as debug_step;
SELECT 
  trigger_name,
  event_manipulation,
  action_timing,
  action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

-- 5. Check function status
SELECT 'Checking function...' as debug_step;
SELECT 
  routine_name,
  routine_type,
  data_type,
  routine_definition
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';

-- 6. Check RLS policies on profiles table
SELECT 'Checking RLS policies...' as debug_step;
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'profiles';

-- 7. Check if RLS is enabled on profiles
SELECT 'Checking RLS status...' as debug_step;
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename = 'profiles' AND schemaname = 'public';

-- 8. Test the function manually (this will show any syntax errors)
SELECT 'Testing function definition...' as debug_step;
SELECT pg_get_functiondef(oid) as function_definition
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- 9. Check for any recent errors in the logs (if available)
SELECT 'Checking for recent errors...' as debug_step;
-- This might not work in all Supabase instances, but worth trying
SELECT 
  log_time,
  log_level,
  log_message
FROM pg_stat_activity 
WHERE state = 'active' 
AND query LIKE '%profiles%'
ORDER BY log_time DESC
LIMIT 10;

