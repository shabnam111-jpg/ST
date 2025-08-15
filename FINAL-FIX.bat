@echo off
title Student Teacher System - FINAL FIX (404 Error Fixed)
echo.
echo ========================================
echo   FINAL FIX - 404 Errors Now Resolved!
echo ========================================
echo.

cd /d "c:\Users\shabn\OneDrive\Desktop\ST"

echo Current Directory: %CD%
echo.

REM Kill any existing Node processes
taskkill /f /im node.exe >nul 2>&1

echo 🚀 Starting the FIXED server with 404 error handling...
echo.

REM Start the fixed server
start "ST-Server" cmd /k "echo ✅ Server Starting with 404 Fix... && node fixed-server.js"

echo.
echo 🌐 Website will be available at:
echo    http://localhost:3000
echo.
echo ⏰ Wait 5 seconds, then open browser...
timeout /t 5 /nobreak >nul

REM Try to open browser
start http://localhost:3000

echo.
echo ✅ Done! 404 errors should now be fixed!
echo.
echo 💡 What was fixed:
echo    1. Added favicon.svg to prevent favicon 404
echo    2. Enhanced error handling in server
echo    3. Better logging to identify 404 sources
echo    4. Improved static file serving
echo.
echo � If you still see 404 errors:
echo    1. Check the server console window
echo    2. Look for "❌ 404" messages in logs
echo    3. The error will show which file is missing
echo.
pause
