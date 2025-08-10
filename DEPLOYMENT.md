# DoctorBrain Deployment Guide

## 🚀 Quick Start

This guide will help you deploy DoctorBrain to production.

## Prerequisites

- [ ] Supabase account and project
- [ ] Google Cloud account with billing enabled
- [ ] Vercel account (for frontend deployment)
- [ ] Domain name (optional)

## Step 1: Supabase Setup

### 1.1 Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - Name: `doctorbrain`
   - Database Password: Generate a strong password
   - Region: Choose closest to your users
5. Click "Create new project"

### 1.2 Apply Database Schema

1. In your Supabase project, go to SQL Editor
2. Copy the contents of `database-setup.sql`
3. Paste and run the SQL commands
4. Verify all tables are created in the Table Editor

### 1.3 Create Storage Buckets

1. Go to Storage in your Supabase dashboard
2. Create two new buckets:
   - **Name**: `audio`
   - **Public**: No (private)
   - **File size limit**: 100MB
   - **Allowed MIME types**: `audio/*`

   - **Name**: `reports`
   - **Public**: No (private)
   - **File size limit**: 10MB
   - **Allowed MIME types**: `application/pdf,application/json`

### 1.4 Get API Keys

1. Go to Settings > API
2. Copy the following:
   - Project URL
   - Anon public key
   - Service role key (keep this secret!)

## Step 2: Google Cloud Setup

### 2.1 Enable APIs

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select or create a project
3. Enable these APIs:
   - Speech-to-Text API
   - Vertex AI API

### 2.2 Create Service Account

1. Go to IAM & Admin > Service Accounts
2. Click "Create Service Account"
3. Name: `doctorbrain-ai`
4. Description: `Service account for DoctorBrain AI services`
5. Click "Create and Continue"

### 2.3 Assign Roles

Add these roles to the service account:
- Speech-to-Text User
- Vertex AI User
- Storage Object Viewer (if using Cloud Storage)

### 2.4 Download and Encode Key

1. Click on the service account
2. Go to Keys tab
3. Click "Add Key" > "Create new key"
4. Choose JSON format
5. Download the file
6. Encode it for environment variable:

```bash
base64 -i your-service-account.json | tr -d '\n'
```

## Step 3: Environment Configuration

### 3.1 Local Development

Update your `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Google Cloud Configuration
GCP_SERVICE_ACCOUNT_JSON_BASE64=your_base64_encoded_service_account_json

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3.2 Production Environment

For Vercel deployment, add these environment variables in your Vercel dashboard.

## Step 4: Deploy to Vercel

### 4.1 Connect Repository

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your GitHub repository
4. Configure project settings:
   - Framework Preset: Next.js
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`

### 4.2 Set Environment Variables

In Vercel project settings, add all environment variables from Step 3.2.

### 4.3 Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Your app will be available at `https://your-project.vercel.app`

## Step 5: Configure Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Click "Settings" > "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

## Step 6: Test the Application

### 6.1 Create Admin User

1. Sign up with your email
2. In Supabase SQL Editor, run:

```sql
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

### 6.2 Test Features

1. **Authentication**: Sign up/sign in
2. **Patient Management**: Add a test patient
3. **Audio Recording**: Test the recording feature
4. **AI Pipeline**: Verify processing works

## Step 7: Production Considerations

### 7.1 Security

- [ ] Enable Supabase Auth email confirmations
- [ ] Set up proper CORS policies
- [ ] Configure rate limiting
- [ ] Enable audit logging

### 7.2 Monitoring

- [ ] Set up Supabase monitoring
- [ ] Configure Vercel analytics
- [ ] Set up error tracking (Sentry)

### 7.3 Compliance

- [ ] Review HIPAA compliance requirements
- [ ] Implement data retention policies
- [ ] Set up backup procedures
- [ ] Document security measures

## Troubleshooting

### Common Issues

1. **CORS Errors**: Check Supabase CORS settings
2. **Authentication Issues**: Verify API keys
3. **Storage Upload Fails**: Check bucket permissions
4. **AI Processing Fails**: Verify Google Cloud credentials

### Support

- Check Supabase logs in dashboard
- Review Vercel deployment logs
- Check Google Cloud error logs

## Maintenance

### Regular Tasks

- Monitor Supabase usage and costs
- Review Google Cloud billing
- Update dependencies regularly
- Backup database periodically
- Review audit logs

### Updates

1. Pull latest changes from repository
2. Update environment variables if needed
3. Test locally first
4. Deploy to staging environment
5. Deploy to production

## Cost Optimization

### Supabase

- Monitor database usage
- Optimize queries
- Use appropriate storage tiers

### Google Cloud

- Monitor API usage
- Set up billing alerts
- Use appropriate regions

### Vercel

- Monitor bandwidth usage
- Optimize bundle size
- Use appropriate plan

## Security Checklist

- [ ] All API keys are secure
- [ ] RLS policies are properly configured
- [ ] Storage buckets are private
- [ ] HTTPS is enabled
- [ ] Environment variables are encrypted
- [ ] Audit logging is enabled
- [ ] Regular security updates

## Performance Optimization

- [ ] Enable Supabase caching
- [ ] Optimize database queries
- [ ] Use CDN for static assets
- [ ] Implement proper indexing
- [ ] Monitor response times

---

🎉 **Congratulations!** Your DoctorBrain application is now deployed and ready for production use.

For additional support, refer to the main README.md file or open an issue in the repository.

