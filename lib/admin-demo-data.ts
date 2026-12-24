import type {
  EnglishRecordingItem,
  EnglishTopicItem,
  LearningPathEntry,
  ProgressEntry,
  SocialAccountEntry,
  SocialPostEntry,
  TechStackEntry,
  WorkingProjectItem,
} from '@/lib/growth-data'
import type {
  CertificationItem,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillItem,
} from '@/lib/portfolio-data'
import type {
  LearnerDailyTarget,
  LearnerMilestone,
  LearnerPath,
} from '@/lib/learner-data'
import type { ContactMessageRecord } from '@/components/admin/AnalyticsCharts'

export interface AdminActivityEvent {
  id: string
  kind: 'inquiry' | 'project' | 'learning' | 'social' | 'skill'
  title: string
  detail: string
  timestamp: string
  targetTab: string
}

export type LearnerReadStatus = 'ready' | 'rules_pending' | 'empty' | 'demo'

export interface AdminOverviewDataset {
  profile: ProfileData
  projects: ProjectItem[]
  workingProjects: WorkingProjectItem[]
  skills: SkillItem[]
  techStackItems: TechStackEntry[]
  experience: ExperienceItem[]
  certifications: CertificationItem[]
  progressItems: ProgressEntry[]
  learningPaths: LearningPathEntry[]
  englishTopics: EnglishTopicItem[]
  englishRecordings: EnglishRecordingItem[]
  socialAccounts: SocialAccountEntry[]
  socialPosts: SocialPostEntry[]
  messages: ContactMessageRecord[]
  analyticsRaw: unknown
  activityFeed: AdminActivityEvent[]
  learnerGoals: LearnerMilestone[]
  learnerDailyTargets: LearnerDailyTarget[]
  learnerPaths: LearnerPath[]
  learnerReadStatus: LearnerReadStatus
}

function relativeDateKey(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)
  return d.toISOString().slice(0, 10)
}

function relativeTimestamp(hoursAgo: number): string {
  const d = new Date(Date.now() - hoursAgo * 60 * 60 * 1000)
  return d.toISOString()
}

export function createDemoAnalyticsRaw(): { daily: Record<string, number> } {
  const sampleCounts = [42, 58, 51, 74, 69, 63, 88, 95, 84, 112, 106, 129, 141, 158]
  const daily: Record<string, number> = {}
  sampleCounts.forEach((count, idx) => {
    const daysAgo = sampleCounts.length - 1 - idx
    daily[relativeDateKey(daysAgo)] = count
  })
  return { daily }
}

function relativeDateOffset(deltaDays: number): string {
  const d = new Date(Date.now() + deltaDays * 24 * 60 * 60 * 1000)
  return d.toISOString().slice(0, 10)
}

/**
 * Ephemeral frontend-only demo dataset for Admin Dashboard UI previews.
 * Never written to Firebase Realtime Database or sent to backend APIs,
 * and never imported by public portfolio routes.
 */
