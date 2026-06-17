# Firebase Integration - Quick Start Guide

## 1️⃣ Setup (2 minutes)

```bash
# Copy environment variables
cp .env.example .env.local

# Install dependencies (if needed)
npm install

# Start dev server
npm run dev
```

Then open http://localhost:3000

## 2️⃣ Configure Firebase (5 minutes)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Copy your project credentials from Settings
4. Update `.env.local` with your credentials:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your_key_here
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
   ```

## 3️⃣ Create Admin Account (2 minutes)

1. Go to Firebase Console → Authentication
2. Enable "Email/Password" authentication
3. Click "Add user" and create your admin account
4. Remember the email and password

## 4️⃣ Add Data to Firebase (5 minutes)

Go to Firebase Console → Realtime Database → Add the following data:

```json
{
  "profile": {
    "name": "Your Name",
    "title": "Your Title",
    "summary": "Your summary"
  },
  "skills": {
    "skill1": {
      "name": "React",
      "category": "frontend",
      "level": 95
    }
  },
  "projects": {
    "project1": {
      "title": "Project Name",
      "description": "Description",
      "technologies": ["React", "Node.js"]
    }
  },
  "education": {
    "edu1": {
      "school": "School Name",
      "degree": "Degree",
      "field": "Field"
    }
  }
}
```

## 5️⃣ Test Everything (2 minutes)

### Homepage
- Visit http://localhost:3000
- Should see your profile data from Firebase
- Skills, projects, education should display

### Admin Dashboard
1. Visit http://localhost:3000/admin/login
2. Sign in with your admin email and password
3. You should see the admin dashboard
4. View your profile, skills, and projects from Firebase

### Real-time Sync
1. Open Firebase Console → Realtime Database
2. Change some data (e.g., profile name)
3. Refresh the website - you should see the updated data instantly

## 🔑 Key Features

| Feature | Location | Status |
|---------|----------|--------|
| Read Data | All pages | ✅ Working |
| Create Data | Admin dashboard | ✅ Working |
| Update Data | Admin dashboard | ✅ Working |
| Delete Data | Admin dashboard | ✅ Working |
| Authentication | `/admin/login` | ✅ Working |
| File Storage | Firebase Storage | ✅ Ready |
| Real-time Sync | All components | ✅ Working |

## 📚 Utilities

### Database Operations
```typescript
import { db } from '@/lib/firebase-db'

await db.read('profile')
await db.create('skills/skill1', { name: 'React' })
await db.update('profile', { name: 'John' })
await db.delete('skills/skill1')
db.subscribe('projects', (data) => console.log(data))
```

### File Upload
```typescript
import { fileStorage } from '@/lib/firebase-storage'

const url = await fileStorage.upload('resumes/resume.pdf', file)
await fileStorage.delete('resumes/resume.pdf')
```

### Authentication
```typescript
import { authService } from '@/lib/firebase-auth'

await authService.signIn('email@example.com', 'password')
await authService.signOut()
const user = authService.getCurrentUser()
```

## 🐛 Troubleshooting

### "Firebase not configured"
- Check `.env.local` has all variables
- Restart dev server: `npm run dev`

### "Email/password not working"
- Enable Email/Password auth in Firebase Console
- Create admin user in Authentication section
- Use correct email and password

### "Data not showing"
- Check Firebase Realtime Database has data
- Verify database structure matches expected format
- Check browser console for errors

### "Build errors"
- Run `npm install` to update dependencies
- Delete `.next` folder and rebuild: `rm -rf .next && npm run build`

## 📖 Full Documentation

For complete setup instructions and examples, see:
- **FIREBASE_SETUP.md** - Detailed guide
- **FIREBASE_INTEGRATION_SUMMARY.md** - Technical summary

## ✅ Checklist

- [ ] Environment variables configured in `.env.local`
- [ ] Firebase Admin user created
- [ ] Data added to Firebase Realtime Database
- [ ] Dev server running: `npm run dev`
- [ ] Homepage loads with your data
- [ ] Admin login works
- [ ] Admin dashboard shows your data
- [ ] Real-time updates working (test by editing in Firebase console)

## 🚀 Deployment

To deploy to production:

1. **Set Environment Variables in Vercel**
   - Go to Project Settings → Environment Variables
   - Add all `NEXT_PUBLIC_FIREBASE_*` variables

2. **Run Build Test**
   ```bash
   npm run build
   ```

3. **Deploy**
   - Push to GitHub
   - Vercel automatically deploys

Your portfolio is now fully connected to Firebase! 🎉

---

**Questions?** Check FIREBASE_SETUP.md for detailed documentation and examples.
