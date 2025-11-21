@echo off
echo ========================================
echo Yalidine Backend Server Setup
echo ========================================
echo.

echo [1/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install dependencies
    exit /b 1
)

echo.
echo [2/4] Checking .env file...
if not exist .env (
    echo Creating .env from .env.example...
    copy .env.example .env
    echo Please edit .env with your database credentials
    echo.
    pause
) else (
    echo .env file already exists
)

echo.
echo [3/4] Database setup
echo Please ensure PostgreSQL is running and create database:
echo   createdb yalidine
echo.
echo Then initialize schema:
echo   psql -d yalidine -f init-db.sql
echo.
pause

echo.
echo [4/4] Starting development server...
call npm run dev
