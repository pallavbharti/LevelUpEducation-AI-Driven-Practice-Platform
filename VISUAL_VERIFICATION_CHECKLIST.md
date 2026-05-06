# Visual Verification Checklist ✅

## Quick Check: Is Everything Working?

### 🎨 Branding Changes (Frontend)

Open http://localhost:5174 and verify:

- [ ] **Top-left logo** shows "LevelUp**Education**" (not "Studyy")
- [ ] **Subtitle** shows "Master concepts through practice" (not "Focused practice workspace")
- [ ] Login page still shows demo accounts (emails unchanged - that's correct)

### 🤖 AI Generation Test (Most Important!)

1. Login: `student@studyy.com` / `student123`
2. Go to **Practice** page
3. Select: **Maths** → **GCD & LCM**
4. Click **"Generate AI Questions"**
5. Select **Hard** difficulty
6. Click **"Generate 5 Questions"**

**What should happen:**
- ✅ Loading spinner appears
- ✅ Questions generate successfully (no error)
- ✅ Questions are actually hard (complex problems, large numbers, proofs)
- ✅ Each question has detailed steps

**If you see an error:**
- Take a screenshot
- Check browser console (F12)
- Check backend terminal for error logs
- Share the error message

### 🧪 Quick Test Matrix

Try generating questions for these combinations:

| Subject | Topic | Difficulty | Expected Result |
|---------|-------|------------|-----------------|
| Maths | GCD & LCM | Hard | ✅ Should work |
| Coding | Loops | Hard | ✅ Should work |
| Maths | Algebra | Medium | ✅ Should work |
| Science | Any | Hard | ✅ Should work |

### 🔍 Other Features (Quick Check)

- [ ] **Dashboard** shows real XP and progress (not fake data)
- [ ] **Leaderboard** shows real users from database
- [ ] **Solving problems** updates XP correctly
- [ ] **Navigation** works smoothly

---

## 🚨 If Something Doesn't Work

### AI Generation Fails:
1. Check if backend is running (should show "LevelUpEducation API running")
2. Check if GEMINI_API_KEY is in `apps/api/.env`
3. Look at backend terminal for error messages
4. Try a different topic/difficulty

### Branding Not Updated:
1. Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
2. Check if frontend dev server reloaded
3. Clear browser cache

### Other Issues:
1. Check both terminals (frontend and backend)
2. Look for error messages
3. Try restarting the dev servers

---

## ✅ Success Criteria

**Everything is working if:**
1. Logo shows "LevelUpEducation" ✅
2. Hard difficulty generates questions without errors ✅
3. Generated questions are actually challenging ✅
4. Dashboard and leaderboard show real data ✅

**You're done! 🎉**