export function buildAdminDemoData(): AdminOverviewDataset {
  const analyticsRaw = createDemoAnalyticsRaw()
  return {
  profile: {
    name: 'Farid Choche',
    title: 'Full-Stack Developer & UI Engineer',
    location: 'Pune, India',
    email: 'demo-preview@portfolio.local',
  },
  projects: [
    {
      id: 'demo_proj_1',
      title: 'DevPulse SaaS Analytics Workspace',
      description:
        'Multi-tenant telemetry dashboard with real-time event streaming, RBAC, and dark-mode data visualizations.',
      technologies: ['Next.js 16', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Framer Motion'],
      link: 'https://example.com/devpulse',
      github: 'https://github.com/example/devpulse',
      featured: true,
    },
    {
      id: 'demo_proj_2',
      title: 'CloudCart Headless Storefront',
      description:
        'High-conversion storefront with server actions, optimistic cart state, and Stripe checkout integration.',
      technologies: ['React 19', 'Node.js', 'Express', 'MongoDB', 'Redis'],
      link: 'https://example.com/cloudcart',
      github: 'https://github.com/example/cloudcart',
      featured: true,
    },
    {
      id: 'demo_proj_3',
      title: 'CodeMentor Collaborative Reviewer',
      description:
        'Real-time PR checklist and inline diff annotation tool built for engineering study groups.',
      technologies: ['TypeScript', 'WebSockets', 'PostgreSQL', 'Docker'],
      link: 'https://example.com/codementor',
      github: 'https://github.com/example/codementor',
      featured: false,
    },
    {
      id: 'demo_proj_4',
      title: 'RouteOpt Logistics Tracker',
      description:
        'Fleet dispatch board featuring live SLA status indicators and automated delay notifications.',
      technologies: ['React', 'Next.js', 'REST APIs', 'Tailwind CSS'],
      link: 'https://example.com/routeopt',
      github: 'https://github.com/example/routeopt',
      featured: false,
    },
    {
      id: 'demo_proj_5',
      title: 'ATS Smart Resume Engine',
      description:
        'Role-aware resume composer generating clean, ATS-friendly PDF exports dynamically.',
      technologies: ['Next.js', 'jsPDF', 'TypeScript', 'Firebase'],
      link: 'https://example.com/ats-resume',
      github: 'https://github.com/example/ats-resume',
      featured: true,
    },
  ],
  workingProjects: [
    {
      id: 'demo_wp_1',
      category: 'product_service',
      title: 'FinLedger Invoice Automation',
      description: 'Automated GST invoice generator and client payment tracker for small agencies.',
      technologies: ['Next.js', 'Node.js', 'MongoDB'],
      status: 'In Progress',
      featured: true,
      isPublic: true,
      order: 1,
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-19T14:20:00Z',
    },
    {
      id: 'demo_wp_2',
      category: 'landing_page',
      title: 'Apex Architecture Studio Landing',
      description: 'Editorial portfolio landing page with smooth scroll reveals and inquiry flow.',
      technologies: ['React', 'Tailwind CSS', 'Framer Motion'],
      status: 'Completed',
      featured: true,
      isPublic: true,
      order: 2,
      createdAt: '2026-11-18T09:00:00Z',
      updatedAt: '2026-12-15T16:45:00Z',
    },
    {
      id: 'demo_wp_3',
      category: 'product_service',
      title: 'PulseCheck Uptime Monitor',
      description: 'Lightweight webhook uptime checker with incident timelines.',
      technologies: ['TypeScript', 'Express', 'Webhooks'],
      status: 'Maintained',
      featured: false,
      isPublic: true,
      order: 3,
      createdAt: '2026-11-05T11:30:00Z',
      updatedAt: '2026-12-12T08:15:00Z',
    },
  ],
  skills: [
    { id: 'ds_1', name: 'React & Next.js', category: 'frontend', level: 92 },
    { id: 'ds_2', name: 'TypeScript', category: 'frontend', level: 90 },
    { id: 'ds_3', name: 'Tailwind CSS', category: 'frontend', level: 94 },
    { id: 'ds_4', name: 'Node.js & Express', category: 'backend', level: 85 },
    { id: 'ds_5', name: 'MongoDB & Firebase', category: 'database', level: 86 },
    { id: 'ds_6', name: 'Framer Motion', category: 'frontend', level: 84 },
    { id: 'ds_7', name: 'C++ & DSA', category: 'cs', level: 82 },
    { id: 'ds_8', name: 'REST API Design', category: 'backend', level: 88 },
  ],
  techStackItems: [
    {
      id: 'dts_1',
      name: 'Next.js 16 App Router',
      category: 'frontend',
      description: 'Server & client components, routing, metadata APIs, and optimization.',
      learningNotes: 'Demo note',
      level: 'Proficient',
      status: 'Completed',
      resources: [],
      isPublic: true,
      order: 1,
      createdAt: '2026-11-01T10:00:00Z',
      updatedAt: '2026-12-18T11:00:00Z',
    },
    {
      id: 'dts_2',
      name: 'Node.js & Express 5',
      category: 'backend',
      description: 'Middleware pipelines, JWT auth, rate limiting, and error handling.',
      learningNotes: 'Demo note',
      level: 'Advanced',
      status: 'Practiced',
      resources: [],
      isPublic: true,
      order: 2,
      createdAt: '2026-11-10T10:00:00Z',
      updatedAt: '2026-12-17T10:00:00Z',
    },
    {
      id: 'dts_3',
      name: 'MongoDB & Aggregation',
      category: 'database',
      description: 'Schema modeling, indexing, and aggregation pipelines.',
      learningNotes: 'Demo note',
      level: 'Intermediate',
      status: 'Currently Learning',
      resources: [],
      isPublic: true,
      order: 3,
      createdAt: '2026-11-14T10:00:00Z',
      updatedAt: '2026-12-16T10:00:00Z',
    },
    {
      id: 'dts_4',
      name: 'Operating Systems & DBMS',
      category: 'cs_fundamentals',
      description: 'Processes, deadlocks, normalization, ACID, and query plans.',
      learningNotes: 'Demo note',
      level: 'Intermediate',
      status: 'Practiced',
      resources: [],
      isPublic: true,
      order: 4,
      createdAt: '2026-11-20T10:00:00Z',
      updatedAt: '2026-12-15T10:00:00Z',
    },
    {
      id: 'dts_5',
      name: 'TypeScript Generics',
      category: 'frontend',
      description: 'Strict type narrowing, utility types, and discriminated unions.',
      learningNotes: 'Demo note',
      level: 'Advanced',
      status: 'Completed',
      resources: [],
      isPublic: true,
      order: 5,
      createdAt: '2026-11-22T10:00:00Z',
      updatedAt: '2026-12-14T10:00:00Z',
    },
    {
      id: 'dts_6',
      name: 'Firebase Security & RTDB',
      category: 'database',
      description: 'Rule isolation, custom claims, and real-time listeners.',
      learningNotes: 'Demo note',
      level: 'Advanced',
      status: 'Completed',
      resources: [],
      isPublic: true,
      order: 6,
      createdAt: '2026-11-25T10:00:00Z',
      updatedAt: '2026-12-19T10:00:00Z',
    },
  ],
  experience: [
    {
      id: 'de_1',
      role: 'Frontend Developer Intern',
      company: 'PixelForge Labs',
      duration: 'Jun 2026 – Nov 2026',
      description: 'Shipped accessible React components and cut dashboard bundle overhead.',
      category: 'frontend',
    },
    {
      id: 'de_2',
      role: 'Freelance Web Developer',
      company: 'Independent Studio',
      duration: 'Jan 2026 – May 2026',
      description: 'Delivered custom landing pages and admin CMS workflows for local startups.',
      category: 'fullstack',
    },
  ],
  certifications: [
    {
      id: 'dc_1',
      title: 'Meta Front-End Developer Certificate',
      issuer: 'Coursera',
      year: '2026',
    },
    {
      id: 'dc_2',
      title: 'Full-Stack Web Engineering',
      issuer: 'freeCodeCamp',
      year: '2026',
    },
  ],
  progressItems: [
    {
      id: 'dp_1',
      technology: 'Next.js',
      category: 'Frontend',
      taskTitle: 'App Router Streaming & Suspense Patterns',
      description: 'Implement granular loading boundaries and route prefetching.',
      learningObjectives: ['Reduce TTFB', 'Handle partial failures cleanly'],
      toUnderstand: 'React Server Components serialization boundaries',
      difficulty: 'Medium',
      startDate: '2026-12-01',
      targetDate: '2026-12-22',
      progressPct: 100,
      status: 'Completed',
      skillLevel: 'Advanced',
      isPublic: true,
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-18T17:30:00Z',
    },
    {
      id: 'dp_2',
      technology: 'MongoDB',
      category: 'Database',
      taskTitle: 'Indexing Strategies & Query Profiling',
      description: 'Benchmark compound indexes across 100k sample documents.',
      learningObjectives: ['Explain() plans', 'Covered queries'],
      toUnderstand: 'ESR rule for compound index order',
      difficulty: 'Hard',
      startDate: '2026-12-08',
      targetDate: '2026-12-28',
      progressPct: 72,
      status: 'Practicing',
      skillLevel: 'Intermediate',
      isPublic: true,
      createdAt: '2026-12-08T09:00:00Z',
      updatedAt: '2026-12-19T18:10:00Z',
    },
    {
      id: 'dp_3',
      technology: 'Express.js',
      category: 'Backend',
      taskTitle: 'JWT Refresh Token Rotation & RBAC',
      description: 'Build stateless access + HttpOnly refresh token middleware.',
      learningObjectives: ['Token revocation list', 'Role guard middleware'],
      toUnderstand: 'CSRF mitigation alongside SameSite cookies',
      difficulty: 'Medium',
      startDate: '2026-12-10',
      targetDate: '2026-12-26',
      progressPct: 55,
      status: 'In Progress',
      skillLevel: 'Intermediate',
      isPublic: true,
      createdAt: '2026-12-10T11:00:00Z',
      updatedAt: '2026-12-19T11:45:00Z',
    },
    {
      id: 'dp_4',
      technology: 'DSA (C++)',
      category: 'Algorithms',
      taskTitle: 'Dynamic Programming on Trees & Graphs',
      description: 'Solve 20 curated medium-hard DP problems with memoization.',
      learningObjectives: ['State transitions', 'Space optimization'],
      toUnderstand: 'Rerooting DP technique',
      difficulty: 'Hard',
      startDate: '2026-12-12',
      targetDate: '2027-01-05',
      progressPct: 40,
      status: 'Learning',
      skillLevel: 'Intermediate',
      isPublic: true,
      createdAt: '2026-12-12T14:00:00Z',
      updatedAt: '2026-12-20T09:00:00Z',
    },
    {
      id: 'dp_5',
      technology: 'Framer Motion',
      category: 'UI/UX',
      taskTitle: 'Accessible Micro-Interactions & Layout Transitions',
      description: 'Ensure prefers-reduced-motion compliance across dashboard views.',
      learningObjectives: ['AnimatePresence', 'Spring physics tuning'],
      toUnderstand: 'Shared layoutId transitions without layout shift',
      difficulty: 'Easy',
      startDate: '2026-12-03',
      targetDate: '2026-12-16',
      progressPct: 100,
      status: 'Completed',
      skillLevel: 'Advanced',
      isPublic: true,
      createdAt: '2026-12-03T10:00:00Z',
      updatedAt: '2026-12-16T15:00:00Z',
    },
  ],
  learningPaths: [
    {
      id: 'dlp_1',
      subject: 'MERN / Full-Stack Engineering',
      description: 'End-to-end production JavaScript stack from React 19 to MongoDB clusters.',
      objectives: ['Frontend mastery', 'Scalable APIs'],
      syllabusSummary: 'React, Next.js, Node.js, Express, MongoDB',
      prerequisites: ['HTML/CSS', 'ES6+'],
      difficulty: 'Hard',
      targetDate: '2027-02-01',
      isPublic: true,
      started: true,
      createdAt: '2026-10-15T10:00:00Z',
      updatedAt: '2026-12-19T12:00:00Z',
      modules: {
        m1: {
          id: 'm1',
          title: 'Modern React & Next.js',
          order: 1,
          topics: {
            t1: { id: 't1', title: 'Server Components', order: 1, completed: true, privateNotes: '', tasks: {}, resources: [] },
            t2: { id: 't2', title: 'Hooks & State Machines', order: 2, completed: true, privateNotes: '', tasks: {}, resources: [] },
            t3: { id: 't3', title: 'Streaming SSR', order: 3, completed: true, privateNotes: '', tasks: {}, resources: [] },
            t4: { id: 't4', title: 'Caching & Revalidation', order: 4, completed: false, privateNotes: '', tasks: {}, resources: [] },
          },
        },
        m2: {
          id: 'm2',
          title: 'Node, Express & MongoDB',
          order: 2,
          topics: {
            t5: { id: 't5', title: 'Event Loop & Streams', order: 1, completed: true, privateNotes: '', tasks: {}, resources: [] },
            t6: { id: 't6', title: 'REST Validation & Auth', order: 2, completed: false, privateNotes: '', tasks: {}, resources: [] },
          },
        },
      },
    },
    {
      id: 'dlp_2',
      subject: 'DSA with C++ & Problem Solving',
      description: 'Structured 90-day interview readiness track.',
      objectives: ['Clean C++ STL usage', 'Optimal complexity analysis'],
      syllabusSummary: 'Arrays, Trees, Graphs, Dynamic Programming',
      prerequisites: ['C++ basics'],
      difficulty: 'Hard',
      targetDate: '2027-03-01',
      isPublic: true,
      started: true,
      createdAt: '2026-11-01T10:00:00Z',
      updatedAt: '2026-12-20T08:30:00Z',
      modules: {
        m1: {
          id: 'm1',
          title: 'Trees, Tries & Graphs',
          order: 1,
          topics: {
            t1: { id: 't1', title: 'BFS / DFS Traversals', order: 1, completed: true, privateNotes: '', tasks: {}, resources: [] },
            t2: { id: 't2', title: 'Topological Sort', order: 2, completed: true, privateNotes: '', tasks: {}, resources: [] },
            t3: { id: 't3', title: 'Shortest Paths (Dijkstra)', order: 3, completed: false, privateNotes: '', tasks: {}, resources: [] },
            t4: { id: 't4', title: 'Disjoint Set Union', order: 4, completed: false, privateNotes: '', tasks: {}, resources: [] },
          },
        },
      },
    },
  ],
  englishTopics: [
    {
      id: 'det_1',
      title: '90-Second Developer Elevator Pitch',
      category: 'Self Introduction',
      taskType: 'Speaking Challenge',
      description: 'Present technical projects clearly with measurable impact.',
      instructions: 'Keep pace steady and emphasize architecture trade-offs.',
      practiceDate: '2026-12-19',
      completed: true,
      privateNotes: '',
      createdAt: '2026-12-18T10:00:00Z',
      updatedAt: '2026-12-19T10:00:00Z',
    },
    {
      id: 'det_2',
      title: 'Explaining React Reconciliation & Performance',
      category: 'Technical Interview',
      taskType: 'Topic',
      description: 'Walk through virtual DOM diffing and memoization trade-offs.',
      instructions: 'Use concrete UI examples.',
      practiceDate: '2026-12-20',
      completed: false,
      privateNotes: '',
      createdAt: '2026-12-19T10:00:00Z',
      updatedAt: '2026-12-20T08:00:00Z',
    },
  ],
  englishRecordings: [
    {
      id: 'der_1',
      topicId: 'det_1',
      topicTitle: '90-Second Developer Elevator Pitch',
      category: 'Self Introduction',
      storagePath: '',
      mimeType: 'audio/webm',
      durationSec: 88,
      notes: 'Clear pacing, strong closing.',
      createdAt: '2026-12-19T18:00:00Z',
    },
    {
      id: 'der_2',
      topicId: 'det_2',
      topicTitle: 'System Architecture Walkthrough',
      category: 'Project Explanation',
      storagePath: '',
      mimeType: 'audio/webm',
      durationSec: 134,
      notes: 'Good explanation of Firebase security rules.',
      createdAt: '2026-12-17T19:20:00Z',
    },
    {
      id: 'der_3',
      topicId: 'det_1',
      topicTitle: 'HR Behavioral STAR Answer',
      category: 'HR Interview',
      storagePath: '',
      mimeType: 'audio/webm',
      durationSec: 105,
      notes: 'Concise situation & result framing.',
      createdAt: '2026-12-15T16:10:00Z',
    },
  ],
  socialAccounts: [
    {
      id: 'dsa_1',
      platform: 'instagram',
      accountName: '@farid.codes',
      profileUrl: 'https://instagram.com/example',
      description: 'Frontend UI tips and TypeScript carousels.',
      followersCount: 1840,
      engagementSummary: '6.4% avg engagement',
      privateNotes: '',
      isPublic: true,
      showMetricsPublicly: false,
      updatedAt: '2026-12-19T12:00:00Z',
    },
    {
      id: 'dsa_2',
      platform: 'pinterest',
      accountName: 'UI Architecture Boards',
      profileUrl: 'https://pinterest.com/example',
      description: 'Clean design system inspiration & dashboard grids.',
      followersCount: 620,
      engagementSummary: '14k monthly views',
      privateNotes: '',
      isPublic: true,
      showMetricsPublicly: false,
      updatedAt: '2026-12-18T12:00:00Z',
    },
  ],
  socialPosts: [
    {
      id: 'dsp_1',
      accountId: 'dsa_1',
      platform: 'instagram',
      title: '5 Next.js App Router Mistakes to Avoid',
      status: 'Published',
      scheduledDate: '2026-12-18',
      description: 'Carousel breaking down server vs client boundaries.',
      notes: '',
      performanceNotes: '240 saves',
      createdAt: '2026-12-16T10:00:00Z',
      updatedAt: '2026-12-18T14:00:00Z',
    },
    {
      id: 'dsp_2',
      accountId: 'dsa_1',
      platform: 'instagram',
      title: 'Micro-Interactions with Framer Motion',
      status: 'Scheduled',
      scheduledDate: '2026-12-22',
      description: 'Short reel comparing abrupt vs spring UI transitions.',
      notes: '',
      performanceNotes: '',
      createdAt: '2026-12-19T09:00:00Z',
      updatedAt: '2026-12-19T09:00:00Z',
    },
    {
      id: 'dsp_3',
      accountId: 'dsa_2',
      platform: 'pinterest',
      title: 'Dark Charcoal & Lime UI Tokens',
      status: 'In Progress',
      scheduledDate: '2026-12-24',
      description: 'Reference sheet for high-contrast developer tools.',
      notes: '',
      performanceNotes: '',
      createdAt: '2026-12-19T15:00:00Z',
      updatedAt: '2026-12-19T15:00:00Z',
    },
  ],
  messages: [
    {
      id: 'dm_1',
      name: 'Ananya Verma',
      email: 'ananya.verma@example-recruiter.com',
      subject: 'Frontend Engineer Role — Interview Availability',
      message:
        'Hi Farid, we reviewed your Next.js portfolio projects and would love to schedule a 30-minute technical screen this week.',
      createdAt: relativeTimestamp(2),
      status: 'unread',
    },
    {
      id: 'dm_2',
      name: 'Rohan Deshmukh',
      email: 'rohan@pixelstudio.example',
      subject: 'SaaS Dashboard UI Contract Inquiry',
      message:
        'Looking for a React/TypeScript developer to revamp our client analytics portal in January. Are you open for a 4-week sprint?',
      createdAt: relativeTimestamp(18),
      status: 'unread',
    },
    {
      id: 'dm_3',
      name: 'Sophia Chen',
      email: 'sophia.chen@devtools.example',
      subject: 'Feedback on ATS Resume Builder',
      message:
        'Tried out the ATS PDF export on your site—super clean layout and fast generation! Would love to collaborate on open-source templates.',
      createdAt: relativeTimestamp(52),
      status: 'read',
    },
    {
      id: 'dm_4',
      name: 'Karan Mehta',
      email: 'karan@fintech-labs.example',
      subject: 'Junior Full-Stack Opening (MERN + Next.js)',
      message:
        'Your Firebase + Next.js architecture caught our hiring lead’s eye. Sending over our assessment link if you are interested.',
      createdAt: relativeTimestamp(120),
      status: 'read',
    },
    {
      id: 'dm_5',
      name: 'Elena Rostova',
      email: 'elena@designsystems.example',
      subject: 'Speaking Invitation — Local React Meetup',
      message:
        'Would you be open to giving a 15-minute lightning talk on building accessible Tailwind v4 component libraries?',
      createdAt: relativeTimestamp(210),
      status: 'read',
    },
  ],
  analyticsRaw,
  activityFeed: [
    {
      id: 'act_1',
      kind: 'inquiry',
      title: 'New Recruiter Message from Ananya Verma',
      detail: 'Frontend Engineer Role — Interview Availability',
      timestamp: relativeTimestamp(2),
      targetTab: 'messages',
    },
    {
      id: 'act_2',
      kind: 'learning',
      title: 'Milestone Completed: App Router Streaming',
      detail: 'Next.js · 100% completed in Learning Management',
      timestamp: relativeTimestamp(14),
      targetTab: 'learning-management',
    },
    {
      id: 'act_3',
      kind: 'project',
      title: 'Updated Working Project: FinLedger Automation',
      detail: 'Next.js, Node.js, MongoDB · Status: In Progress',
      timestamp: relativeTimestamp(20),
      targetTab: 'working-projects',
    },
    {
      id: 'act_4',
      kind: 'social',
      title: 'Published Carousel on @farid.codes',
      detail: '5 Next.js App Router Mistakes to Avoid · 240 saves',
      timestamp: relativeTimestamp(44),
      targetTab: 'social-media',
    },
    {
      id: 'act_5',
      kind: 'skill',
      title: 'Cataloged Firebase Security & RTDB',
      detail: 'Database · Marked Completed in Tech Stack',
      timestamp: relativeTimestamp(68),
      targetTab: 'tech-stack',
    },
  ],
  learnerReadStatus: 'demo',
  learnerGoals: [
    {
      id: 'demo_goal_1',
      title: '[Demo Goal] Complete Full-Stack MERN Capstone Deployment',
      category: 'MERN Capstone',
      targetDate: relativeDateOffset(4),
      completed: false,
      notes: 'Finalize authentication, image uploads, and analytics telemetry before production release.',
      updatedAt: relativeTimestamp(3),
    },
    {
      id: 'demo_goal_2',
      title: '[Demo Goal] Solve 50 Graph & Dynamic Programming Problems',
      category: 'DSA with C++',
      targetDate: relativeDateOffset(14),
      completed: false,
      notes: 'Maintain clean complexity notes and benchmark iterative vs recursive solutions.',
      updatedAt: relativeTimestamp(12),
    },
    {
      id: 'demo_goal_3',
      title: '[Demo Goal] Review System Design Caching & Load Balancing',
      category: 'CS Fundamentals',
      targetDate: relativeDateOffset(-2),
      completed: false,
      notes: 'Overdue revision milestone for consistent hashing and Redis read-through cache.',
      updatedAt: relativeTimestamp(50),
    },
    {
      id: 'demo_goal_4',
      title: '[Demo Goal] Ship Responsive React Component Architecture',
      category: 'Frontend Engineering',
      targetDate: relativeDateOffset(-8),
      completed: true,
      notes: 'Completed accessible forms and dark theme design system.',
      updatedAt: relativeTimestamp(192),
    },
  ],
  learnerDailyTargets: [
    {
      id: 'demo_dt_1',
      title: '[Demo] Implement JWT Refresh Token Rotation',
      date: relativeDateKey(0),
      track: 'MERN',
      priority: 'High',
      estimatedMinutes: 90,
      completed: true,
      completedAt: relativeTimestamp(2),
      notes: 'Verified token rotation flow.',
      createdAt: relativeTimestamp(6),
      updatedAt: relativeTimestamp(2),
    },
    {
      id: 'demo_dt_2',
      title: '[Demo] Solve 3 Topological Sort Problems (C++)',
      date: relativeDateKey(0),
      track: 'DSA',
      priority: 'High',
      estimatedMinutes: 75,
      completed: false,
      notes: 'Kahn algorithm & cycle detection.',
      createdAt: relativeTimestamp(6),
      updatedAt: relativeTimestamp(5),
    },
    {
      id: 'demo_dt_3',
      title: '[Demo] ACID Transactions & Isolation Levels Notes',
      date: relativeDateKey(1),
      track: 'Revision',
      priority: 'Medium',
      estimatedMinutes: 60,
      completed: true,
      completedAt: relativeTimestamp(25),
      notes: 'Completed summary table.',
      createdAt: relativeTimestamp(30),
      updatedAt: relativeTimestamp(25),
    },
    {
      id: 'demo_dt_4',
      title: '[Demo] Express Error Middleware Unit Tests',
      date: relativeDateKey(2),
      track: 'MERN',
      priority: 'Medium',
      estimatedMinutes: 50,
      completed: true,
      completedAt: relativeTimestamp(50),
      notes: '',
      createdAt: relativeTimestamp(54),
      updatedAt: relativeTimestamp(50),
    },
    {
      id: 'demo_dt_5',
      title: '[Demo] Binary Search on Answer Drill',
      date: relativeDateKey(3),
      track: 'DSA',
      priority: 'Low',
      estimatedMinutes: 45,
      completed: false,
      notes: '',
      createdAt: relativeTimestamp(76),
      updatedAt: relativeTimestamp(76),
    },
  ],
  learnerPaths: [
    {
      id: 'demo_lp_mern',
      title: '[Demo] MERN / Full-Stack Development',
      technology: 'MERN',
      track: 'MERN / Full-Stack',
      trackKind: 'mern',
      description: 'Sample demo track showing frontend & backend module progress.',
      difficulty: 'Hard',
      targetDate: relativeDateOffset(25),
      status: 'In Progress',
      createdAt: relativeTimestamp(400),
      updatedAt: relativeTimestamp(4),
      modules: {
        dm_1: {
          id: 'dm_1',
          title: 'React 19 & Next.js App Router',
          description: 'Core frontend engineering',
          order: 1,
          topics: {
            t1: { id: 't1', submodule: '01', title: 'Server & Client Boundaries', order: 1, completed: true, completedAt: relativeTimestamp(120), notes: '', tasks: {}, resources: [] },
            t2: { id: 't2', submodule: '02', title: 'Optimistic UI & Hooks', order: 2, completed: true, completedAt: relativeTimestamp(90), notes: '', tasks: {}, resources: [] },
            t3: { id: 't3', submodule: '03', title: 'Streaming & Metadata API', order: 3, completed: false, notes: '', tasks: {}, resources: [] },
          },
        },
        dm_2: {
          id: 'dm_2',
          title: 'Node.js, Express & MongoDB',
          description: 'API design & indexing',
          order: 2,
          topics: {
            t4: { id: 't4', submodule: '01', title: 'REST Auth & RBAC', order: 1, completed: true, completedAt: relativeTimestamp(40), notes: '', tasks: {}, resources: [] },
            t5: { id: 't5', submodule: '02', title: 'Compound Indexes', order: 2, completed: false, notes: '', tasks: {}, resources: [] },
          },
        },
      },
    },
    {
      id: 'demo_lp_dsa',
      title: '[Demo] DSA with C++',
      technology: 'C++',
      track: 'DSA with C++',
      trackKind: 'dsa',
      description: 'Sample interview problem-solving roadmap.',
      difficulty: 'Hard',
      targetDate: relativeDateOffset(30),
      status: 'In Progress',
      createdAt: relativeTimestamp(350),
      updatedAt: relativeTimestamp(8),
      modules: {
        dm_3: {
          id: 'dm_3',
          title: 'Graphs & Dynamic Programming',
          description: 'Core problem patterns',
          order: 1,
          topics: {
            t6: { id: 't6', submodule: '01', title: 'BFS & Shortest Paths', order: 1, completed: true, completedAt: relativeTimestamp(60), notes: '', tasks: {}, resources: [] },
            t7: { id: 't7', submodule: '02', title: 'Topological Sort', order: 2, completed: true, completedAt: relativeTimestamp(20), notes: '', tasks: {}, resources: [] },
            t8: { id: 't8', submodule: '03', title: 'Tree DP & Knapsack', order: 3, completed: false, notes: '', tasks: {}, resources: [] },
          },
        },
      },
    },
  ],
  }
}

/**
 * Derive a chronological activity timeline strictly from real stored CMS records.
 */
export function buildRealActivityFeed(params: {
  messages: ContactMessageRecord[]
  progressItems: ProgressEntry[]
  workingProjects: WorkingProjectItem[]
  socialPosts: SocialPostEntry[]
  techStackItems: TechStackEntry[]
}): AdminActivityEvent[] {
  const events: AdminActivityEvent[] = []

  for (const m of params.messages.slice(0, 4)) {
    events.push({
      id: `msg_${m.id}`,
      kind: 'inquiry',
      title: `Inquiry from ${m.name || 'Visitor'}`,
      detail: m.subject || m.email || 'Contact submission',
      timestamp: m.createdAt || '',
      targetTab: 'messages',
    })
  }

  for (const p of params.progressItems.slice(0, 4)) {
    events.push({
      id: `prog_${p.id}`,
      kind: 'learning',
      title: `${p.status}: ${p.taskTitle || p.technology}`,
      detail: `${p.technology} · ${p.progressPct}%`,
      timestamp: p.updatedAt || p.createdAt || '',
      targetTab: 'learning-management',
    })
  }

  for (const w of params.workingProjects.slice(0, 3)) {
    events.push({
      id: `wp_${w.id}`,
      kind: 'project',
      title: `Working Project: ${w.title}`,
      detail: `${w.status} · ${w.technologies.slice(0, 3).join(', ') || 'Active build'}`,
      timestamp: w.updatedAt || w.createdAt || '',
      targetTab: 'working-projects',
    })
  }

  for (const post of params.socialPosts.slice(0, 3)) {
    events.push({
      id: `soc_${post.id}`,
      kind: 'social',
      title: `${post.platform.toUpperCase()} (${post.status}): ${post.title}`,
      detail: post.scheduledDate ? `Scheduled ${post.scheduledDate}` : 'Social pipeline',
      timestamp: post.updatedAt || post.createdAt || '',
      targetTab: 'social-media',
    })
  }

  for (const t of params.techStackItems.slice(0, 3)) {
    events.push({
      id: `tech_${t.id}`,
      kind: 'skill',
      title: `Tech Stack: ${t.name}`,
      detail: `${t.level} · ${t.status}`,
      timestamp: t.updatedAt || t.createdAt || '',
      targetTab: 'tech-stack',
    })
  }

  return events
    .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
    .slice(0, 8)
}
