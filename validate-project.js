#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  header: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`)
};

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    log.success(`${description}: ${filePath}`);
    return true;
  } else {
    log.error(`Missing ${description}: ${filePath}`);
    return false;
  }
}

function checkDirectory(dirPath, description) {
  if (fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory()) {
    log.success(`${description}: ${dirPath}`);
    return true;
  } else {
    log.error(`Missing ${description}: ${dirPath}`);
    return false;
  }
}

function validateProjectStructure() {
  log.header('Student-Teacher Appointment System - Project Validation');
  
  let allValid = true;
  
  // Core files
  log.info('Checking core project files...');
  allValid &= checkFile('package.json', 'Package configuration');
  allValid &= checkFile('server.js', 'Main server file');
  allValid &= checkFile('README.md', 'Project documentation');
  allValid &= checkFile('.env.example', 'Environment template');
  allValid &= checkFile('.gitignore', 'Git ignore file');
  
  // Configuration files
  log.info('\nChecking configuration files...');
  allValid &= checkFile('jest.config.json', 'Jest configuration');
  allValid &= checkFile('.env.test', 'Test environment');
  allValid &= checkFile('test-runner.js', 'Custom test runner');
  
  // Source directories
  log.info('\nChecking source directories...');
  allValid &= checkDirectory('src', 'Source directory');
  allValid &= checkDirectory('src/config', 'Configuration directory');
  allValid &= checkDirectory('src/middleware', 'Middleware directory');
  allValid &= checkDirectory('src/models', 'Models directory');
  allValid &= checkDirectory('src/routes', 'Routes directory');
  allValid &= checkDirectory('src/utils', 'Utilities directory');
  
  // Source files
  log.info('\nChecking source files...');
  allValid &= checkFile('src/config/firebase.js', 'Firebase configuration');
  allValid &= checkFile('src/utils/logger.js', 'Logger utility');
  allValid &= checkFile('src/middleware/auth.js', 'Authentication middleware');
  allValid &= checkFile('src/middleware/validation.js', 'Validation middleware');
  
  // Model files
  log.info('\nChecking model files...');
  allValid &= checkFile('src/models/User.js', 'User model');
  allValid &= checkFile('src/models/Teacher.js', 'Teacher model');
  allValid &= checkFile('src/models/Appointment.js', 'Appointment model');
  allValid &= checkFile('src/models/Message.js', 'Message model');
  
  // Route files
  log.info('\nChecking route files...');
  allValid &= checkFile('src/routes/authRoutes.js', 'Authentication routes');
  allValid &= checkFile('src/routes/adminRoutes.js', 'Admin routes');
  allValid &= checkFile('src/routes/teacherRoutes.js', 'Teacher routes');
  
  // Public directory
  log.info('\nChecking public directory...');
  allValid &= checkDirectory('public', 'Public directory');
  allValid &= checkDirectory('public/css', 'CSS directory');
  allValid &= checkDirectory('public/js', 'JavaScript directory');
  allValid &= checkFile('public/index.html', 'Main HTML file');
  allValid &= checkFile('public/login.html', 'Login HTML file');
  allValid &= checkFile('public/css/styles.css', 'Main stylesheet');
  
  // JavaScript files
  log.info('\nChecking JavaScript files...');
  allValid &= checkFile('public/js/config.js', 'Frontend configuration');
  allValid &= checkFile('public/js/auth.js', 'Frontend authentication');
  allValid &= checkFile('public/js/app.js', 'Main application script');
  
  // Test directory
  log.info('\nChecking test directory...');
  allValid &= checkDirectory('tests', 'Test directory');
  allValid &= checkFile('tests/setup.js', 'Test setup file');
  allValid &= checkFile('tests/auth.test.js', 'Authentication tests');
  allValid &= checkFile('tests/admin.test.js', 'Admin tests');
  allValid &= checkFile('tests/teacher.test.js', 'Teacher tests');
  allValid &= checkFile('tests/student.test.js', 'Student tests');
  
  // Documentation
  log.info('\nChecking documentation...');
  allValid &= checkDirectory('docs', 'Documentation directory');
  allValid &= checkFile('docs/TESTING.md', 'Testing documentation');
  
  // Final result
  log.info('\n' + '='.repeat(50));
  if (allValid) {
    log.success('✨ Project structure validation completed successfully!');
    log.info('Your Student-Teacher Appointment System is ready for development and testing.');
    log.info('\nNext steps:');
    log.info('1. Set up Firebase project credentials in .env file');
    log.info('2. Run: npm install');
    log.info('3. Run: npm test');
    log.info('4. Run: npm start');
  } else {
    log.error('❌ Project structure validation failed.');
    log.warning('Please ensure all required files are present before proceeding.');
  }
  log.info('='.repeat(50));
  
  return allValid;
}

// Package.json validation
function validatePackageJson() {
  try {
    const packagePath = 'package.json';
    if (!fs.existsSync(packagePath)) {
      log.error('package.json not found');
      return false;
    }
    
    const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    log.info('\nValidating package.json...');
    log.success(`Name: ${packageData.name}`);
    log.success(`Version: ${packageData.version}`);
    log.success(`Description: ${packageData.description}`);
    
    // Check dependencies
    const requiredDeps = [
      'express', 'firebase', 'firebase-admin', 'jsonwebtoken',
      'bcryptjs', 'express-validator', 'helmet', 'cors',
      'express-rate-limit', 'winston', 'dotenv'
    ];
    
    const missingDeps = requiredDeps.filter(dep => 
      !packageData.dependencies || !packageData.dependencies[dep]
    );
    
    if (missingDeps.length > 0) {
      log.warning('Missing production dependencies:');
      missingDeps.forEach(dep => log.warning(`  - ${dep}`));
    } else {
      log.success('All required production dependencies present');
    }
    
    // Check dev dependencies
    const requiredDevDeps = ['jest', 'supertest', 'nodemon'];
    const missingDevDeps = requiredDevDeps.filter(dep => 
      !packageData.devDependencies || !packageData.devDependencies[dep]
    );
    
    if (missingDevDeps.length > 0) {
      log.warning('Missing development dependencies:');
      missingDevDeps.forEach(dep => log.warning(`  - ${dep}`));
    } else {
      log.success('All required development dependencies present');
    }
    
    return missingDeps.length === 0 && missingDevDeps.length === 0;
    
  } catch (error) {
    log.error(`Error validating package.json: ${error.message}`);
    return false;
  }
}

// Run validation
function main() {
  const structureValid = validateProjectStructure();
  const packageValid = validatePackageJson();
  
  if (structureValid && packageValid) {
    log.header('🎉 Project is ready for development!');
    process.exit(0);
  } else {
    log.header('⚠️  Please fix the issues above before proceeding.');
    process.exit(1);
  }
}

main();
