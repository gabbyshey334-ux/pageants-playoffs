@echo off
echo Starting PageantPlayoffs Backend Server...
echo.

cd pageant-playoffs-backend

echo Checking if node_modules exists...
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if errorlevel 1 (
        echo Failed to install dependencies
        pause
        exit /b 1
    )
)

echo.
echo Starting backend server on port 3000...
echo You can access the API at: http://localhost:3000
echo.

npm start