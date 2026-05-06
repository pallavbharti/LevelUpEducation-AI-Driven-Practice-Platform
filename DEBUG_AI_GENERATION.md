# Debug Guide: AI Generation Issues

## If Hard Difficulty Still Fails

### Step 1: Check Backend Logs

Look at the backend terminal (where you ran `npm run dev`). When you try to generate Hard questions, you should see:

**Good Output:**
```
[INFO] Generating questions via LLM {topic: "GCD & LCM", module: "Maths", difficulty: "Hard", count: 5}
[INFO] Gemini model initialized {model: "gemini-1.5-flash-latest"}
[INFO] Questions generated successfully {count: 5}
```

**Bad Output (Error):**
```
[ERROR] Gemini API call failed {error: "...", stack: "..."}
```

### Step 2: Check Browser Console

1. Open browser (http://localhost:5174)
2. Press F12 to open Developer Tools
3. Go to "Console" tab
4. Try generating Hard questions
5. Look for red error messages

**Common Errors:**

#### Error: "The AI service may be temporarily unavailable"
**Cause**: Backend can't reach Gemini API
**Solutions**:
1. Check GEMINI_API_KEY in `apps/api/.env`
2. Verify API key is valid (not expired/revoked)
3. Check internet connection
4. Check if Gemini API has rate limits

#### Error: "Failed to parse LLM JSON response"
**Cause**: AI returned invalid JSON
**Solutions**:
1. Check backend logs for the raw response
2. Model might be overloaded - try again
3. Try with fewer questions (count: 2 instead of 5)

#### Error: "LLM returned empty response"
**Cause**: AI didn't generate anything
**Solutions**:
1. Check if API key has quota remaining
2. Try a different topic
3. Check backend logs for details

### Step 3: Manual API Test

Open a new terminal and run:

```bash
# Windows PowerShell
$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer YOUR_TOKEN_HERE"
}

$body = @{
    topic = "GCD & LCM"
    module = "Maths"
    difficulty = "Hard"
    count = 2
    questionType = "Subjective"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/api/generate" -Method Post -Headers $headers -Body $body
```

Replace `YOUR_TOKEN_HERE` with your actual JWT token (get it from browser DevTools → Application → Local Storage → `levelupeducation.auth.tokens`).

### Step 4: Check Model Availability

The current code uses: `gemini-1.5-flash-latest`

**To verify it's available:**
1. Check Google AI Studio: https://aistudio.google.com/
2. Verify your API key works there
3. Try generating content manually

**Alternative models to try** (if current one fails):
- `gemini-1.5-flash`
- `gemini-1.5-pro-latest`
- `gemini-pro`

To change the model, edit `apps/api/src/services/llm.service.js`:
```javascript
model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash", // Change this line
});
```

### Step 5: Check API Key Permissions

Your GEMINI_API_KEY needs:
- ✅ Access to Generative Language API
- ✅ Not expired
- ✅ Has quota remaining
- ✅ No IP restrictions (if any)

**To check:**
1. Go to: https://makersuite.google.com/app/apikey
2. Verify your key is active
3. Check usage limits

### Step 6: Verify SDK Version

Check `apps/api/package.json`:
```json
"@google/generative-ai": "^0.24.1"
```

If it's different, the model name might need to change.

**To update SDK:**
```bash
cd apps/api
npm install @google/generative-ai@latest
```

### Step 7: Test with Simpler Request

Try generating an **Easy** question first:
1. Select any topic
2. Choose **Easy** difficulty
3. Generate 1 question

If Easy works but Hard doesn't:
- The model is working
- The Hard prompt might be too complex
- Try reducing the count (2 instead of 5)

### Step 8: Check Network Issues

**Test backend connectivity:**
```bash
curl http://localhost:3001/health
```

Should return: `{"status":"ok"}`

**Test Gemini API directly:**
```bash
curl https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=YOUR_API_KEY \
  -H 'Content-Type: application/json' \
  -d '{"contents":[{"parts":[{"text":"Say hello"}]}]}'
```

Replace `YOUR_API_KEY` with your actual key.

---

## Common Solutions

### Solution 1: Restart Backend
```bash
# Stop the dev server (Ctrl+C)
# Then restart:
npm run dev
```

### Solution 2: Clear Cache
```bash
cd apps/api
rm -rf node_modules
npm install
```

### Solution 3: Check Environment Variables
```bash
cd apps/api
cat .env | grep GEMINI_API_KEY
```

Should show your API key (not empty).

### Solution 4: Try Different Difficulty
If Hard fails, try:
1. Easy → Should work
2. Medium → Should work
3. Hard → If still fails, it's a prompt/model issue

### Solution 5: Reduce Question Count
Instead of 5 questions, try:
- Count: 2 (less load on API)
- Count: 1 (minimal test)

---

## Still Not Working?

### Collect This Information:

1. **Backend logs** (last 20 lines when error occurs)
2. **Browser console errors** (screenshot)
3. **API response** (from Network tab in DevTools)
4. **Model name** (from `llm.service.js`)
5. **SDK version** (from `package.json`)

### Share:
- Error message
- What difficulty level fails
- What topic you're trying
- Whether Easy/Medium work

---

## Expected Behavior

### When Working Correctly:

1. Click "Generate AI Questions"
2. Select "Hard" difficulty
3. Click "Generate 5 Questions"
4. See loading spinner (2-5 seconds)
5. Questions appear with:
   - Complex problem statements
   - Detailed 3-5 step explanations
   - Correct difficulty tag
   - Relevant to selected topic

### Example Hard Question (Maths - GCD & LCM):
```
Question: "Find the GCD of 1234567 and 9876543 using the Euclidean algorithm. 
Show all steps and prove your answer is correct."

Steps:
1. Apply Euclidean algorithm: 9876543 = 1234567 × 8 + 7
2. Continue: 1234567 = 7 × 176366 + 5
3. Continue: 7 = 5 × 1 + 2
4. Continue: 5 = 2 × 2 + 1
5. Final: 2 = 1 × 2 + 0, therefore GCD = 1

Answer: 1
```

This is a genuinely hard problem requiring algorithm knowledge.

---

## Quick Checklist

- [ ] Backend running on port 3001
- [ ] Frontend running on port 5174
- [ ] GEMINI_API_KEY in .env file
- [ ] API key is valid and has quota
- [ ] Internet connection working
- [ ] Browser console shows no errors
- [ ] Backend logs show no errors
- [ ] Model name is correct in code
- [ ] SDK version is compatible

**If all checked, it should work!** ✅
