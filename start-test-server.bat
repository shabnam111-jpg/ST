@echo off
echo 🚀 Starting Minimal Test Server...
echo.

cd /d "c:\Users\shabn\OneDrive\Desktop\ST"

echo Current directory: %CD%
echo.

if not exist "test-server.js" (
    echo ERROR: test-server.js not found!
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing express...
    npm install express
    echo.
)

echo Starting minimal server...
echo.
echo 🌐 After server starts, visit:
echo   💻 CSS Test: http://localhost:3000/css-test.html
echo   🏠 Main Site: http://localhost:3000
echo   💚 Health: http://localhost:3000/api/health
echo.

node test-server.js

pause
