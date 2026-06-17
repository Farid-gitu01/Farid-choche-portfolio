# Farid Choche Portfolio - Setup Guide

## Quick Start

This premium portfolio is ready to use out of the box with demo data. Visit `http://localhost:3000` to see the full portfolio in action!

## Features

✅ **Hero Section** - Stunning hero with profile image and call-to-action buttons
✅ **About Section** - Biography, stats, and education information
✅ **Skills Section** - Tech skills with progress bars and categories
✅ **Projects Section** - Featured projects with descriptions and tech stacks
✅ **Contact Form** - Working contact form with validation
✅ **Resume Generator** - Generate role-specific PDF resumes
✅ **Admin Dashboard** - Manage portfolio content with Firebase
✅ **Premium Design** - Dark theme with glassmorphism, gradients, and animations
✅ **Mobile Responsive** - Perfect on all devices

## Pages

- **Home** - `/` - Full portfolio view
- **Resume Generator** - `/resume` - Generate role-specific resumes
- **Admin Login** - `/admin/login` - Admin panel login
- **Admin Dashboard** - `/admin/dashboard` - Manage portfolio data

## Using Demo Data

The portfolio comes with demo data and works perfectly without Firebase. All sections display sample information that you can customize.

### Default Demo Content

- **Profile**: Farid Choche, Full Stack Developer
- **Skills**: 10+ sample technologies across Frontend, Backend, and Database categories
- **Projects**: 3 featured projects with descriptions and tech stacks
- **Education**: Sample education entries

## Setting Up Firebase (Optional)

To connect real data from Firebase, follow these steps:

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named "Farid Choche Portfolio"
3. Enable Realtime Database in "North America" region

### 2. Enable Authentication

1. Go to Authentication → Sign-in method
2. Enable Email/Password authentication

### 3. Get Firebase Credentials

1. Go to Project Settings → General
2. Copy your Firebase Web App credentials
3. Create `.env.local` in your project root:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
```

### 4. Set Up Database Structure

In Firebase Realtime Database, create the following structure:

```json
{
  "profile": {
    "name": "Farid Choche",
    "title": "Full Stack Developer",
    "summary": "Your professional summary...",
    "profileImage": "https://..."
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
      "description": "Project description...",
      "technologies": ["React", "Node.js"],
      "link": "https://...",
      "github": "https://...",
      "featured": true
    }
  },
  "education": {
    "edu1": {
      "school": "University Name",
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "year": "2020"
    }
  }
}
```

### 5. Create Admin User

1. Go to Authentication → Users
2. Add a new user with email and password
3. Use these credentials to log in at `/admin/login`

### 6. Update Profile Image

1. Upload your profile image to Firebase Storage
2. Get the public URL
3. Update the `profileImage` field in the `profile` node

## Customizing the Portfolio

### Edit Profile Information

**Without Firebase**: Edit demo data in components (Hero.tsx, About.tsx, etc.)

**With Firebase**: Update values in Firebase Realtime Database

### Update Skills

Add new skills in Firebase Realtime Database under the `skills` node with the structure:
```json
{
  "name": "Skill Name",
  "category": "frontend|backend|database|tools",
  "level": 0-100
}
```

### Add Projects

Add new projects in Firebase under the `projects` node:
```json
{
  "title": "Project Name",
  "description": "Description...",
  "technologies": ["Tech1", "Tech2"],
  "link": "https://live-link",
  "github": "https://github-link",
  "featured": true
}
```

## Contact Form Integration

The contact form currently logs to the server. To enable email notifications:

1. Choose an email service (SendGrid, Nodemailer, etc.)
2. Update `/app/api/contact/route.ts` with your email service integration
3. Add necessary environment variables

## Resume Generator

The resume generator supports these roles:
- Full Stack Developer
- Frontend Developer
- Backend Developer
- Data Analyst

Users can select their role and download a customized PDF resume with their skills and projects.

## Admin Dashboard

Access at `/admin/login` to:
- View profile information
- Manage skills
- Manage projects
- View education history

**Note**: Admin functionality requires Firebase Authentication setup.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel Project Settings:
   - Add all `NEXT_PUBLIC_FIREBASE_*` variables from `.env.local`
4. Deploy!

### Deploy to Other Platforms

The portfolio works on any platform supporting Next.js:
- Netlify
- Railway
- Render
- Your own server

## Color Theme

The portfolio uses a premium dark theme with:
- **Background**: Deep blue (#0a0e27)
- **Primary**: Bright blue (#3b82f6)
- **Secondary**: Indigo (#6366f1)
- **Accent**: Purple (#8b5cf6)

Customize colors in `/app/globals.css`

## Animations

The portfolio uses Framer Motion for smooth animations. Adjust animation timings and effects in component files.

## Performance

- Next.js 16 with Turbopack for fast builds
- Image optimization with Next.js Image component
- CSS animations for smooth transitions
- Firebase Realtime Database for instant updates

## Troubleshooting

### Firebase Connection Issues
- Check that all environment variables are set correctly
- Verify Firebase Realtime Database rules allow public read/write (or set up proper security rules)
- Check browser console for specific error messages

### Contact Form Not Working
- Verify the API route is accessible at `/api/contact`
- Check browser developer tools for request/response errors

### Admin Login Issues
- Ensure Firebase Authentication is enabled
- Verify user exists in Firebase Console
- Check that auth credentials are correct

## Support

For issues or customization needs:
1. Check the code comments (marked with `[v0]` for helpful notes)
2. Review Firebase documentation
3. Check Next.js documentation for framework-specific questions

## License

This portfolio is ready to use and customize for your professional needs.
