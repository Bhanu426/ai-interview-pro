#!/usr/bin/env node

/**
 * Generate a secure JWT secret for production use
 * 
 * Usage: node scripts/generate-jwt-secret.js
 */

import crypto from 'crypto';

console.log('🔐 Generating secure JWT secret...\n');

const secret = crypto.randomBytes(64).toString('hex');

console.log('Generated JWT_SECRET:');
console.log('─────────────────────────────────────────────────────────────');
console.log(secret);
console.log('─────────────────────────────────────────────────────────────\n');

console.log('📋 Add this to your server/.env.production file:');
console.log(`JWT_SECRET=${secret}\n`);

console.log('⚠️  Keep this secret secure and never commit it to version control!');
console.log('✅ Secret is 128 characters long (64 bytes)');
