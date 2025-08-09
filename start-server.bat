@echo off
echo =======================================
echo  Student Teacher Appointment System
echo  Starting Development Server...
echo =======================================
echo.

cd /d "%~dp0"

echo Setting environment variables...
set SKIP_FIREBASE_INIT=true
set NODE_ENV=development

echo.
echo Starting server...
echo Server will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo =======================================

node server.js

pause
