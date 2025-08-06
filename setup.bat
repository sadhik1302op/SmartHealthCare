@echo off
echo ========================================
echo Smart Healthcare Application Setup
echo ========================================
echo.

REM Check if Node.js is installed
echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    echo Then run this script again.
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version
npm --version
echo.

REM Install backend dependencies
echo Installing backend dependencies...
cd server
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed
echo.

REM Install frontend dependencies
echo Installing frontend dependencies...
cd ..\client
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed
echo.

REM Create .env file if it doesn't exist
cd ..\server
if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    echo ⚠️  Please edit the .env file with your configuration
    echo.
)

echo ========================================
echo Setup Complete! 🎉
echo ========================================
echo.
echo Next steps:
echo 1. Edit server\.env file with your configuration
echo 2. Run: node server\seedData.js (to create test data)
echo 3. Start backend: cd server && npm run dev
echo 4. Start frontend: cd client && npm start
echo.
echo Test accounts:
echo Doctor: doctor@healthcare.com / doctor123
echo Patient: patient@healthcare.com / patient123
echo.
pause