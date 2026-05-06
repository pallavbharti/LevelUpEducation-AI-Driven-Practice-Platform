@echo off
echo 🗄️  Database Setup Script
echo ========================
echo.

REM Check if we're in the right directory
if not exist "apps\api\prisma\schema.prisma" (
    echo ❌ Error: Please run this script from the project root directory
    exit /b 1
)

REM Navigate to API directory
cd apps\api

REM Check if .env exists
if not exist ".env" (
    echo ⚠️  Warning: .env file not found
    echo 📝 Creating .env from .env.example...
    if exist ".env.example" (
        copy .env.example .env
        echo ✅ Created .env file
        echo ⚠️  Please edit apps\api\.env and add your DATABASE_URL
        echo.
        exit /b 1
    ) else (
        echo ❌ Error: .env.example not found
        exit /b 1
    )
)

echo 1️⃣  Pushing schema to database...
call npx prisma db push --skip-generate

if errorlevel 1 (
    echo ❌ Failed to push schema. Please check your DATABASE_URL in .env
    exit /b 1
)

echo ✅ Schema pushed successfully
echo.

echo 2️⃣  Generating Prisma Client...
call npx prisma generate

if errorlevel 1 (
    echo ❌ Failed to generate Prisma Client
    exit /b 1
)

echo ✅ Prisma Client generated
echo.

echo 3️⃣  Running seed script...
call node prisma/seed.js

if errorlevel 1 (
    echo ❌ Seed script failed
    exit /b 1
)

echo.
echo ✅ Database setup complete!
echo.
echo 📊 You can view your data with: npx prisma studio
echo 🚀 Start the servers with: npm run dev (from project root)
echo.
echo Test accounts:
echo   Admin:   admin@studyy.com / admin123
echo   Student: student@studyy.com / student123

cd ..\..
