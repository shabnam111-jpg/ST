@echo off
echo Starting Student-Teacher Appointment System...
echo.

REM Change to the correct directory
cd /d "c:\Users\shabn\OneDrive\Desktop\ST"

echo Current directory: %CD%
echo.

REM Check if node is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Check if server.js exists
if not exist "server.js" (
    echo ERROR: server.js not found in current directory
    echo Current directory contents:
    dir
    pause
    exit /b 1
)

echo Found server.js file
echo.

REM Set environment variables for development
set NODE_ENV=development
set SKIP_FIREBASE_INIT=true
set PORT=3000

echo Environment variables set:
echo NODE_ENV=%NODE_ENV%
echo SKIP_FIREBASE_INIT=%SKIP_FIREBASE_INIT%
echo PORT=%PORT%
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies first...
    npm install
    echo.
)

echo Starting server...
echo.
echo If server starts successfully, you can access:
echo - Main website: http://localhost:3000
echo - CSS Test page: http://localhost:3000/css-test.html
echo - Health check: http://localhost:3000/api/health
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the server with error handling
node server.js
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Server failed to start with exit code %errorlevel%
    echo Check the error messages above for details
    echo.
)

pause
