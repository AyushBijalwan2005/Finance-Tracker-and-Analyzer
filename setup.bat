@echo off
REM Finance Tracker Backend Setup Script for Windows

echo.
echo ====================================
echo Finance Tracker Backend Setup
echo ====================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Checking MongoDB...
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MongoDB not found in PATH
    echo Please ensure MongoDB is installed and running separately
    echo.
)

echo.
echo Installing npm dependencies...
echo This may take a few minutes...
call npm install

echo.
echo ====================================
echo Setup Complete!
echo ====================================
echo.
echo Next steps:
echo 1. Start MongoDB (if not already running)
echo 2. Run: node index.js
echo 3. Open: http://localhost:8080
echo.
pause
