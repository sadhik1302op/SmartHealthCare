# Smart Healthcare Application Setup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Smart Healthcare Application Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
    Write-Host "✅ npm is installed: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "Then run this script again." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Install backend dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Set-Location server
try {
    npm install
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install backend dependencies" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Install frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location ..\client
try {
    npm install
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Create .env file
Set-Location ..\server
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    Copy-Item "env.example" ".env"
    Write-Host "✅ .env file created" -ForegroundColor Green
    Write-Host "⚠️  Please edit the .env file with your configuration" -ForegroundColor Yellow
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete! 🎉" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Edit server\.env file with your MongoDB and Cloudinary configuration" -ForegroundColor White
Write-Host "2. Run: node server\seedData.js (to create test data)" -ForegroundColor White
Write-Host "3. Start backend: cd server && npm run dev" -ForegroundColor White
Write-Host "4. Start frontend: cd client && npm start" -ForegroundColor White
Write-Host ""
Write-Host "Test accounts:" -ForegroundColor Yellow
Write-Host "Doctor: doctor@healthcare.com / doctor123" -ForegroundColor White
Write-Host "Patient: patient@healthcare.com / patient123" -ForegroundColor White
Write-Host ""
Write-Host "For MongoDB, you can use:" -ForegroundColor Yellow
Write-Host "- Local: mongodb://localhost:27017/smart-healthcare" -ForegroundColor White
Write-Host "- Cloud: Get free MongoDB Atlas at https://www.mongodb.com/atlas" -ForegroundColor White
Write-Host ""
Read-Host "Press Enter to continue"