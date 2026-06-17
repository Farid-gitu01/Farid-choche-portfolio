# Firebase Integration Guide

## Overview

This portfolio application is fully integrated with Firebase for real-time data management, authentication, and file storage. The application uses:

- **Firebase Realtime Database** - For storing profile, skills, projects, education, and other content
- **Firebase Authentication** - For admin login and dashboard access
- **Firebase Storage** - For uploading and managing resume PDFs and project images

## Setup Instructions

### 1. Firebase Configuration

Your Firebase credentials are stored in `.env.local` (local development) or Vercel environment variables (production).

#### Required Environment Variables

Create a `.env.local` file with your Firebase credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
```

These variables are already pre-filled in `.env.example` with the provided Firebase configuration. Copy them to `.env.local`:

```bash
cp .env.example .env.local
```

### 2. Firebase Realtime Database Structure

Set up your Firebase Realtime Database with the following structure:

```
{
  "profile": {
    "name": "Farid Choche",
    "title": "Full Stack Developer",
    "summary": "Building beautiful, scalable applications and digital solutions.",
    "profileImage": "https://firebasestorage.googleapis.com/..."
  },
  "skills": {
    "skill1": {
      "name": "React",
      "category": "frontend",
      "level": 95
    },
    "skill2": {
      "name": "Next.js",
      "category": "frontend",
      "level": 90
    }
  },
  "projects": {
    "project1": {
      "id": "project1",
      "title": "E-Commerce Platform",
      "description": "Full-stack e-commerce solution with payment processing",
      "technologies": ["Next.js", "React", "Node.js"],
      "image": "https://firebasestorage.googleapis.com/...",
      "link": "https://example.com",
      "github": "https://github.com/..."
    }
  },
  "education": {
    "edu1": {
      "school": "University of Technology",
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "year": "2020"
    }
  },
  "experience": {
    "exp1": {
      "company": "Company Name",
      "position": "Position",
      "duration": "2020-2023",
      "description": "Job responsibilities"
    }
  },
  "certifications": {
    "cert1": {
      "title": "Certification Name",
      "issuer": "Issuer",
      "date": "2021"
    }
  },
  "socialLinks": {
    "github": "https://github.com/...",
    "linkedin": "https://linkedin.com/...",
    "email": "your@email.com"
  },
  "contactInfo": {
    "email": "your@email.com",
    "phone": "+1-234-567-8900",
    "location": "City, Country"
  },
  "resumeTemplates": {
    "template1": {
      "id": "template1",
      "name": "Professional Resume",
      "url": "https://firebasestorage.googleapis.com/..."
    }
  },
  "messages": {
    "msg1": {
      "id": "msg1",
      "name": "John Doe",
      "email": "john@example.com",
      "message": "Hello, I'm interested in your services",
      "timestamp": 1234567890
    }
  }
}
```

### 3. Firebase Authentication Setup

#### Enable Email/Password Authentication

1. Go to Firebase Console → Authentication → Sign-in method
2. Enable "Email/Password" authentication
3. Create an admin user account with your email and a strong password
4. This user can then log in to the admin dashboard at `/admin/login`

#### Admin Access

Only authenticated users can access:
- `/admin/login` - Login page
- `/admin/dashboard` - Admin management dashboard

### 4. Firebase Storage Setup

Create the following folders in Firebase Storage:

```
/resumes/        - Store PDF resume files
/projects/       - Store project images
/profile/        - Store profile images
```

## Usage in Application

### Client-Side Database Operations

The application provides safe database utilities in `lib/firebase-db.ts`:

```typescript
import { db } from '@/lib/firebase-db'

// Read data
const data = await db.read('profile')

// Subscribe to real-time changes
const unsubscribe = db.subscribe('skills', (data) => {
  console.log('Skills updated:', data)
})

// Create/Write data
await db.create('profile', { name: 'John Doe' })

// Update data
await db.update('profile', { name: 'Jane Doe' })

// Delete data
await db.delete('skills/skill1')

// Cleanup subscription
unsubscribe()
```

### Firebase Storage Operations

File upload and download utilities in `lib/firebase-storage.ts`:

```typescript
import { fileStorage } from '@/lib/firebase-storage'

// Upload a file
const downloadURL = await fileStorage.upload(
  'resumes/my-resume.pdf',
  file,
  (progress) => console.log('Upload progress:', progress)
)

// Get download URL
const url = await fileStorage.getDownloadURL('resumes/my-resume.pdf')

// Delete a file
await fileStorage.delete('resumes/my-resume.pdf')
```

### Firebase Authentication Operations

Auth utilities in `lib/firebase-auth.ts`:

```typescript
import { authService } from '@/lib/firebase-auth'

// Sign in
const user = await authService.signIn('email@example.com', 'password123')

