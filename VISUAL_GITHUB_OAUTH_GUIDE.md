# Visual Guide: GitHub OAuth Setup

## 📸 Step-by-Step with Screenshots

### Step 1: Create GitHub OAuth App

1. **Go to GitHub Settings**
   - URL: https://github.com/settings/developers
   - Click **"OAuth Apps"** in left sidebar
   - Click **"New OAuth App"** button

2. **Fill in Application Details**
   ```
   Application name: LevelUpEducation
   Homepage URL: http://localhost:5174
   Application description: (optional) Educational practice platform
   Authorization callback URL: http://localhost:3001/api/auth/github/callback
   ```

3. **Register Application**
   - Click **"Register application"**
   - You'll see your **Client ID** (copy this!)
   - Click **"Generate a new client secret"**
   - Copy the **Client Secret** (you won't see it again!)

### Step 2: Update Backend .env

Open `apps/api/.env` in your editor and add:

```env
# GitHub OAuth
GITHUB_CLIENT_ID=Iv1.a1b2c3d4e5f6g7h8
GITHUB_CLIENT_SECRET=1234567890abcdef1234567890abcdef12345678

# URLs
API_URL=http://localhost:3001
FRONTEND_URL=http://localhost:5174
```

**Important**: Replace with your actual credentials!

### Step 3: Run Database Migration

Open terminal in project root:

```bash
cd apps/api
npx prisma migrate dev --name add-github-oauth
```

**Expected output**:
```
✔ Generated Prisma Client
✔ Applied migration: 20260505_add_github_oauth
```

### Step 4: Restart Development Servers

```bash
# Stop current servers (Ctrl+C in the terminal running npm run dev)
# Then restart from project root:
npm run dev
```

**Expected output**:
```
[api] 🚀 LevelUpEducation API running on http://localhost:3001
[web] ➜  Local:   http://localhost:5174/
```

---

## 🎨 What You'll See

### Login Page (Before):
```
┌────────────────────────────────────┐
│  Welcome back                      │
│  Sign in to continue               │
│                                    │
│  Email: [________________]         │
│  Password: [________________]      │
│  [Sign In]                         │
│                                    │
│  Don't have an account? Sign up    │
└────────────────────────────────────┘
```

### Login Page (After):
```
┌────────────────────────────────────┐
│  Welcome back                      │
│  Sign in to continue               │
│                                    │
│  [🐙 Continue with GitHub]         │
│                                    │
│  ─────────── or ───────────        │
│                                    │
│  Email: [________________]         │
│  Password: [________________]      │
│  [Sign In]                         │
│                                    │
│  Don't have an account? Sign up    │
└────────────────────────────────────┘
```

### Navigation Bar (Before):
```
LevelUpEducation  |  Docs  |  GitHub  |  [Login]
                              ^^^^^^
                         (opens github.com)
```

### Navigation Bar (After):
```
LevelUpEducation  |  Docs  |  [Login]
                         (GitHub link removed)
```

---

## 🧪 Testing Flow

### Test 1: First Time GitHub Login

1. **Click "Continue with GitHub"**
   ```
   Browser redirects to:
   https://github.com/login/oauth/authorize?client_id=...
   ```

2. **GitHub Authorization Page**
   ```
   ┌────────────────────────────────────┐
   │  Authorize LevelUpEducation        │
   │                                    │
   │  This application will be able to: │
   │  ✓ Read your user profile          │
   │  ✓ Read your email addresses       │
   │                                    │
   │  [Authorize LevelUpEducation]      │
   └────────────────────────────────────┘
   ```

3. **After Authorization**
   ```
   → Redirects to: http://localhost:3001/api/auth/github/callback?code=...
   → Backend processes
   → Redirects to: http://localhost:5174/auth/callback?accessToken=...&refreshToken=...
   → Frontend stores tokens
   → Redirects to: http://localhost:5174/learn
   ```

4. **You're Logged In!**
   ```
   Top-right corner shows: [👤 YourGitHubName]
   ```

### Test 2: Subsequent Logins

1. **Click "Continue with GitHub"**
2. **Instant redirect** (no authorization needed)
3. **Logged in immediately**

---

## 🔍 Verification Checklist

After setup, verify:

- [ ] Login page shows "Continue with GitHub" button
- [ ] Button has GitHub icon
- [ ] Clicking button redirects to GitHub
- [ ] After authorizing, you're logged in
- [ ] Your GitHub name appears in top-right
- [ ] Dashboard shows your profile
- [ ] Can log out and log back in with GitHub
- [ ] Email/password login still works

---

## 🎯 User Experience

### For New Users:
1. Click "Continue with GitHub"
2. Authorize on GitHub (one time)
3. Automatically logged in
4. Account created with GitHub email and name

### For Existing Users (Same Email):
1. Click "Continue with GitHub"
2. GitHub account linked to existing account
3. Can now use either method to log in

### For Returning GitHub Users:
1. Click "Continue with GitHub"
2. Instantly logged in (no authorization needed)

---

## 📊 Database Changes

### Before:
```sql
users table:
- id
- email
- password
- name
- role
- created_at
- updated_at
```

### After:
```sql
users table:
- id
- email
- password (empty for OAuth users)
- name
- role
- github_id (NEW - unique)
- avatar_url (NEW - profile picture)
- created_at
- updated_at
```

---

## 🚨 Common Issues & Solutions

### Issue 1: "GitHub OAuth is not configured"
**What you see**: Error message on login page
**Solution**: 
```bash
# Check if .env has GitHub credentials
cat apps/api/.env | grep GITHUB
# Should show:
# GITHUB_CLIENT_ID=...
# GITHUB_CLIENT_SECRET=...
```

### Issue 2: "Callback URL mismatch"
**What you see**: GitHub error page
**Solution**: 
- Go to GitHub OAuth app settings
- Verify callback URL is exactly:
  `http://localhost:3001/api/auth/github/callback`
- No trailing slash!

### Issue 3: "No verified email"
**What you see**: Redirected to login with error
**Solution**:
- Go to: https://github.com/settings/emails
- Verify at least one email
- Make sure one is set as primary

### Issue 4: Database error
**What you see**: Backend crashes with "column github_id does not exist"
**Solution**:
```bash
cd apps/api
npx prisma migrate dev --name add-github-oauth
```

---

## 🎉 Success!

When everything works:

1. ✅ Login page has GitHub button
2. ✅ Clicking redirects to GitHub
3. ✅ After authorizing, you're logged in
4. ✅ Your name appears in navigation
5. ✅ Can access all features
6. ✅ Can log out and back in

**Your GitHub OAuth is fully functional!** 🚀

---

## 📝 Next Steps (Optional)

### Add GitHub Avatar Display:
The `avatar_url` is already stored! You can display it:
```tsx
{user?.avatarUrl && (
  <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
)}
```

### Add More OAuth Providers:
Follow the same pattern for:
- Google OAuth
- Microsoft OAuth
- Twitter OAuth

### Production Deployment:
1. Create production GitHub OAuth app
2. Update callback URL to production domain
3. Update .env with production credentials

---

**Everything is ready! Just follow the 4 steps and test it!** ✨
