#!/usr/bin/env node

/**
 * Pre-deployment verification script
 * Checks that all required configurations are in place
 * 
 * Usage: node scripts/pre-deploy-check.js
 */

import fs from 'fs';
import path from 'path';

console.log('🔍 Running pre-deployment checks...\n');

let hasErrors = false;
let hasWarnings = false;

// Check 1: Environment files exist
console.log('1️⃣  Checking environment files...');
const requiredEnvFiles = [
  'server/.env',
  'server/.env.production'
];

requiredEnvFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log(`   ❌ Missing: ${file}`);
    hasErrors = true;
  } else {
    console.log(`   ✅ Found: ${file}`);
  }
});

// Check 2: Environment variables
console.log('\n2️⃣  Checking environment variables...');
const serverEnvPath = 'server/.env.production';
if (fs.existsSync(serverEnvPath)) {
  const envContent = fs.readFileSync(serverEnvPath, 'utf-8');
  
  const requiredVars = ['GEMINI_API_KEY', 'JWT_SECRET', 'NODE_ENV', 'FRONTEND_URL'];
  requiredVars.forEach(varName => {
    const regex = new RegExp(`${varName}=(.+)`);
    const match = envContent.match(regex);
    
    if (!match || !match[1] || match[1].trim() === '') {
      console.log(`   ❌ Missing or empty: ${varName}`);
      hasErrors = true;
    } else if (match[1].includes('your_') || match[1].includes('here')) {
      console.log(`   ⚠️  Placeholder value detected: ${varName}`);
      hasWarnings = true;
    } else if (varName === 'JWT_SECRET' && match[1].length < 32) {
      console.log(`   ❌ JWT_SECRET too short (${match[1].length} chars, need 32+)`);
      hasErrors = true;
    } else {
      console.log(`   ✅ ${varName} configured`);
    }
  });
  
  // Check for default secrets
  if (envContent.includes('dev-secret-key') || envContent.includes('admin123')) {
    console.log('   ⚠️  Development secrets detected in production config');
    hasWarnings = true;
  }
}

// Check 3: Build directories
console.log('\n3️⃣  Checking build configuration...');
if (!fs.existsSync('server/tsconfig.json')) {
  console.log('   ❌ Missing: server/tsconfig.json');
  hasErrors = true;
} else {
  console.log('   ✅ Backend TypeScript configured');
}

if (!fs.existsSync('vite.config.ts')) {
  console.log('   ❌ Missing: vite.config.ts');
  hasErrors = true;
} else {
  console.log('   ✅ Frontend Vite configured');
}

// Check 4: Dependencies
console.log('\n4️⃣  Checking dependencies...');
const backendPackageJson = JSON.parse(fs.readFileSync('server/package.json', 'utf-8'));
const frontendPackageJson = JSON.parse(fs.readFileSync('package.json', 'utf-8'));

const requiredBackendDeps = ['express', 'bcryptjs', 'jsonwebtoken', 'better-sqlite3', '@google/genai'];
requiredBackendDeps.forEach(dep => {
  if (!backendPackageJson.dependencies[dep]) {
    console.log(`   ❌ Missing backend dependency: ${dep}`);
    hasErrors = true;
  } else {
    console.log(`   ✅ ${dep}`);
  }
});

// Check 5: .gitignore
console.log('\n5️⃣  Checking .gitignore...');
const gitignorePath = '.gitignore';
if (fs.existsSync(gitignorePath)) {
  const gitignoreContent = fs.readFileSync(gitignorePath, 'utf-8');
  const requiredIgnores = ['.env', 'node_modules', 'dist'];
  
  requiredIgnores.forEach(item => {
    if (gitignoreContent.includes(item)) {
      console.log(`   ✅ ${item} ignored`);
    } else {
      console.log(`   ⚠️  ${item} not in .gitignore`);
      hasWarnings = true;
    }
  });
}

// Check 6: Production scripts
console.log('\n6️⃣  Checking production scripts...');
if (backendPackageJson.scripts.build && backendPackageJson.scripts.start) {
  console.log('   ✅ Backend build scripts configured');
} else {
  console.log('   ❌ Missing backend build scripts');
  hasErrors = true;
}

if (frontendPackageJson.scripts.build) {
  console.log('   ✅ Frontend build script configured');
} else {
  console.log('   ❌ Missing frontend build script');
  hasErrors = true;
}

// Summary
console.log('\n' + '═'.repeat(60));
console.log('Summary:');
console.log('═'.repeat(60));

if (hasErrors) {
  console.log('❌ DEPLOYMENT BLOCKED - Critical errors found!');
  console.log('   Fix errors above before deploying.');
  process.exit(1);
} else if (hasWarnings) {
  console.log('⚠️  WARNINGS DETECTED - Review before deploying');
  console.log('   Application can deploy but should address warnings.');
  process.exit(0);
} else {
  console.log('✅ ALL CHECKS PASSED - Ready for deployment!');
  console.log('   Follow DEPLOYMENT_GUIDE.md for next steps.');
  process.exit(0);
}
