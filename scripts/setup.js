#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 DoctorBrain Setup Script');
console.log('============================\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  console.log('✅ .env.local already exists');
} else {
  console.log('📝 Creating .env.local template...');
  const envTemplate = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Google Cloud Configuration
GCP_SERVICE_ACCOUNT_JSON_BASE64=your_gcp_service_account_json_base64_here

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
`;
  
  fs.writeFileSync(envPath, envTemplate);
  console.log('✅ Created .env.local template');
  console.log('⚠️  Please update the values in .env.local with your actual credentials');
}

// Check if database-setup.sql exists
const sqlPath = path.join(process.cwd(), 'database-setup.sql');
if (fs.existsSync(sqlPath)) {
  console.log('✅ database-setup.sql exists');
} else {
  console.log('❌ database-setup.sql not found');
  console.log('   Please ensure the database setup file is present');
}

console.log('\n📋 Next Steps:');
console.log('1. Update .env.local with your Supabase credentials');
console.log('2. Run the SQL commands in database-setup.sql in your Supabase SQL editor');
console.log('3. Create storage buckets "audio" and "reports" in your Supabase dashboard');
console.log('4. Set up Google Cloud service account and add credentials to .env.local');
console.log('5. Run "npm run dev" to start the development server');

console.log('\n🔗 Useful Links:');
console.log('- Supabase Dashboard: https://supabase.com/dashboard');
console.log('- Google Cloud Console: https://console.cloud.google.com');
console.log('- Vercel Dashboard: https://vercel.com/dashboard');

console.log('\n✨ Setup complete! Happy coding!');

