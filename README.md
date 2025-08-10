# DoctorBrain - Medical AI Assistant

A production-ready medical application built with Next.js, TypeScript, Tailwind CSS, and Supabase, featuring AI-powered transcription and medical analysis.

## Features

- **Role-based Access Control**: Admin, Doctor, and Manager roles with different permissions
- **Patient Management**: Add and manage patient records
- **Audio Recording**: Record and upload patient encounters
- **AI Pipeline**: 
  - Speech-to-Text transcription (Google Cloud)
  - Structured note parsing (Gemini AI)
  - Medical analysis and recommendations (Gemini AI)
- **Real-time Notifications**: Track processing status with live updates
- **Secure Storage**: Private audio and report storage
- **Audit Logging**: Complete audit trail for compliance
- **Responsive UI**: Modern, accessible interface

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)
- **AI Services**: Google Cloud Speech-to-Text, Gemini AI (Vertex AI)
- **UI Components**: Radix UI, Lucide React icons
- **Forms**: React Hook Form with Zod validation
- **Deployment**: Vercel (frontend), Supabase (backend)

## Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Google Cloud account with Speech-to-Text and Vertex AI enabled
- Vercel account (for deployment)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd doctorbrain
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Google Cloud Configuration
GCP_SERVICE_ACCOUNT_JSON_BASE64=your_gcp_service_account_json_base64

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Database Setup

1. **Apply Database Schema**: Run the SQL commands in `database-setup.sql` in your Supabase SQL editor
2. **Create Storage Buckets**: In your Supabase dashboard, create two private storage buckets:
   - `audio` - for patient encounter recordings
   - `reports` - for generated reports

### 4. Google Cloud Setup

1. **Enable APIs**:
   - Speech-to-Text API
   - Vertex AI API

2. **Create Service Account**:
   - Go to IAM & Admin > Service Accounts
   - Create a new service account with the following roles:
     - Speech-to-Text User
     - Vertex AI User
   - Download the JSON key file

3. **Encode Service Account**:
   ```bash
   base64 -i your-service-account.json | tr -d '\n'
   ```
   Copy the output to your `GCP_SERVICE_ACCOUNT_JSON_BASE64` environment variable.

### 5. Supabase Edge Functions

The Edge Functions are already deployed and include:
- `queue-transcribe`: Entry point for transcription pipeline
- `worker-transcribe`: Handles audio transcription
- `worker-parse`: Parses transcripts into structured notes
- `worker-analyze`: Performs medical analysis

### 6. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to access the application.

## User Roles and Permissions

### Doctor
- Create and manage patients
- Record and upload audio encounters
- View their own encounters and analysis
- Receive real-time notifications

### Manager
- View all encounters across all doctors
- Read-only access to patient data
- Monitor processing status
- Generate reports

### Admin
- Manage user roles and permissions
- View audit logs
- Full access to all data
- System configuration

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login

### Patients
- `GET /api/patients` - List patients (role-based)
- `POST /api/patients` - Create new patient (doctors only)

### Encounters
- `POST /api/encounters` - Create new encounter
- `GET /api/encounters/[id]` - Get encounter details
- `POST /api/encounters/[id]/upload-url` - Get signed upload URL
- `POST /api/encounters/[id]/process` - Start processing pipeline

## Security Features

- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure user sessions
- **Role-based Authorization**: API-level permission checks
- **Audit Logging**: Complete activity tracking
- **Private Storage**: Encrypted file storage
- **Input Validation**: Zod schema validation

## Deployment

### Frontend (Vercel)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Backend (Supabase)

- Database schema and Edge Functions are already deployed
- Storage buckets need to be created manually in Supabase dashboard

## Development

### Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── api/               # API routes
│   ├── doctor/            # Doctor dashboard
│   ├── manager/           # Manager dashboard
│   └── admin/             # Admin dashboard
├── components/            # Reusable UI components
│   └── ui/               # Base UI components
├── contexts/             # React contexts
├── lib/                  # Utilities and configurations
└── types/                # TypeScript type definitions
```

### Adding New Features

1. **Database**: Add tables and RLS policies to `database-setup.sql`
2. **API**: Create new API routes in `src/app/api/`
3. **UI**: Add components in `src/components/`
4. **Pages**: Create new pages in `src/app/`

## Compliance and Disclaimers

- **Medical Disclaimer**: This application is for assistive purposes only and does not provide medical advice
- **HIPAA Compliance**: Implement appropriate safeguards for PHI
- **Data Retention**: Configure appropriate data retention policies
- **Audit Trail**: All actions are logged for compliance

## Support

For issues and questions:
1. Check the Supabase documentation
2. Review Google Cloud Speech-to-Text and Vertex AI documentation
3. Open an issue in the repository

## License

This project is licensed under the MIT License.
