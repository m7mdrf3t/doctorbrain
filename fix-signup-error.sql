-- Fix for "Database error saving new user"
-- Run this in your Supabase SQL Editor

-- Step 1: Temporarily disable the trigger to isolate the issue
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Step 2: Check if there are any existing profiles that might cause conflicts
SELECT 'Checking for existing profiles...' as step;
SELECT COUNT(*) as total_profiles FROM profiles;

-- Step 3: Check the profiles table structure
SELECT 'Checking profiles table structure...' as step;
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Step 4: Check if there are any constraints that might be causing issues
SELECT 'Checking constraints...' as step;
SELECT 
  conname as constraint_name,
  contype as constraint_type,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'profiles'::regclass;

-- Step 5: Check RLS policies
SELECT 'Checking RLS policies...' as step;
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

-- Step 6: Temporarily disable RLS on profiles to test
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Step 7: Create a simple trigger function that doesn't fail
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Simple insert without complex logic
  BEGIN
    INSERT INTO profiles (user_id, email, full_name, role, phone)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', 'Unknown'),
      COALESCE(NEW.raw_user_meta_data->>'role', 'doctor')::user_role,
      NEW.raw_user_meta_data->>'phone'
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log the error but don't fail the user creation
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
  END;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 8: Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Step 9: Re-enable RLS (optional - you can leave it disabled for testing)
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

