# GitHub OAuth Setup Guide

## ✅ What Was Added

GitHub OAuth authentication has been integrated into LevelUpEducation! Users can now sign up and log in using their GitHub accounts.

---

## 🎯 Features

1. **"Continue with GitHub" button** on login page
2. **Automatic account creation** for new GitHub users
3. **Account linking** for existing users
4. **Seamless authentication** flow
5. **No password required** for OAuth users

---

## 🔧 Setup Instructions

### Step 1: Create GitHub OAuth App

1. Go to: https://github.com/settings/developers
2. Click **"New OAuth App"**
3. Fill in the details:
   - **Application name**: LevelUpEducation
   - **Homepage URL**: `http://localhost:5174`
   - **Authorization callback URL**: `http://localhost:3001/api/auth/github/callback`
4. Click **"Register application"**
5. Copy the **Client ID**
6. Click **"Generate a new client secret"** and copy it

### Step 2: Update Backend Environment Variables

Edit `apps/api/.env` and add:

```env
# GitHub OAuth
GITHUB_CLIENT_ID=your_client_id_here
GITHUB_CLIENT_SECRET=your_client_secret_here

# URLs (should already be set)
API_URL=http://localhost:3001
FRONTEND_URL=http://localhost:5174
```

### Step 3: Update Database Schema

Run the Prisma migration to add GitHub OAuth fields:

```bash
cd apps/api
npx prisma migrate dev --name add-github-oauth
```

This adds:
- `github_id` field to User model
- `avatar_url` field to User model

### Step 4: Restart Servers

```bash
# Stop current servers (Ctrl+C)
# Then restart:
npm run dev
```

---

## 🧪 Testing

### Test 1: Sign Up with GitHub
1. Go to: http://localhost:5174/login
2. Click **"Continue with GitHub"**
3. Authorize the app on GitHub
4. You should be redirected back and logged in
5. Check dashboard - your GitHub name should appear

### Test 2: Link Existing Account
1. Create an account with email/password
2. Log out
3. Click **"Continue with GitHub"** using the same email
4. Your GitHub account will be linked to existing account

### Test 3: Sign In with GitHub
1. After signing up with GitHub once
2. Log out
3. Click **"Continue with GitHub"** again
4. Should log in instantly without creating new account

---

## 🔍 How It Works

### Backend Flow:

1. **User clicks "Continue with GitHub"**
   - Frontend redirects to: `http://localhost:3001/api/auth/github`

2. **Backend redirects to GitHub**
   - GitHub OAuth authorization page opens
   - User authorizes the app

3. **GitHub redirects back to backend**
   - Callback URL: `http://localhost:3001/api/auth/github/callback?code=...`
   - Backend exchanges code for access token

4. **Backend fetches user info**
   - Gets user profile from GitHub API
   - Gets verified email from GitHub API

5. **Backend creates/updates user**
   - If email doesn't exist: Create new user
   - If email exists but no GitHub ID: Link GitHub account
   - If GitHub ID exists: Log in existing user

6. **Backend generates JWT tokens**
   - Creates access token and refresh token
   - Redirects to frontend with tokens

7. **Frontend stores tokens**
   - Callback page receives tokens from URL
   - Stores in localStorage
   - Fetches user profile
   - Redirects to /learn

### Database Changes:

```prisma
model User {
  // ... existing fields
  githubId  String?  @unique @map("github_id")
  avatarUrl String?  @map("avatar_url")
}
```

---

## 📁 Files Modified/Created

### Backend (5 files):
1. `apps/api/src/controllers/oauth.controller.js` - **NEW** - GitHub OAuth logic
2. `apps/api/src/routes/auth.routes.js` - Added GitHub routes
3. `apps/api/src/config/env.js` - Added GitHub env vars
4. `apps/api/prisma/schema.prisma` - Added GitHub fields
5. `apps/api/.env.example` - Added GitHub config example

### Frontend (5 files):
1. `apps/web/src/pages/login.tsx` - Added GitHub button
2. `apps/web/src/pages/auth-callback.tsx` - **NEW** - OAuth callback handler
3. `apps/web/src/state/auth.tsx` - Added setTokens method
4. `apps/web/src/App.tsx` - Added callback route
5. `apps/web/src/components/layout/app-topbar.tsx` - Removed GitHub link

---

## 🚨 Troubleshooting

### Error: "GitHub OAuth is not configured"
**Solution**: Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to `apps/api/.env`

### Error: "No verified email found"
**Solution**: 
1. Go to GitHub settings
2. Verify your email address
3. Make sure at least one email is set as primary

### Error: "OAuth failed"
**Causes**:
- Invalid client ID or secret
- Wrong callback URL in GitHub app settings
- Network issues

**Solution**:
1. Check GitHub app settings match exactly:
   - Callback URL: `http://localhost:3001/api/auth/github/callback`
2. Verify credentials in .env file
3. Check backend logs for detailed error

### Database Error: "Column 'github_id' does not exist"
**Solution**: Run the migration:
```bash
cd apps/api
npx prisma migrate dev --name add-github-oauth
```

---

## 🔒 Security Notes

1. **Client Secret**: Never commit to Git (already in .gitignore)
2. **HTTPS Required**: For production, use HTTPS URLs
3. **Callback URL**: Must match exactly in GitHub settings
4. **Email Verification**: Only verified GitHub emails are accepted

---

## 🌐 Production Setup

For production deployment:

1. **Update GitHub OAuth App**:
   - Homepage URL: `https://yourdomain.com`
   - Callback URL: `https://api.yourdomain.com/api/auth/github/callback`

2. **Update Environment Variables**:
   ```env
   API_URL=https://api.yourdomain.com
   FRONTEND_URL=https://yourdomain.com
   ```

3. **Use HTTPS**: GitHub OAuth requires HTTPS in production

---

## ✅ Success Criteria

Everything is working if:
1. ✅ "Continue with GitHub" button appears on login page
2. ✅ Clicking it redirects to GitHub authorization
3. ✅ After authorizing, user is logged in
4. ✅ User's GitHub name appears in dashboard
5. ✅ Can log out and log back in with GitHub

---

## 📝 Notes

- **No password required**: OAuth users don't need a password
- **Account linking**: If email matches, GitHub account is linked
- **Avatar support**: GitHub profile picture URL is stored (can be used later)
- **Existing features**: Email/password login still works normally

---

**Ready to test! Set up your GitHub OAuth app and try it out!** 🚀
