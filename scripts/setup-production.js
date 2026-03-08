#!/usr/bin/env node

/**
 * Production Setup Helper
 * Helps configure production environment files
 * 
 * Usage: node scripts/setup-production.js
 */

import fs from 'fs';
import readline from 'readline';
import crypto from 'crypto';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

console.log('🚀 AI Interview Pro - Production Setup\n');
console.log('This script will help you configure production environment variables.\n');

(async function() {
  try {
    // Generate JWT Secret
    console.log('1️⃣  Generating secure JWT secret...');
    const jwtSecret = crypto.randomBytes(64).toString('hex');
    console.log('   ✅ Generated 128-character secret\n');

    // Get Gemini API Key
    console.log('2️⃣  Gemini API Configuration');
    const geminiKey = await question('   Enter your Gemini API key (from https://ai.google.dev/): ');
    
    if (!geminiKey || geminiKey.trim() === '') {
      console.log('\n   ⚠️  Warning: Empty API key. You\'ll need to add it manually.\n');
    }

    // Get Frontend URL
    console.log('\n3️⃣  Frontend URL Configuration');
    const frontendUrl = await question('   Enter your production frontend URL (e.g., https://yourdomain.com): ');
    
    if (!frontendUrl || frontendUrl.trim() === '') {
      console.log('   ⚠️  Warning: Empty frontend URL. Using placeholder.\n');
    }

    // Get Backend URL
    console.log('\n4️⃣  Backend URL Configuration');
    const backendUrl = await question('   Enter your production backend URL (e.g., https://api.yourdomain.com): ');
    
    if (!backendUrl || backendUrl.trim() === '') {
      console.log('   ⚠️  Warning: Empty backend URL. Using placeholder.\n');
    }

    // Create backend .env
    console.log('\n5️⃣  Creating backend .env file...');
    const backendEnv = `# Production Environment Variables
# Generated on: ${new Date().toISOString()}

# Google Gemini API Key
GEMINI_API_KEY=${geminiKey || 'YOUR_GEMINI_API_KEY_HERE'}

# Server Configuration
PORT=3001
NODE_ENV=production

# JWT Secret (Generated - Keep Secure!)
JWT_SECRET=${jwtSecret}

# CORS Configuration
FRONTEND_URL=${frontendUrl || 'https://yourdomain.com'}

# Optional: Supabase Configuration
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
`;

    fs.writeFileSync('server/.env', backendEnv);
    console.log('   ✅ Created server/.env\n');

    // Create frontend .env
    console.log('6️⃣  Creating frontend .env file...');
    const wsUrl = backendUrl ? backendUrl.replace('https://', 'wss://').replace('http://', 'ws://') : 'wss://api.yourdomain.com';
    
    const frontendEnv = `# Frontend Production Environment Variables
# Generated on: ${new Date().toISOString()}

# Backend API URL
VITE_API_URL=${backendUrl || 'https://api.yourdomain.com'}/api

# WebSocket URL
VITE_WS_URL=${wsUrl}
`;

    fs.writeFileSync('.env', frontendEnv);
    console.log('   ✅ Created .env\n');

    // Summary
    console.log('═'.repeat(70));
    console.log('✨ Production Environment Configured!');
    console.log('═'.repeat(70));
    console.log('\n📝 Summary:\n');
    console.log('   Backend (.env):');
    console.log(`   - GEMINI_API_KEY: ${geminiKey ? '✅ Set' : '⚠️  Empty (add manually)'}`);
    console.log(`   - JWT_SECRET: ✅ Generated (128 chars)`);
    console.log(`   - FRONTEND_URL: ${frontendUrl ? '✅ Set' : '⚠️  Placeholder'}`);
    console.log('   - NODE_ENV: ✅ production');
    console.log('   - PORT: ✅ 3001\n');
    
    console.log('   Frontend (.env):');
    console.log(`   - VITE_API_URL: ${backendUrl ? '✅ Set' : '⚠️  Placeholder'}`);
    console.log(`   - VITE_WS_URL: ${backendUrl ? '✅ Set' : '⚠️  Placeholder'}\n`);

    // Next steps
    console.log('📋 Next Steps:\n');
    console.log('   1. Review server/.env and .env files');
    console.log('   2. Add any missing values manually');
    console.log('   3. Run: npm run check-deployment');
    console.log('   4. Follow: QUICK_START_PRODUCTION.md');
    console.log('   5. Deploy! 🚀\n');

    // Security reminder
    console.log('🔒 Security Reminders:\n');
    console.log('   - NEVER commit .env files to version control');
    console.log('   - Change default admin password (admin123)');
    console.log('   - Enable HTTPS before going live');
    console.log('   - Restrict CORS to your domain\n');

    rl.close();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
})();
