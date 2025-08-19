#!/usr/bin/env node

/**
 * Dependency security and health check script
 * Run with: node scripts/check-dependencies.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Checking project dependencies and security...\n');

// Check if package.json exists
if (!fs.existsSync('package.json')) {
  console.error('❌ package.json not found');
  process.exit(1);
}

const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));

// Check for security vulnerabilities
console.log('🔒 Running security audit...');
try {
  execSync('npm audit --audit-level=moderate', { stdio: 'inherit' });
  console.log('✅ Security audit passed\n');
} catch (error) {
  console.log('⚠️  Security vulnerabilities found. Run `npm audit fix` to resolve\n');
}

// Check for outdated packages
console.log('📦 Checking for outdated packages...');
try {
  execSync('npm outdated', { stdio: 'inherit' });
} catch (error) {
  console.log('ℹ️  Some packages may be outdated. Run `npm update` to update\n');
}

// Verify essential environment variables
console.log('🌍 Checking environment configuration...');
const requiredEnvVars = [
  'DATABASE_URL',
  'NODE_ENV'
];

const optionalEnvVars = [
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'TOGETHER_API_KEY_PAID',
  'GROQ_API_KEY'
];

let envIssues = 0;

// Check if .env.example exists
if (!fs.existsSync('.env.example')) {
  console.log('⚠️  .env.example file missing');
  envIssues++;
}

// Check for .env file
if (!fs.existsSync('.env')) {
  console.log('⚠️  .env file not found - copy .env.example to .env and configure');
  envIssues++;
} else {
  // Load .env file
  const envContent = fs.readFileSync('.env', 'utf8');
  const envVars = {};
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value && !key.startsWith('#')) {
      envVars[key.trim()] = value.trim();
    }
  });

  // Check required variables
  requiredEnvVars.forEach(varName => {
    if (!envVars[varName]) {
      console.log(`⚠️  Missing required environment variable: ${varName}`);
      envIssues++;
    }
  });

  // Check at least one AI provider
  const aiProviders = optionalEnvVars.filter(varName => envVars[varName]);
  if (aiProviders.length === 0) {
    console.log('⚠️  No AI provider API keys configured. Add at least one of: OPENAI_API_KEY, ANTHROPIC_API_KEY, TOGETHER_API_KEY_PAID, GROQ_API_KEY');
    envIssues++;
  } else {
    console.log(`✅ AI providers configured: ${aiProviders.join(', ')}`);
  }
}

if (envIssues === 0) {
  console.log('✅ Environment configuration looks good\n');
} else {
  console.log(`⚠️  Found ${envIssues} environment configuration issue(s)\n`);
}

// Check build configuration
console.log('🏗️  Checking build configuration...');
const requiredFiles = [
  'tsconfig.json',
  'vite.config.ts',
  'tailwind.config.ts'
];

let buildIssues = 0;
requiredFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log(`❌ Missing required file: ${file}`);
    buildIssues++;
  }
});

if (buildIssues === 0) {
  console.log('✅ Build configuration complete\n');
}

// Final summary
console.log('📋 Summary:');
console.log(`- Dependencies: ${envIssues > 0 ? '⚠️  Issues found' : '✅ Good'}`);
console.log(`- Environment: ${envIssues > 0 ? '⚠️  Configuration needed' : '✅ Configured'}`);
console.log(`- Build setup: ${buildIssues > 0 ? '❌ Issues found' : '✅ Ready'}`);

if (envIssues === 0 && buildIssues === 0) {
  console.log('\n🎉 Project is ready for development!');
  console.log('Run `npm run dev` to start the development server');
} else {
  console.log('\n🔧 Please resolve the issues above before starting development');
  process.exit(1);
}