@echo off
REM =====================================================
REM EduCMS Database Setup Script for Windows
REM =====================================================

echo.
echo [SETUP] EduCMS Database Setup
echo ========================
echo.

REM Check if .env exists
if not exist .env (
    echo [ERROR] .env file not found
    echo Please copy .env.example to .env and configure it
    exit /b 1
)

REM Check PostgreSQL
echo [OK] Checking PostgreSQL installation...
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] PostgreSQL not found. Please install PostgreSQL
    exit /b 1
)

echo.
echo [OK] PostgreSQL found
echo.
echo Next steps:
echo 1. Open PowerShell as Administrator
echo 2. Run: npm install
echo 3. Run: npm run dev
echo.
echo ℹ️ Make sure PostgreSQL is running before starting the app
echo.
pause
