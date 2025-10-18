@echo off
echo Starting PageantPlayoffs Servers...
echo.

echo ========================================
echo PageantPlayoffs - Server Startup Script
echo ========================================
echo.

echo 1. Starting Backend Server...
cd /d "c:\Users\Gabriel DOSUNMU\Desktop\PAGEANTSPLAYOFFS\pageant-playoffs-backend"
if not exist "node_modules" (
    echo Installing backend dependencies...
    npm install
    if errorlevel 1 (
        echo Failed to install backend dependencies
        pause
        exit /b 1
    )
)

echo Starting backend server in background...
start "Backend Server" cmd /k "cd /d "c:\Users\Gabriel DOSUNMU\Desktop\PAGEANTSPLAYOFFS\pageant-playoffs-backend" && npm start"
timeout /t 5 /nobreak >nul

echo.
echo 2. Starting Frontend Server...
cd /d "c:\Users\Gabriel DOSUNMU\Desktop\PAGEANTSPLAYOFFS\pageant-playoffs-frontend"
if not exist "node_modules" (
    echo Installing frontend dependencies...
    npm install
    if errorlevel 1 (
        echo Failed to install frontend dependencies
        pause
        exit /b 1
    )
)

echo Starting frontend server in background...
start "Frontend Server" cmd /k "cd /d "c:\Users\Gabriel DOSUNMU\Desktop\PAGEANTSPLAYOFFS\pageant-playoffs-frontend" && npx serve"
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo Servers started successfully!
echo ========================================
echo Backend API: http://localhost:3000
echo Frontend: http://localhost:3000 (or check terminal for actual port)
echo.
echo To verify connectivity, open your browser and navigate to:
echo http://localhost:3000/connection-test.html
echo.
echo Press any key to exit this window (servers will continue running)...
pause >nul