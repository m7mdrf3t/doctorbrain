#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧪 DoctorBrain Test Setup');
console.log('=========================\n');

// Check environment file
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  console.log('✅ .env.local exists');
  
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasSupabaseUrl = envContent.includes('NEXT_PUBLIC_SUPABASE_URL');
  const hasAnonKey = envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  
  if (hasSupabaseUrl && hasAnonKey) {
    console.log('✅ Supabase configuration found');
  } else {
    console.log('⚠️  Missing Supabase configuration');
  }
} else {
  console.log('❌ .env.local not found');
  console.log('   Create it with the configuration from TESTING.md');
}

// Check database setup file
const sqlPath = path.join(process.cwd(), 'database-setup.sql');
if (fs.existsSync(sqlPath)) {
  console.log('✅ database-setup.sql exists');
} else {
  console.log('❌ database-setup.sql not found');
}

// Check package.json
const packagePath = path.join(process.cwd(), 'package.json');
if (fs.existsSync(packagePath)) {
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const hasDependencies = packageJson.dependencies && Object.keys(packageJson.dependencies).length > 0;
  
  if (hasDependencies) {
    console.log('✅ package.json with dependencies exists');
  } else {
    console.log('❌ No dependencies found in package.json');
  }
} else {
  console.log('❌ package.json not found');
}

// Check if node_modules exists
const nodeModulesPath = path.join(process.cwd(), 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('✅ node_modules exists (dependencies installed)');
} else {
  console.log('❌ node_modules not found');
  console.log('   Run: npm install');
}

// Check key directories
const srcPath = path.join(process.cwd(), 'src');
if (fs.existsSync(srcPath)) {
  console.log('✅ src directory exists');
  
  // Check key files
  const keyFiles = [
    'src/app/layout.tsx',
    'src/app/page.tsx',
    'src/lib/supabase.ts',
    'src/contexts/auth-context.tsx'
  ];
  
  keyFiles.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file} exists`);
    } else {
      console.log(`❌ ${file} missing`);
    }
  });
} else {
  console.log('❌ src directory not found');
}

console.log('\n📋 Quick Test Commands:');
console.log('1. Start development server: npm run dev');
console.log('2. Open browser to: http://localhost:3000');
console.log('3. Check browser console for errors');
console.log('4. Try signing up with test credentials');

console.log('\n🔗 Important URLs:');
console.log('- Local App: http://localhost:3000');
console.log('- Supabase Dashboard: https://supabase.com/dashboard');
console.log('- Testing Guide: TESTING.md');

console.log('\n⚠️  IMPORTANT: Before testing, you MUST:');
console.log('1. Apply database schema in Supabase SQL Editor');
console.log('2. Create storage buckets (audio, reports)');
console.log('3. Update .env.local with your service role key');

console.log('\n🎯 Ready to test! Follow TESTING.md for detailed instructions.');

