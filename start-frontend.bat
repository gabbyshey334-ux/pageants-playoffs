@echo off
echo Starting PageantPlayoffs Frontend Server...
echo.

cd pageant-playoffs-frontend

echo Checking if node_modules exists...
if not exist "node_modules" (
    echo Installing frontend dependencies...
    npm install
    if errorlevel 1 (
        echo Failed to install frontend dependencies
        pause
        exit /b 1
    )
)

echo.
echo Starting frontend server...
echo The frontend will be available at: http://localhost:3000
echo.

npx serve