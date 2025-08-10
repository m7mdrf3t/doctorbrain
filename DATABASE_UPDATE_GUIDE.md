# Database Update Guide for Recording Functionality

## 🎯 **What We're Adding**

The recording functionality requires these new database columns in the `encounters` table:

- `recording_session_id` - Unique identifier for each recording session
- `recording_started_at` - When recording started
- `recording_ended_at` - When recording ended  
- `recording_duration_seconds` - Duration of recording
- `audio_file_path` - Path to audio file in storage
- `audio_file_url` - Public URL for audio file

## 📋 **Step-by-Step Instructions**

### **Step 1: Access Supabase Dashboard**

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in to your account
3. Select your **DoctorBrain** project
4. Navigate to **SQL Editor** in the left sidebar

### **Step 2: Run the Database Updates**

1. **Copy the SQL commands** from `recording-database-updates.sql`
2. **Paste them** into the SQL Editor
3. **Click "Run"** to execute the commands

### **Step 3: Verify the Changes**

After running the commands, you should see:

1. **New columns added** to the `encounters` table
2. **Status constraint updated** to include 'recording' status
3. **Indexes created** for better performance
4. **Verification queries** showing the new structure

## 🔍 **Expected Results**

### **After running the commands, you should see:**

#### **1. New Columns in encounters table:**
```
recording_session_id    | text     | YES | NULL
recording_started_at    | timestamptz | YES | NULL  
recording_ended_at      | timestamptz | YES | NULL
recording_duration_seconds | integer | YES | NULL
audio_file_path        | text     | YES | NULL
audio_file_url         | text     | YES | NULL
```

#### **2. Updated Status Constraint:**
```
encounters_status_check | CHECK (status IN ('created', 'recording', 'uploaded', 'transcribed', 'parsed', 'analyzed', 'failed'))
```

#### **3. New Indexes:**
- `idx_encounters_recording_session_id`
- `idx_encounters_recording_started_at`  
- `idx_encounters_status_doctor_id`

## ⚠️ **Important Notes**

### **Safety:**
- ✅ **Non-destructive**: These changes only ADD new columns
- ✅ **Backward compatible**: Existing data remains unchanged
- ✅ **Rollback possible**: You can drop the new columns if needed

### **Performance:**
- ✅ **Indexed queries**: New indexes improve recording status queries
- ✅ **Efficient storage**: Only stores necessary recording metadata
- ✅ **Scalable**: Handles multiple concurrent recordings

## 🚨 **Troubleshooting**

### **If you get errors:**

#### **1. "Column already exists"**
- This is normal if columns were already added
- The `IF NOT EXISTS` clause prevents errors

#### **2. "Constraint already exists"**
- The script handles this automatically
- It drops and recreates the constraint safely

#### **3. "Permission denied"**
- Make sure you're using the correct Supabase project
- Check that you have admin access to the database

## ✅ **Verification Commands**

After applying the changes, run these to verify:

```sql
-- Check new columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'encounters' 
  AND column_name LIKE 'recording%';

-- Check status constraint
SELECT pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'encounters'::regclass 
  AND contype = 'c';

-- Check indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'encounters' 
  AND indexname LIKE 'idx_encounters%';
```

## 🎉 **Success Indicators**

You'll know the update was successful when:

1. ✅ **No errors** in the SQL execution
2. ✅ **New columns** appear in the table structure
3. ✅ **Status constraint** includes 'recording' status
4. ✅ **Indexes** are created successfully
5. ✅ **Verification queries** return expected results

## 🔄 **Next Steps**

After applying the database updates:

1. **Test the API endpoints** to ensure they work with the new schema
2. **Update your mobile app** to use the new recording endpoints
3. **Monitor the logs** for any issues with the new functionality

## 📞 **Need Help?**

If you encounter any issues:

1. **Check the Supabase logs** for detailed error messages
2. **Verify your project settings** and database permissions
3. **Test with a small subset** of data first
4. **Contact support** if you need additional assistance

Your database will be ready for the enhanced recording functionality! 🎙️
