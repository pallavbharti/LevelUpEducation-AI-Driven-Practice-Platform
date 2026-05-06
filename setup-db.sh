#!/bin/bash

echo "🗄️  Database Setup Script"
echo "========================"
echo ""

# Check if we're in the right directory
if [ ! -f "apps/api/prisma/schema.prisma" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Navigate to API directory
cd apps/api

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  Warning: .env file not found"
    echo "📝 Creating .env from .env.example..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "✅ Created .env file"
        echo "⚠️  Please edit apps/api/.env and add your DATABASE_URL"
        echo ""
        exit 1
    else
        echo "❌ Error: .env.example not found"
        exit 1
    fi
fi

# Check if DATABASE_URL is set
if ! grep -q "DATABASE_URL=" .env || grep -q "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/studyy" .env; then
    echo "⚠️  Warning: DATABASE_URL might not be configured properly"
    echo "📝 Please check your apps/api/.env file"
    echo ""
fi

echo "1️⃣  Pushing schema to database..."
npx prisma db push --skip-generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to push schema. Please check your DATABASE_URL in .env"
    exit 1
fi

echo "✅ Schema pushed successfully"
echo ""

echo "2️⃣  Generating Prisma Client..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma Client"
    exit 1
fi

echo "✅ Prisma Client generated"
echo ""

echo "3️⃣  Running seed script..."
node prisma/seed.js

if [ $? -ne 0 ]; then
    echo "❌ Seed script failed"
    exit 1
fi

echo ""
echo "✅ Database setup complete!"
echo ""
echo "📊 You can view your data with: npx prisma studio"
echo "🚀 Start the servers with: npm run dev (from project root)"
echo ""
echo "Test accounts:"
echo "  Admin:   admin@studyy.com / admin123"
echo "  Student: student@studyy.com / student123"
