@echo off
title 404 Diagnostic Tool
echo.
echo ========================================
echo         404 ERROR DIAGNOSTIC TOOL
echo ========================================
echo.

cd /d "c:\Users\shabn\OneDrive\Desktop\ST"

echo 🔍 Checking for common missing files that cause 404 errors...
echo.

REM Check favicon
if exist "public\favicon.svg" (
    echo ✅ favicon.svg exists
) else (
    echo ❌ favicon.svg missing - This causes 404 errors!
)

REM Check CSS files
if exist "public\css\styles.css" (
    echo ✅ CSS styles.css exists
) else (
    echo ❌ styles.css missing
)

if exist "public\css\bootstrap.min.css" (
    echo ✅ Bootstrap CSS exists
) else (
    echo ❌ bootstrap.min.css missing
)

REM Check JS files
if exist "public\js\app.js" (
    echo ✅ app.js exists
) else (
    echo ❌ app.js missing
)

if exist "public\js\animations.js" (
    echo ✅ animations.js exists
) else (
    echo ❌ animations.js missing
)

if exist "public\js\bootstrap.bundle.min.js" (
    echo ✅ Bootstrap JS exists
) else (
    echo ❌ bootstrap.bundle.min.js missing
)

REM Check image files
if exist "public\assets\images\students-teachers.svg" (
    echo ✅ students-teachers.svg exists
) else (
    echo ❌ students-teachers.svg missing
)

if exist "public\assets\images\mobile-app.svg" (
    echo ✅ mobile-app.svg exists
) else (
    echo ❌ mobile-app.svg missing
)

echo.
echo 🌐 Testing server response...
timeout /t 2 /nobreak >nul

REM Test if server is running
netstat -ano | findstr :3000 >nul
if %errorlevel% == 0 (
    echo ✅ Server is running on port 3000
) else (
    echo ❌ Server is not running on port 3000
    echo    Run FINAL-FIX.bat first!
)

echo.
echo 🔍 Diagnostic complete!
echo.
pause
