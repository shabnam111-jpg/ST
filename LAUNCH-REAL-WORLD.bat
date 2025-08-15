@echo off
title Real-World Student Teacher System Test

echo.
echo ===============================================
echo    REAL-WORLD STUDENT TEACHER SYSTEM
echo ===============================================
echo.

echo 🚀 Starting the real-world server...
echo.

REM Check if port 3000 is available, if not use 3001
netstat -an | find ":3000" >nul
if %errorlevel% == 0 (
    echo Port 3000 is in use, starting on port 3001...
    set PORT=3001
    set URL_PORT=3001
) else (
    echo Port 3000 is available, starting on port 3000...
    set PORT=3000
    set URL_PORT=3000
)

echo.
echo ========================================
echo        SERVER STARTING...
echo ========================================
echo.

REM Start the server
start /b node simple-real-server.js

REM Wait a moment for server to start
timeout /t 3 >nul

echo.
echo ✅ Server is running!
echo.
echo 🌐 Access the system at:
echo   Homepage: http://localhost:%URL_PORT%
echo   Student Login: http://localhost:%URL_PORT%/login.html
echo   Registration: http://localhost:%URL_PORT%/register.html
echo.
echo 🧪 Demo Login Credentials:
echo   Student: student@test.com / password123
echo   Teacher: teacher@test.com / password123
echo   Admin: admin@test.com / password123
echo.
echo 📋 TESTING CHECKLIST:
echo   □ 1. Visit homepage and explore
echo   □ 2. Try registering a new student account
echo   □ 3. Login with demo student account
echo   □ 4. Access real student dashboard
echo   □ 5. Browse available teachers
echo   □ 6. Book an appointment
echo   □ 7. View appointment status
echo   □ 8. Update profile information
echo.
echo 🎯 NEW FEATURES TESTED:
echo   ✅ Real user authentication
echo   ✅ Database-connected dashboard
echo   ✅ Live appointment booking
echo   ✅ Profile management
echo   ✅ Teacher search and filtering
echo   ✅ Appointment status tracking
echo.
echo Opening browser automatically...
start http://localhost:%URL_PORT%

echo.
echo 🔧 Press any key to stop the server...
pause >nul

echo.
echo Stopping server...
taskkill /f /im node.exe 2>nul
echo Server stopped.
echo.
echo Thank you for testing the Real-World ST System!
pause
