# Admin Login - Quick Setup Guide

## What Was Fixed

The admin login system is now **fully functional** with:
- ✅ Working email/password authentication
- ✅ Session persistence (stays logged in after refresh)
- ✅ Protected dashboard (redirects unauthenticated users)
- ✅ Error handling and user-friendly messages
- ✅ Loading states to prevent UI flashing
- ✅ No infinite redirects
- ✅ Production-ready code

## Setup Steps

### 1. Add Firebase Credentials
Create or update `.env.local` with your Firebase project credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
```

**Where to find these:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click ⚙️ Settings → Project settings
4. Copy values from "Your apps" → "Web" section

### 2. Create Admin User
In Firebase Console:
1. Go to **Authentication** → **Users**
2. Click **Add user**
3. Enter:
   - Email: `admin@example.com` (or your email)
   - Password: Strong password (min 6 chars)
4. Click **Create user**

### 3. Test the Login

**Start dev server:**
```bash
npm run dev
```

**Test login:**
1. Go to `http://localhost:3000/admin/login`
2. Enter the email and password you created
3. Click "Sign In"
4. You should be redirected to `/admin/dashboard`

**Test persistence:**
1. Refresh the page (Ctrl+R or Cmd+R)
2. Should stay logged in (session persists)

**Test logout:**
1. Click "Logout" button
2. Should redirect back to login page

## How It Works

### Login Page (`/admin/login`)
- Checks if you're already logged in
- If yes → redirects to dashboard
- If no → shows login form
- After successful login → redirects to dashboard

### Dashboard Page (`/admin/dashboard`)
- Checks if you're authenticated
- If not → redirects to login
- If yes → loads and displays dashboard
- Shows loading spinner during auth check

### Session Persistence
- Firebase stores session in browser local storage
- Session persists across:
  - Page refreshes
  - Tab closing/reopening
  - Browser restart (until you logout)
- Only cleared when you click logout

## Troubleshooting

### "Firebase Auth not initialized"
**Solution:** Check that `.env.local` has all Firebase variables set correctly

### Login page keeps showing loading spinner
**Solution:** 
- Clear browser cache/cookies
- Check Firefox/Chrome DevTools Console for errors
- Verify Firebase credentials are correct

### Can't log in (wrong password error)
**Solution:** 
- Check email is correct
- Reset password in Firebase Console
- Create a new test user

### Get redirected immediately on dashboard
**Solution:**
- Check that user is created in Firebase Authentication
- Clear browser cookies and try again
- Check browser console for errors

### Session doesn't persist after refresh
**Solution:**
- Check browser allows local storage (not in private/incognito)
- Check `.env.local` has `NEXT_PUBLIC_FIREBASE_PROJECT_ID` set
- Try different browser

## What's Changed (Technical)

### Files Updated
1. **lib/firebase-auth.ts**
   - Added `initializePersistence()` to enable session storage
   - Improved error messages
   
2. **components/AdminAuthProvider.tsx**
   - Calls `initializePersistence()` on mount
   - Properly sets up auth state listener

3. **app/admin/login/page.tsx**
   - Checks if already logged in → redirect to dashboard
   - Shows loading state while checking auth
   - Better error handling

4. **app/admin/dashboard/page.tsx**
   - Shows loading spinner during auth check
   - Redirects unauthenticated users to login
   - Prevents blank screens

### What Wasn't Changed
- UI/Design (login form looks the same)
- Database utilities
- Portfolio functionality
- Any other routes

## Security Notes

✅ Passwords are hashed by Firebase  
✅ Sessions use browser local storage  
✅ Unauthenticated users can't access dashboard  
✅ Logout clears all session data  
✅ Works with Firebase security rules  

## Next Steps

After login works:
1. Set up Firebase Realtime Database structure
2. Configure database security rules
3. Add admin dashboard features for editing content
4. Deploy to production

## Questions?

See `ADMIN_LOGIN_FIX.md` for detailed technical documentation.
