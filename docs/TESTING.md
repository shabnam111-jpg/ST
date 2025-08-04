# Testing Guide

## Overview
This document provides comprehensive testing information for the Student-Teacher Appointment System.

## Test Structure

### Test Files
- `tests/auth.test.js` - Authentication and authorization tests
- `tests/admin.test.js` - Admin functionality tests
- `tests/teacher.test.js` - Teacher functionality tests  
- `tests/student.test.js` - Student functionality tests
- `tests/setup.js` - Test configuration and utilities

### Test Configuration
- `jest.config.json` - Jest configuration
- `.env.test` - Test environment variables
- `test-runner.js` - Custom test runner with additional features

## Running Tests

### Prerequisites
1. Install dependencies:
   ```cmd
   npm install
   ```

2. Set up test environment variables:
   ```cmd
   copy .env.test .env
   ```
   Edit `.env` with your actual Firebase test project credentials.

### Test Commands

#### Run All Tests
```cmd
npm test
```
or
```cmd
node test-runner.js all
```

#### Run Specific Test Suites
```cmd
# Authentication tests
npm run test:auth
node test-runner.js auth

# Admin functionality tests
npm run test:admin
node test-runner.js admin

# Teacher functionality tests
npm run test:teacher
node test-runner.js teacher

# Student functionality tests
npm run test:student
node test-runner.js student
```

#### Watch Mode (Development)
```cmd
npm run test:watch
node test-runner.js watch
```

#### Coverage Report
```cmd
npm run test:coverage
```

## Test Cases

### Authentication Tests (`auth.test.js`)
- ✅ User registration (students and teachers)
- ✅ Input validation (email, password strength)
- ✅ User login with valid/invalid credentials
- ✅ Protected route access with JWT tokens
- ✅ Profile retrieval with authentication

### Admin Tests (`admin.test.js`)
- ✅ View all teachers and students
- ✅ Approve/reject teacher registrations
- ✅ Approve/reject student registrations
- ✅ Delete teachers and students
- ✅ View all appointments (system-wide)
- ✅ Admin-only access control

### Teacher Tests (`teacher.test.js`)
- ✅ Teacher profile management
- ✅ Add/update availability slots
- ✅ View appointment requests
- ✅ Approve/cancel appointments
- ✅ Teacher-only access control
- ✅ Appointment management workflow

### Student Tests (`student.test.js`)
- ✅ Student profile management
- ✅ Search and view approved teachers
- ✅ Filter teachers by department/subject
- ✅ Book appointments with teachers
- ✅ View own appointments
- ✅ Cancel appointments
- ✅ Send messages to teachers
- ✅ Student-only access control

## Test Environment Setup

### Firebase Test Configuration
The tests use a test Firebase project to avoid affecting production data. Configure your test Firebase project:

1. Create a new Firebase project for testing
2. Enable Firestore and Authentication
3. Download service account credentials
4. Update `.env.test` with test project details

### Test Database
Tests use Firebase Firestore with test data that is:
- Created before each test suite
- Cleaned up after test completion
- Isolated between test runs

### Test Users
The tests automatically create test users with different roles:
- Admin users for admin functionality testing
- Teacher users for teacher functionality testing
- Student users for student functionality testing

## Continuous Integration

### GitHub Actions
Add this workflow file to `.github/workflows/test.yml`:

```yaml
name: Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [16.x, 18.x, 20.x]
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
    
    - run: npm ci
    
    - name: Run tests
      run: npm test
      env:
        NODE_ENV: test
        FIREBASE_PROJECT_ID: ${{ secrets.FIREBASE_TEST_PROJECT_ID }}
        JWT_SECRET: ${{ secrets.JWT_SECRET }}
    
    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/lcov.info
```

## Test Coverage

### Current Coverage Goals
- **Statements**: > 90%
- **Branches**: > 85%
- **Functions**: > 90%
- **Lines**: > 90%

### Coverage Areas
1. **Authentication**: Complete coverage of all auth flows
2. **API Routes**: All endpoints tested with valid/invalid inputs
3. **Middleware**: Security and validation middleware tested
4. **Models**: Database operations and data validation
5. **Error Handling**: All error scenarios covered

## Test Data Management

### Test Data Cleanup
- Automatic cleanup after each test suite
- No test data persists between runs
- Isolated test environment

### Test Data Creation
- Helper functions for creating test users
- Predefined test scenarios
- Realistic test data generation

## Performance Testing

### Load Testing
For load testing, consider using tools like:
- Artillery.js for API load testing
- Jest with multiple workers for concurrent testing

### Example Load Test
```cmd
# Install Artillery
npm install -g artillery

# Run load test
artillery run tests/load-test.yml
```

## Security Testing

### Authentication Security
- ✅ JWT token validation
- ✅ Password strength requirements
- ✅ Protected route access
- ✅ Role-based authorization

### Input Validation
- ✅ SQL injection prevention (N/A - using Firestore)
- ✅ XSS prevention
- ✅ Input sanitization
- ✅ Rate limiting

## Debugging Tests

### Common Issues
1. **Firebase Connection**: Ensure test Firebase project is configured
2. **Test Timeout**: Increase timeout in Jest config if needed
3. **Port Conflicts**: Tests use port 3001 by default
4. **Environment Variables**: Verify `.env.test` is properly configured

### Debug Mode
Run tests with debug output:
```cmd
DEBUG=* npm test
```

### Test Logging
Tests include comprehensive logging for debugging:
- Request/response logging
- Database operation logging
- Error stack traces

## Best Practices

### Writing Tests
1. **AAA Pattern**: Arrange, Act, Assert
2. **Descriptive Names**: Clear test descriptions
3. **Independent Tests**: No dependencies between tests
4. **Mock External Services**: Use mocks for external APIs
5. **Test Edge Cases**: Invalid inputs, error conditions

### Test Organization
1. **Group Related Tests**: Use `describe` blocks effectively
2. **Setup/Teardown**: Use `beforeAll`, `afterAll`, `beforeEach`, `afterEach`
3. **Shared Utilities**: Common test helpers in `setup.js`
4. **Clear Assertions**: Explicit expectations

## Troubleshooting

### Common Test Failures
1. **Firebase Initialization**: Check project configuration
2. **Authentication Errors**: Verify JWT secret and token generation
3. **Database Connection**: Ensure Firestore permissions are correct
4. **Rate Limiting**: Tests may hit rate limits, adjust timing if needed

### Getting Help
1. Check test logs for detailed error messages
2. Run individual test suites to isolate issues
3. Verify environment configuration
4. Review Firebase console for any service issues

## Future Enhancements

### Planned Improvements
1. **Integration Tests**: End-to-end testing with real Firebase
2. **Visual Testing**: Screenshot comparison for UI components
3. **Performance Monitoring**: Response time tracking
4. **Automated Security Scans**: Regular vulnerability assessments

### Test Automation
1. **Pre-commit Hooks**: Run tests before commits
2. **Scheduled Testing**: Daily automated test runs
3. **Deployment Testing**: Tests in staging environment
4. **Monitoring Integration**: Test results in monitoring dashboard
