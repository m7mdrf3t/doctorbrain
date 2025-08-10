# 🧪 DoctorBrain Testing Guide

## Quick Start Testing

### 1. **Environment Setup**

First, create your `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://hybaljmvhrvajooejixz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5YmFsam12aHJ2YWpvb2VqaXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3NzgwMjksImV4cCI6MjA3MDM1NDAyOX0.MJSf4BMA8nhkbemzZ-lQYkub6K2DJYTUO2wcqZGF2Lk

# Supabase Service Role Key (get this from your Supabase dashboard)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Google Cloud Configuration (optional for testing)
GCP_SERVICE_ACCOUNT_JSON_BASE64=your_gcp_service_account_json_base64_here

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. **Database Setup**

**IMPORTANT**: You need to set up the database first!

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Open your project
3. Go to **SQL Editor**
4. Copy the entire contents of `database-setup.sql`
5. Paste and run the SQL commands
6. Verify tables are created in **Table Editor**

### 3. **Storage Buckets Setup**

1. In Supabase Dashboard, go to **Storage**
2. Create two buckets:
   - **Name**: `audio` (Private)
   - **Name**: `reports` (Private)

### 4. **Start the Application**

```bash
npm run dev
```

Visit `http://localhost:3000`

## 🧪 Testing Scenarios

### **Test 1: Authentication Flow**

#### 1.1 Sign Up Test
1. Go to `http://localhost:3000`
2. You should be redirected to `/signin`
3. Click "Sign up" link
4. Fill out the form:
   - Email: `test@example.com`
   - Password: `password123`
   - Full Name: `Dr. Test User`
   - Phone: `123-456-7890`
5. Click "Create Account"
6. **Expected**: Success message, redirect to sign in

#### 1.2 Sign In Test
1. Use the credentials from sign up
2. Click "Sign In"
3. **Expected**: Redirect to doctor dashboard

### **Test 2: Doctor Dashboard**

#### 2.1 Dashboard Loading
1. After sign in, you should see the doctor dashboard
2. **Expected**: Welcome message, stats cards, empty patient/encounter lists

#### 2.2 Navigation
1. Check that "Add Patient" and "New Encounter" buttons are visible
2. **Expected**: Buttons should be clickable (though pages not built yet)

### **Test 3: API Endpoints**

#### 3.1 Test Authentication API
```bash
# Test sign up
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test2@example.com",
    "password": "password123",
    "fullName": "Dr. Test User 2"
  }'
```

#### 3.2 Test Patients API
```bash
# Get patients (requires auth token)
curl -X GET http://localhost:3000/api/patients \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Test 4: Database Integration**

#### 4.1 Check User Creation
1. After sign up, go to Supabase Dashboard
2. Check **Table Editor** > **profiles**
3. **Expected**: New user record with role 'doctor'

#### 4.2 Check RLS Policies
1. Try to access data with different users
2. **Expected**: Users can only see their own data

### **Test 5: Edge Functions**

#### 5.1 Test Queue Transcribe
```bash
curl -X POST https://hybaljmvhrvajooejixz.supabase.co/functions/v1/queue-transcribe \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"recording_id": "test-id"}'
```

## 🔧 **Manual Testing Checklist**

### **Authentication**
- [ ] Sign up with valid email/password
- [ ] Sign up with invalid email (should show error)
- [ ] Sign up with weak password (should show error)
- [ ] Sign in with correct credentials
- [ ] Sign in with wrong password (should show error)
- [ ] Sign out functionality

### **Navigation**
- [ ] Redirect to sign in when not authenticated
- [ ] Redirect to appropriate dashboard after login
- [ ] Role-based access (doctor vs admin vs manager)

### **Database**
- [ ] User profile created on signup
- [ ] RLS policies working correctly
- [ ] Audit logs being created
- [ ] Data persistence across sessions

### **UI Components**
- [ ] Forms validation working
- [ ] Error messages displaying correctly
- [ ] Loading states working
- [ ] Responsive design on mobile

## 🐛 **Common Issues & Solutions**

### **Issue 1: "Database connection failed"**
**Solution**: 
- Check your Supabase URL and keys
- Ensure database schema is applied
- Verify RLS policies are set up

### **Issue 2: "Authentication failed"**
**Solution**:
- Check Supabase Auth settings
- Verify email confirmation is disabled for testing
- Check browser console for errors

### **Issue 3: "Storage upload failed"**
**Solution**:
- Create storage buckets in Supabase
- Check bucket permissions
- Verify storage policies

### **Issue 4: "Edge Functions not working"**
**Solution**:
- Check function deployment status
- Verify function URLs
- Check function logs in Supabase dashboard

## 📊 **Testing Tools**

### **Browser Developer Tools**
1. **Console**: Check for JavaScript errors
2. **Network**: Monitor API calls
3. **Application**: Check localStorage for auth tokens

### **Supabase Dashboard**
1. **Logs**: Check for errors
2. **Table Editor**: Verify data
3. **Auth**: Check user management
4. **Storage**: Verify file uploads

### **Postman/Insomnia**
Test API endpoints directly:
- Authentication endpoints
- CRUD operations
- File uploads

## 🚀 **Production Testing**

### **Before Deploying**
- [ ] All tests pass locally
- [ ] Environment variables set correctly
- [ ] Database schema applied
- [ ] Storage buckets created
- [ ] Edge Functions deployed

### **After Deploying**
- [ ] Test on production URL
- [ ] Verify SSL certificates
- [ ] Check performance
- [ ] Test with real users

## 📝 **Test Data**

### **Sample Patients**
```json
{
  "fullName": "John Doe",
  "dateOfBirth": "1985-03-15",
  "gender": "Male",
  "phone": "555-0123",
  "email": "john.doe@email.com",
  "address": "123 Main St, City, State",
  "medicalHistory": "Hypertension, Diabetes Type 2"
}
```

### **Sample Encounter**
```json
{
  "patientId": "patient-uuid",
  "status": "uploaded"
}
```

## 🎯 **Success Criteria**

### **Minimum Viable Test**
- [ ] User can sign up and sign in
- [ ] Dashboard loads without errors
- [ ] Database records are created
- [ ] No console errors
- [ ] Responsive design works

### **Full Feature Test**
- [ ] All CRUD operations work
- [ ] File uploads succeed
- [ ] AI pipeline processes data
- [ ] Real-time updates work
- [ ] All user roles function correctly

---

## 🆘 **Need Help?**

1. **Check the console** for JavaScript errors
2. **Check Supabase logs** for backend errors
3. **Verify environment variables** are set correctly
4. **Ensure database schema** is applied
5. **Check network tab** for failed API calls

## 📞 **Support**

- Supabase Documentation: https://supabase.com/docs
- Next.js Documentation: https://nextjs.org/docs
- Google Cloud Documentation: https://cloud.google.com/docs

---

**Happy Testing! 🧪✨**

