@echo off
echo ===============================================
echo    CLEANING UP UNNECESSARY FILES
echo ===============================================
echo.

echo Removing test files...
if exist "test-404.html" del "test-404.html"
if exist "test-buttons.html" del "test-buttons.html"
if exist "website-test.html" del "website-test.html"
if exist "public\css-test.html" del "public\css-test.html"
if exist "public\test-notifications.html" del "public\test-notifications.html"

echo Removing old batch files...
if exist "debug-start.bat" del "debug-start.bat"
if exist "diagnose-404.bat" del "diagnose-404.bat"
if exist "FINAL-FIX.bat" del "FINAL-FIX.bat"
if exist "start-server.bat" del "start-server.bat"
if exist "start-test-server.bat" del "start-test-server.bat"
if exist "quick-start.bat" del "quick-start.bat"
if exist "test-real-world.bat" del "test-real-world.bat"

echo Removing old server files...
if exist "server.js" del "server.js"
if exist "fixed-server.js" del "fixed-server.js"
if exist "test-server.js" del "test-server.js"
if exist "real-world-server.js" del "real-world-server.js"

echo Removing unused config and utility files...
if exist "firebase-setup.js" del "firebase-setup.js"
if exist "validate-project.js" del "validate-project.js"
if exist "test-runner.js" del "test-runner.js"
if exist "jest.config.json" del "jest.config.json"

echo Removing extra environment files...
if exist ".env.example" del ".env.example"
if exist ".env.test" del ".env.test"

echo Removing old documentation...
if exist "FIREBASE_SETUP_SIMPLE.md" del "FIREBASE_SETUP_SIMPLE.md"
if exist "QUICK_START.md" del "QUICK_START.md"
if exist "FAQ.md" del "FAQ.md"
if exist "TROUBLESHOOTING.md" del "TROUBLESHOOTING.md"
if exist "VISUAL_GUIDE.md" del "VISUAL_GUIDE.md"
if exist "BEGINNER_GUIDE.md" del "BEGINNER_GUIDE.md"

echo Removing old student dashboard...
if exist "public\student\dashboard.html" del "public\student\dashboard.html"

echo Removing directories...
if exist "tests" rmdir /s /q "tests"
if exist "src" rmdir /s /q "src"
if exist "docs" rmdir /s /q "docs"
if exist "logs" rmdir /s /q "logs"

echo.
echo ✅ Cleanup completed!
echo.
echo REMAINING ESSENTIAL FILES:
echo ✅ simple-real-server.js (Main server)
echo ✅ LAUNCH-REAL-WORLD.bat (Launch script)
echo ✅ public\ (Web files)
echo ✅ .env (Configuration)
echo ✅ package.json (Dependencies)
echo ✅ README.md (Documentation)
echo ✅ LICENSE (License)
echo.
pause
