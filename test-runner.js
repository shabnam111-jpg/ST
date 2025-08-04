#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Test configuration
const TEST_CONFIG = {
  testTimeout: 30000,
  maxWorkers: 1,
  verbose: true,
  coverage: true,
  bail: false
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Logging utility
const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  header: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}\n`)
};

// Check if required files exist
function checkRequiredFiles() {
  const requiredFiles = [
    'package.json',
    'server.js',
    'jest.config.json',
    '.env.test',
    'tests/setup.js'
  ];

  const missingFiles = requiredFiles.filter(file => !fs.existsSync(path.join(__dirname, file)));
  
  if (missingFiles.length > 0) {
    log.error('Missing required files:');
    missingFiles.forEach(file => log.error(`  - ${file}`));
    return false;
  }
  
  return true;
}

// Check if test files exist
function checkTestFiles() {
  const testFiles = [
    'tests/auth.test.js',
    'tests/admin.test.js',
    'tests/teacher.test.js',
    'tests/student.test.js'
  ];

  const existingTests = testFiles.filter(file => fs.existsSync(path.join(__dirname, file)));
  
  log.info(`Found ${existingTests.length} test files:`);
  existingTests.forEach(file => log.info(`  - ${file}`));
  
  return existingTests.length > 0;
}

// Install dependencies if needed
async function installDependencies() {
  return new Promise((resolve, reject) => {
    log.info('Checking dependencies...');
    
    const npm = spawn('npm', ['list', '--depth=0'], { stdio: 'pipe' });
    
    npm.on('close', (code) => {
      if (code !== 0) {
        log.info('Installing dependencies...');
        
        const install = spawn('npm', ['install'], { stdio: 'inherit' });
        
        install.on('close', (installCode) => {
          if (installCode === 0) {
            log.success('Dependencies installed successfully');
            resolve();
          } else {
            log.error('Failed to install dependencies');
            reject(new Error('Dependency installation failed'));
          }
        });
      } else {
        log.success('Dependencies are up to date');
        resolve();
      }
    });
  });
}

// Run specific test suite
async function runTestSuite(suiteName) {
  return new Promise((resolve, reject) => {
    log.header(`Running ${suiteName} tests`);
    
    const testFile = `tests/${suiteName}.test.js`;
    
    if (!fs.existsSync(path.join(__dirname, testFile))) {
      log.error(`Test file not found: ${testFile}`);
      reject(new Error(`Test file not found: ${testFile}`));
      return;
    }

    const args = [
      '--config', 'jest.config.json',
      '--testPathPattern', testFile,
      '--verbose'
    ];

    if (TEST_CONFIG.coverage) {
      args.push('--coverage');
    }

    const jest = spawn('npx', ['jest', ...args], { 
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' }
    });

    jest.on('close', (code) => {
      if (code === 0) {
        log.success(`${suiteName} tests completed successfully`);
        resolve();
      } else {
        log.error(`${suiteName} tests failed`);
        reject(new Error(`${suiteName} tests failed`));
      }
    });
  });
}

// Run all tests
async function runAllTests() {
  return new Promise((resolve, reject) => {
    log.header('Running all tests');
    
    const args = [
      '--config', 'jest.config.json',
      '--verbose',
      '--forceExit'
    ];

    if (TEST_CONFIG.coverage) {
      args.push('--coverage');
    }

    if (TEST_CONFIG.bail) {
      args.push('--bail');
    }

    const jest = spawn('npx', ['jest', ...args], { 
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' }
    });

    jest.on('close', (code) => {
      if (code === 0) {
        log.success('All tests completed successfully');
        resolve();
      } else {
        log.error('Some tests failed');
        reject(new Error('Test suite failed'));
      }
    });
  });
}

// Watch mode for development
async function runWatchMode() {
  return new Promise((resolve, reject) => {
    log.header('Running tests in watch mode');
    log.info('Press Ctrl+C to stop watching...');
    
    const args = [
      '--config', 'jest.config.json',
      '--watch',
      '--verbose'
    ];

    const jest = spawn('npx', ['jest', ...args], { 
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'test' }
    });

    jest.on('close', (code) => {
      log.info('Watch mode stopped');
      resolve();
    });

    // Handle Ctrl+C gracefully
    process.on('SIGINT', () => {
      log.info('\nStopping watch mode...');
      jest.kill('SIGINT');
    });
  });
}

// Main execution
async function main() {
  try {
    log.header('Student-Teacher Appointment System - Test Runner');
    
    // Parse command line arguments
    const args = process.argv.slice(2);
    const command = args[0] || 'all';
    const options = args.slice(1);

    // Check required files
    if (!checkRequiredFiles()) {
      process.exit(1);
    }

    // Check test files
    if (!checkTestFiles()) {
      log.error('No test files found');
      process.exit(1);
    }

    // Install dependencies
    await installDependencies();

    // Run tests based on command
    switch (command) {
      case 'auth':
      case 'admin':
      case 'teacher':
      case 'student':
        await runTestSuite(command);
        break;
      
      case 'watch':
        await runWatchMode();
        break;
      
      case 'all':
      default:
        await runAllTests();
        break;
    }

    log.success('Test execution completed');
    
  } catch (error) {
    log.error(`Test execution failed: ${error.message}`);
    process.exit(1);
  }
}

// Help message
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
${colors.bright}Student-Teacher Appointment System - Test Runner${colors.reset}

Usage: node test-runner.js [command] [options]

Commands:
  all         Run all test suites (default)
  auth        Run authentication tests only
  admin       Run admin functionality tests only
  teacher     Run teacher functionality tests only
  student     Run student functionality tests only
  watch       Run tests in watch mode

Options:
  --help, -h  Show this help message

Examples:
  node test-runner.js                 # Run all tests
  node test-runner.js auth            # Run only auth tests
  node test-runner.js watch           # Run in watch mode
  npm test                           # Run all tests (via package.json)
  npm run test:auth                  # Run auth tests (if script exists)
  `);
  process.exit(0);
}

// Run the main function
main();
