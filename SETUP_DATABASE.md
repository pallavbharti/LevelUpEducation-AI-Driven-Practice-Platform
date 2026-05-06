# Database Setup Guide

## Prerequisites
Make sure you have:
1. PostgreSQL database URL in `apps/api/.env`
2. Node.js and npm installed

## Step-by-Step Database Setup

### Option 1: Fresh Setup (Recommended)

```bash
# 1. Navigate to the API directory
cd apps/api

# 2. Make sure your .env file has DATABASE_URL
# Example: DATABASE_URL="postgresql://user:password@localhost:5432/studyy?schema=public"

# 3. Push the schema to the database (creates tables)
npx prisma db push

# 4. Run the seed script to populate data
node prisma/seed.js

# 5. Verify the data
npx prisma studio
```

### Option 2: Using Migrations (Production-ready)

```bash
# 1. Navigate to the API directory
cd apps/api

# 2. Create initial migration
npx prisma migrate dev --name init

# 3. Run the seed script
node prisma/seed.js

# 4. Verify the data
npx prisma studio
```

### Option 3: Reset Existing Database

If you already have data and want to start fresh:

```bash
# 1. Navigate to the API directory
cd apps/api

# 2. Drop all tables and recreate (WARNING: Deletes all data!)
npx prisma migrate reset

# When prompted, type 'y' to confirm

# 3. The seed script should run automatically
# If not, run it manually:
node prisma/seed.js
```

## Troubleshooting

### Error: "Environment variable not found: DATABASE_URL"
**Solution:** Create or update `apps/api/.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/studyy?schema=public"
```

### Error: "Can't reach database server"
**Solution:** 
1. Make sure PostgreSQL is running
2. Check your connection string
3. For Neon/cloud databases, ensure you have internet connection

### Error: "Schema file not found"
**Solution:** Make sure you're in the `apps/api` directory when running Prisma commands

### Error: "Seed script fails"
**Solution:** 
1. Make sure the schema is pushed first: `npx prisma db push`
2. Check the error message - it might be a duplicate entry
3. Try dropping the database and starting fresh

## Verify Setup

After setup, verify everything works:

```bash
# 1. Check if tables exist
npx prisma studio

# 2. Check if seed data is there
# Look for:
# - 2 users (admin@studyy.com, student@studyy.com)
# - 11 modules
# - Multiple topics

# 3. Test the API
cd ../..
npm run dev:api

# In another terminal, test the endpoint:
curl http://localhost:3001/api/leaderboard
```

## Expected Seed Data

After seeding, you should have:

### Users
- **Admin:** admin@studyy.com / admin123
- **Student:** student@studyy.com / student123

### Topics (with matching frontend IDs)
- math-gcd-lcm
- math-primes
- math-algebra
- science-physics
- science-chemistry
- science-biology
- code-loops
- code-arrays
- code-strings
- code-algorithms
- code-recursion

## Next Steps

1. Start both servers: `npm run dev` (from project root)
2. Login at http://localhost:5173/login
3. Practice at http://localhost:5173/learn
4. Check leaderboard at http://localhost:5173/leaderboard
