@echo off
echo =================================
echo  Real-World ST System Test
echo =================================
echo.

echo Starting real-world server...
node real-world-server.js &

echo.
echo Server is starting up...
echo.
echo Test the system:
echo 1. Visit: http://localhost:3000
echo 2. Click "Register" to create a new account
echo 3. Choose "Student" role
echo 4. After registration, login with your credentials
echo 5. Access student dashboard: http://localhost:3000/student/dashboard-real.html
echo.
echo Demo Login Credentials:
echo Student: student@test.com / password123
echo Teacher: teacher@test.com / password123
echo Admin: admin@test.com / password123
echo.
echo Features to test:
echo - User registration and login
echo - Student dashboard with real backend
echo - Book appointments with teachers
echo - View appointment status
echo - Profile management
echo.
echo Press Ctrl+C to stop the server
pause