// Sign out
await authService.signOut()

// Create new user
const newUser = await authService.createUser('newemail@example.com', 'password123')

// Get current user
const currentUser = authService.getCurrentUser()

// Listen to auth state changes
const unsubscribe = authService.onAuthStateChanged((user) => {
  if (user) {
    console.log('User logged in:', user.email)
  } else {
    console.log('User logged out')
  }
})
```

## Features

### ✅ CRUD Operations

All components support full Create, Read, Update, Delete operations:

- **Read**: Real-time subscriptions to database changes
- **Create**: Add new items to collections
- **Update**: Modify existing items
- **Delete**: Remove items from database

### ✅ Error Handling

- Safe error handling with try-catch blocks
- User-friendly error messages displayed as toasts
- Graceful fallback to demo data when Firebase is unavailable
- No application crashes due to Firebase errors

### ✅ Real-Time Sync

- All components use real-time database subscriptions
- Changes in Firebase console reflect instantly on the website
- Multiple components sync automatically without page reload

### ✅ Authentication

- Email/Password authentication with Firebase Auth
- Secure session management
- Protected admin routes with client-side auth checks
- Automatic redirects for unauthenticated users

### ✅ File Management

- Resume PDF uploads to Firebase Storage
- Project image uploads
- Automatic download URL generation
- File deletion support

### ✅ Demo Data Fallback

- If Firebase is not configured, the app uses demo data
- Useful for development without Firebase setup
- Graceful degradation when Firebase is unavailable

## Admin Dashboard

The admin dashboard at `/admin/dashboard` provides:

1. **Profile Management** - View profile information from Firebase
2. **Skills Tab** - View and manage skills
3. **Projects Tab** - View and manage projects
4. **Real-time Updates** - All data syncs in real-time
5. **Logout** - Sign out functionality

### Authentication Flow

1. User navigates to `/admin/login`
2. Signs in with email and password
3. Firebase authentication validates credentials
4. On success, redirects to `/admin/dashboard`
5. If not authenticated, dashboard redirects back to login

## Components Using Firebase

### Pages
- `app/admin/login/page.tsx` - Admin login with Firebase Auth
- `app/admin/dashboard/page.tsx` - Admin management dashboard
- `app/resume/page.tsx` - Resume viewer with Firebase data

### Components
- `components/Hero.tsx` - Fetches profile data from Firebase
- `components/About.tsx` - Loads education data
- `components/Skills.tsx` - Displays skills from Firebase
- `components/Projects.tsx` - Shows projects from Firebase

## Troubleshooting

### Firebase not connecting?

1. Check `.env.local` has all required Firebase variables
2. Verify credentials are correct in Firebase Console
3. Check browser console for error messages
4. Ensure Firebase project has Realtime Database enabled
5. Verify Firebase rules allow read/write access

### Authentication not working?

1. Enable Email/Password in Firebase Authentication
2. Create an admin user account
3. Check that the email/password are correct
4. Clear browser cookies and try again

### Real-time updates not syncing?

1. Check Firebase database rules allow read access
2. Verify data structure matches expected format
3. Check browser console for subscription errors
4. Restart the development server

### File uploads failing?

1. Enable Firebase Storage in your Firebase project
2. Update Storage security rules to allow uploads
3. Ensure file size is within limits
4. Check browser console for upload errors

## Security Rules

### Firebase Realtime Database Rules

```json
{
  "rules": {
    ".read": true,
    ".write": "auth != null",
    "profile": {
      ".write": "auth != null"
    },
    "skills": {
      ".write": "auth != null"
    },
    "projects": {
      ".write": "auth != null"
    },
    "education": {
      ".write": "auth != null"
    }
  }
}
```

### Firebase Storage Rules

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

## Production Deployment

When deploying to production:

1. Set environment variables in Vercel:
   - Go to Project Settings → Environment Variables
   - Add all `NEXT_PUBLIC_FIREBASE_*` variables
   - These are public and safe to expose in frontend code

2. Enable Firebase production rules:
   - Update security rules in Firebase Console
   - Ensure only authenticated users can write

3. Test authentication flow:
   - Verify admin login works
   - Test database operations
   - Verify file uploads work

4. Monitor Firebase usage:
   - Check Firebase Console for errors
   - Monitor database read/write operations
   - Track storage usage

## Next Steps

1. **Add more data**: Populate Firebase Realtime Database with your content
2. **Customize fields**: Add new fields to database collections as needed
3. **Upload files**: Use admin dashboard to manage files
4. **Set security rules**: Implement proper Firebase security rules
5. **Monitor performance**: Use Firebase Console to monitor usage

## Support

For issues with Firebase integration, refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com)
- [Firebase SDK Reference](https://firebase.google.com/docs/reference)
