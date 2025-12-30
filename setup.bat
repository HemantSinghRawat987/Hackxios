@echo off
echo.
echo ============================================
echo   SwasthyaSetu-Care - First Time Setup
echo   (SQLite - No Database Install Needed!)
echo ============================================
echo.

echo [1/5] Installing frontend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install frontend dependencies.
    pause
    exit /b 1
)
echo       Frontend dependencies installed!

echo.
echo [2/5] Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install backend dependencies.
    pause
    exit /b 1
)
echo       Backend dependencies installed!

echo.
echo [3/5] Generating Prisma client...
call npx prisma generate
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to generate Prisma client.
    pause
    exit /b 1
)

echo.
echo [4/5] Creating database and running migrations...
call npx prisma db push --accept-data-loss
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to create database.
    pause
    exit /b 1
)
echo       Database created!

echo.
echo [5/5] Seeding demo data...
call npx tsx prisma/seed.ts
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Seeding may have failed, but you can still run the app.
)
cd ..

echo.
echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo Demo accounts created:
echo   Patient: pooja@gmail.com / demo123
echo   Doctor:  sarah@apollo.org / demo123
echo   Admin:   admin@hospital.org / demo123
echo.
echo To start the application:
echo   Double-click: start.bat
echo   Or run: npm run dev:all
echo.
pause
