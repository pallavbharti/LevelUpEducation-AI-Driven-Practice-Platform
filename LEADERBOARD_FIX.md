# Leaderboard Dynamic Data Fix

## Problem
The leaderboard was showing hardcoded dummy data instead of real users from the database with actual progress.

## Root Causes
1. **Frontend not syncing progress**: The learn page was only tracking progress in localStorage, not sending it to the backend API
2. **Topic ID mismatch**: Frontend topic IDs (e.g., "math-gcd-lcm") didn't match backend topic IDs (auto-generated CUIDs)
3. **Leaderboard filter too loose**: Backend was showing users with any activity, not just meaningful progress

## Changes Made

### 1. Backend - Leaderboard Controller (`apps/api/src/controllers/leaderboard.controller.js`)
**Changed:** Filter to only show users with at least 1 correct answer
```javascript
// Before: .filter((u) => u.xp > 0 || u.totalAttempted > 0)
// After:  .filter((u) => u.solvedProblems > 0)
```

### 2. Frontend - Learn Page (`apps/web/src/pages/learn.tsx`)
**Added:** 
- Import `useAuth` hook and `progressApi` from `@/lib/api`
- Backend progress recording when users answer questions correctly or incorrectly

```javascript
// Now records progress to backend when authenticated
if (isAuthenticated && activeTopic.id) {
  await progressApi.record(activeTopic.id, ok)
}
```

### 3. Backend - Seed Script (`apps/api/prisma/seed.js`)
**Changed:** Updated seed data to match frontend topic structure
- Changed from BTech-specific topics to general topics
- Added explicit topic IDs that match frontend (e.g., "math-gcd-lcm", "code-loops")
- This ensures frontend and backend use the same topic identifiers

## How to Test

### Step 1: Reset and Reseed Database
```bash
cd apps/api
npx prisma migrate reset --force
node prisma/seed.js
```

This will:
- Drop all tables
- Recreate schema
- Seed with:
  - Admin user: `admin@studyy.com` / `admin123`
  - Test student: `student@studyy.com` / `student123`
  - Topics matching frontend IDs

### Step 2: Start Both Servers
```bash
# From project root
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### Step 3: Test the Flow
1. **Login** as a student or register a new account
2. **Go to /learn** page
3. **Solve some problems** (answer correctly)
4. **Check the leaderboard** at /leaderboard
5. **Verify** your name appears with correct stats

### Step 4: Verify Backend Data
Check the database directly:
```bash
cd apps/api
npx prisma studio
```

Look at:
- `UserProgress` table - should show your attempts
- `User` table - should show all registered users

## Expected Behavior

### Leaderboard Now Shows:
- ✅ Only real users who have solved at least 1 problem
- ✅ Accurate XP based on correct answers (10 XP per correct)
- ✅ Accurate level calculation (level = floor(xp / 100) + 1)
- ✅ Total problems solved count
- ✅ Most practiced subject
- ✅ Proper ranking by XP

### What Won't Show:
- ❌ Users with zero progress
- ❌ Users who only attempted but never got correct answers
- ❌ Dummy/hardcoded data

## API Endpoints Used

### Progress Recording
```
POST /api/progress
Authorization: Bearer <access_token>
Body: { "topicId": "math-gcd-lcm", "correct": true }
```

### Leaderboard Fetching
```
GET /api/leaderboard?timeframe=all
Response: {
  "success": true,
  "data": {
    "leaderboard": [...],
    "totalParticipants": 5
  }
}
```

## Notes

- Progress is now tracked in **both** localStorage (for offline) and backend database (for leaderboard)
- If a user is not authenticated, progress is only saved locally
- The leaderboard requires authentication to record progress, but viewing is public
- Streak tracking is still client-side only (not synced to backend yet)

## Future Improvements

1. **Sync streak to backend** - Add streak field to UserProgress model
2. **Real-time leaderboard** - Use WebSockets for live updates
3. **Fetch topics dynamically** - Replace hardcoded content.ts with API calls
4. **Question caching** - Save AI-generated questions to database
5. **More granular stats** - Track time spent, accuracy per difficulty, etc.
