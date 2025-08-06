@echo off
echo Starting MongoDB...
echo.
echo Trying to start MongoDB service...
net start MongoDB
if %errorlevel% neq 0 (
    echo.
    echo ❌ MongoDB service failed to start. This requires administrator privileges.
    echo.
    echo Please run this as Administrator, or:
    echo 1. Right-click on this file and select "Run as administrator"
    echo 2. Or use MongoDB Atlas (cloud database)
    echo.
    echo For MongoDB Atlas:
    echo 1. Go to https://www.mongodb.com/atlas
    echo 2. Create free account and cluster
    echo 3. Update server\.env with your connection string
    echo.
    pause
    exit /b 1
)

echo ✅ MongoDB service started successfully!
echo You can now run the application:
echo.
echo Terminal 1: cd server && npm run dev
echo Terminal 2: cd client && npm start
echo.
pause