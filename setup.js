#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up GigCampus...\n');

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 16) {
  console.error('❌ Node.js version 16 or higher is required');
  console.error(`   Current version: ${nodeVersion}`);
  process.exit(1);
}

console.log(`✅ Node.js version: ${nodeVersion}`);

// Function to run commands with error handling
function runCommand(command, description) {
  try {
    console.log(`📦 ${description}...`);
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${description} completed\n`);
  } catch (error) {
    console.error(`❌ ${description} failed`);
    console.error(error.message);
    process.exit(1);
  }
}

// Check if directories exist
const requiredDirs = ['server', 'client'];
for (const dir of requiredDirs) {
  if (!fs.existsSync(path.join(__dirname, dir))) {
    console.error(`❌ Directory '${dir}' not found`);
    process.exit(1);
  }
}

console.log('✅ Project structure verified\n');

// Install dependencies
runCommand('npm install', 'Installing root dependencies');
runCommand('cd server && npm install', 'Installing server dependencies');
runCommand('cd client && npm install', 'Installing client dependencies');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'server', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Created uploads directory\n');
}

// Check environment file
const envFile = path.join(__dirname, 'server', '.env');
if (fs.existsSync(envFile)) {
  console.log('✅ Environment file found\n');
} else {
  console.log('⚠️  Environment file not found, using defaults\n');
}

console.log('🎉 Setup completed successfully!\n');
console.log('Next steps:');
console.log('1. Run: npm run dev');
console.log('2. Open: http://localhost:3000');
console.log('3. Login with demo accounts:');
console.log('   - Client: client@demo.com / password123');
console.log('   - Freelancer: freelancer@demo.com / password123\n');
console.log('For more information, see README.md or QUICK_START.md');
