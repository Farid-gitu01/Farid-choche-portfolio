'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/AdminAuthProvider'
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { get, ref } from 'firebase/database'
import { database } from '@/lib/firebase'
import { authService } from '@/lib/firebase-auth'
import { db } from '@/lib/firebase-db'
import { fileStorage } from '@/lib/firebase-storage'
import { SUPPORTED_ROLES } from '@/lib/site-config'
import {
  parseLearnerDailyTargets,
  parseLearnerMilestones,
  parseLearnerPaths,
  type LearnerDailyTarget,
  type LearnerMilestone,
  type LearnerPath,
} from '@/lib/learner-data'
import {
  extractProfileSummary,
  parseExperienceCollection,
  parseProjectImages,
  parseProjectsCollection,
  parseSkillsCollection,
  type CertificationItem,
  type EducationData,
  type ExperienceItem,
  type ProfileData,
  type ProjectImageItem,
  type ProjectItem,
  type SkillItem,
} from '@/lib/portfolio-data'
import {
  parseEnglishRecordingsList,
  parseEnglishTopicsList,
  parseLearningPathsList,
  parseProgressList,
  parseSocialAccountsList,
  parseSocialPostsList,
  parseTechStackList,
  parseWorkingProjectsList,
  type EnglishRecordingItem,
  type EnglishTopicItem,
  type LearningPathEntry,
  type ProgressEntry,
  type SocialAccountEntry,
  type SocialPostEntry,
  type TechStackEntry,
  type WorkingProjectItem,
} from '@/lib/growth-data'
import ProgressManager from '@/components/admin/ProgressManager'
import WorkingProjectsManager from '@/components/admin/WorkingProjectsManager'
import EnglishPracticeManager from '@/components/admin/EnglishPracticeManager'
import TechStackManager from '@/components/admin/TechStackManager'
import SocialMediaManager from '@/components/admin/SocialMediaManager'
import LearningAreaManager from '@/components/admin/LearningAreaManager'
import type { ContactMessageRecord } from '@/components/admin/AnalyticsCharts'
import AdminOverview from '@/components/admin/AdminOverview'
import { AdminSkeletonGrid } from '@/components/admin/AdminUI'
import {
  buildAdminDemoData,
  type AdminOverviewDataset,
  type LearnerReadStatus,
} from '@/lib/admin-demo-data'
import ContactMessagesManager from '@/components/admin/ContactMessagesManager'
import { MultiImageManager, SingleImageField } from '@/components/admin/ImageUploadField'
import {
  BookOpen,
  Cpu,
  FileText,
  Layers,
  LayoutDashboard,
  Mail,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Share2,
  TrendingUp,
} from 'lucide-react'

const Icons = {
  Overview: () => <LayoutDashboard className="w-5 h-5" aria-hidden="true" />,
  Resume: () => <FileText className="w-5 h-5" aria-hidden="true" />,
  Messages: () => <Mail className="w-5 h-5" aria-hidden="true" />,
  Settings: () => <Settings className="w-5 h-5" aria-hidden="true" />,
  Profile: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Skills: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  Projects: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
  Experience: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
  Education: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>,
  Certifications: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" /></svg>,
  Progress: () => <TrendingUp className="w-5 h-5" aria-hidden="true" />,
  WorkingProjects: () => <Layers className="w-5 h-5" aria-hidden="true" />,
  EnglishPractice: () => <Mic className="w-5 h-5" aria-hidden="true" />,
  TechStack: () => <Cpu className="w-5 h-5" aria-hidden="true" />,
  SocialMedia: () => <Share2 className="w-5 h-5" aria-hidden="true" />,
  LearningArea: () => <BookOpen className="w-5 h-5" aria-hidden="true" />,
  Logout: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  Menu: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>,
  Close: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>,
}

interface EducationFormState {
  tenth: { school: string; board: string; percentage: string; year: string }
  diploma: { institute: string; branch: string; percentage: string; year: string }
  bachelors: { college: string; degree: string; branch: string; cgpa: string; year: string }
}

interface DashboardData {
  profile?: ProfileData
  skills?: SkillItem[]
  projects?: ProjectItem[]
  experience?: ExperienceItem[]
  education?: EducationFormState
  certifications?: CertificationItem[]
  profileSummaries?: Record<string, { summary?: string; text?: string } | string>
}

interface NavItem {
  id: string
  label: string
  group: 'Command' | 'Portfolio CMS' | 'Operations' | 'System'
  icon: () => React.ReactNode
  badge?: number
}

function AdminSidebar({
  navigationItems,
  activeTab,
  onSelectTab,
  userEmail,
  onLogout,
  collapsed = false,
  onToggleCollapse,
}: {
  navigationItems: NavItem[]
  activeTab: string
  onSelectTab: (id: string) => void
  userEmail: string | null
  onLogout: () => void
  collapsed?: boolean
  onToggleCollapse?: () => void
}) {
  const groups: Array<NavItem['group']> = ['Command', 'Portfolio CMS', 'Operations', 'System']

  return (
    <div className="flex flex-col h-full bg-[#111111] border-r border-[#303030] text-[#FFFFFF]">
      <div className="p-5 border-b border-[#303030] flex items-center justify-between gap-2">
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#FFFFFF] tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFD600] shrink-0" />
              <span className="truncate">Obsidian Control</span>
            </h1>
            <p className="text-[11px] font-mono text-[#A3A3A3] mt-0.5 truncate">
              Admin Workspace
            </p>
          </div>
        )}
        {collapsed && (
          <span
            className="w-3 h-3 rounded-full bg-[#FFD600] mx-auto"
            title="Obsidian Control"
          />
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg border border-[#303030] bg-[#1B1B1B] text-[#A3A3A3] hover:text-[#FFD600] hover:border-[#FFD600]/50 transition-colors cursor-pointer shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <nav aria-label="Admin sidebar navigation" className="flex-1 p-3 space-y-5 overflow-y-auto">
        {groups.map((grp) => {
          const itemsInGroup = navigationItems.filter((item) => item.group === grp)
          if (itemsInGroup.length === 0) return null
          return (
            <div key={grp} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-[10px] font-mono uppercase tracking-widest text-[#737373]">
                  {grp}
                </p>
              )}
              {itemsInGroup.map((item) => {
                const IconComponent = item.icon
                const isActive = activeTab === item.id
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center ${
                      collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                    } py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] ${
                      isActive
                        ? 'bg-[#FFD600] text-[#090909] font-semibold'
                        : 'text-[#A3A3A3] hover:bg-[#242424] hover:text-[#FFD600]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={
                          isActive ? 'text-[#090909] shrink-0' : 'text-[#A3A3A3] shrink-0'
                        }
                      >
                        <IconComponent />
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          isActive
                            ? 'bg-[#090909] text-[#FFD600]'
                            : 'bg-[#FF3333]/20 border border-[#FF3333]/40 text-[#FF3333]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </nav>

      <div className="p-3.5 border-t border-[#303030] bg-[#090909]">
        {!collapsed && (
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-[#FFD600]/15 border border-[#FFD600]/40 flex items-center justify-center text-xs font-bold text-[#FFD600] uppercase shrink-0">
              {userEmail ? userEmail.substring(0, 2) : 'AD'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#FFFFFF] truncate">{userEmail}</p>
              <p className="text-[10px] font-mono text-[#A3A3A3] truncate">Administrator</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#FF3333]/10 text-[#FF3333] border border-[#FF3333]/35 font-medium hover:bg-[#FF3333]/20 transition-colors text-xs cursor-pointer"
        >
          <Icons.Logout />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </div>
  )
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#090909] border border-[#303030] rounded-xl text-sm text-[#FFFFFF] placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:border-[#FFD600] transition-colors'

export default function AdminDashboard() {
  const router = useRouter()
  const { user, loading: authLoading, authErrorCode } = useAuth()
  const [data, setData] = useState<DashboardData>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [demoMode, setDemoMode] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const demoSnapshot = useMemo(() => buildAdminDemoData(), [])
  const [learningSubTab, setLearningSubTab] = useState<'progress' | 'roadmaps'>('progress')
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  // Read-only Learner integration state (never writable by Admin)
  const [learnerGoals, setLearnerGoals] = useState<LearnerMilestone[]>([])
  const [learnerDailyTargets, setLearnerDailyTargets] = useState<LearnerDailyTarget[]>([])
  const [learnerPaths, setLearnerPaths] = useState<LearnerPath[]>([])
  const [learnerReadStatus, setLearnerReadStatus] = useState<LearnerReadStatus>('empty')

  // Growth & Learning Platform state
  const [progressItems, setProgressItems] = useState<ProgressEntry[]>([])
  const [workingProjects, setWorkingProjects] = useState<WorkingProjectItem[]>([])
  const [englishTopics, setEnglishTopics] = useState<EnglishTopicItem[]>([])
  const [englishRecordings, setEnglishRecordings] = useState<EnglishRecordingItem[]>([])
  const [techStackItems, setTechStackItems] = useState<TechStackEntry[]>([])
  const [socialAccounts, setSocialAccounts] = useState<SocialAccountEntry[]>([])
  const [socialPosts, setSocialPosts] = useState<SocialPostEntry[]>([])
  const [learningPaths, setLearningPaths] = useState<LearningPathEntry[]>([])
  const [messages, setMessages] = useState<ContactMessageRecord[]>([])
  const [analyticsRaw, setAnalyticsRaw] = useState<unknown>(null)

  const [profileForm, setProfileForm] = useState<ProfileData>({})
  const [newSkill, setNewSkill] = useState({ name: '', category: 'frontend', level: 90 })
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    image: '',
    images: [] as ProjectImageItem[],
    technologies: '',
    link: '',
    github: '',
    featured: false,
  })
  const [newExperience, setNewExperience] = useState({
    role: '',
    company: '',
    duration: '',
    description: '',
    category: 'all',
  })

  const [educationForm, setEducationForm] = useState<EducationFormState>({
    tenth: { school: '', board: '', percentage: '', year: '' },
    diploma: { institute: '', branch: '', percentage: '', year: '' },
    bachelors: { college: '', degree: '', branch: '', cgpa: '', year: '' },
  })

  const [newCertification, setNewCertification] = useState({
    title: '',
    issuer: '',
    year: '',
    credentialUrl: '',
  })

  const [summaryRole, setSummaryRole] = useState('frontend')
  const [summaryDrafts, setSummaryDrafts] = useState<Record<string, string>>({})
  const summaryText =
    summaryDrafts[summaryRole] !== undefined
      ? summaryDrafts[summaryRole]
      : extractProfileSummary(data.profileSummaries, summaryRole)

  const [actionLoading, setActionLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text })
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev))
    }, 4500)
  }

  useEffect(() => {
    if (authLoading || user) return
    if (authErrorCode === 'auth/learner-not-admin') {
      router.replace('/learner/dashboard')
      return
    }
    router.replace('/admin/login')
  }, [user, authLoading, authErrorCode, router])

  useEffect(() => {
    if (authLoading || !user) return

    let initialLoaded = false
    const finishLoading = () => {
      if (!initialLoaded) {
        initialLoaded = true
        setLoading(false)
      }
    }

    const handleSubscribeError = (err: Error) => {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Authorization error reading portfolio data.',
      })
      finishLoading()
    }

    const profileUnsub = db.subscribe(
      'profile',
      (raw) => {
        const profileData = raw as ProfileData | null
        if (profileData) {
          setData((prev) => ({ ...prev, profile: profileData }))
          setProfileForm(profileData)
        }
        finishLoading()
      },
      { onError: handleSubscribeError }
    )

    const skillsUnsub = db.subscribe(
      'skills',
      (skillsData: unknown) => {
        const skillsArray = parseSkillsCollection(skillsData)
        setData((prev) => ({ ...prev, skills: skillsArray }))
      },
      { onError: handleSubscribeError }
    )

    const projectsUnsub = db.subscribe(
      'projects',
      (projectsData: unknown) => {
        const projectsArray = parseProjectsCollection(projectsData)
        setData((prev) => ({ ...prev, projects: projectsArray }))
      },
      { onError: handleSubscribeError }
    )

    const experienceUnsub = db.subscribe(
      'experience',
      (expData: unknown) => {
        const expArray = parseExperienceCollection(expData)
        setData((prev) => ({ ...prev, experience: expArray }))
      },
      { onError: handleSubscribeError }
    )

    const educationUnsub = db.subscribe(
      'education',
      (raw) => {
        const eduData = raw as Partial<EducationData> | null
        if (eduData) {
          const structuralData: EducationFormState = {
            tenth: {
              school: eduData.tenth?.school || '',
              board: eduData.tenth?.board || '',
              percentage: eduData.tenth?.percentage || '',
              year: eduData.tenth?.year || '',
            },
            diploma: {
              institute: eduData.diploma?.institute || '',
              branch: eduData.diploma?.branch || '',
              percentage: eduData.diploma?.percentage || '',
              year: eduData.diploma?.year || '',
            },
            bachelors: {
              college: eduData.bachelors?.college || '',
              degree: eduData.bachelors?.degree || '',
              branch: eduData.bachelors?.branch || '',
              cgpa: eduData.bachelors?.cgpa || '',
              year: eduData.bachelors?.year || '',
            },
          }
          setData((prev) => ({ ...prev, education: structuralData }))
          setEducationForm(structuralData)
        }
      },
      { onError: handleSubscribeError }
    )

    const certificationsUnsub = db.subscribe(
      'certifications',
      (raw) => {
        const certData = raw as Record<string, Omit<CertificationItem, 'id'>> | null
        const certArray: CertificationItem[] =
          certData && typeof certData === 'object'
            ? Object.entries(certData).map(([id, c]) => ({
                id,
                title: c?.title || '',
                issuer: c?.issuer || '',
                year: c?.year || '',
                credentialUrl: c?.credentialUrl || '',
              }))
            : []
        setData((prev) => ({ ...prev, certifications: certArray }))
      },
      { onError: handleSubscribeError }
    )

    const profileSummariesUnsub = db.subscribe(
      'profileSummaries',
      (raw) => {
        const summariesData = raw as DashboardData['profileSummaries'] | null
        setData((prev) => ({ ...prev, profileSummaries: summariesData || {} }))
      },
      { onError: handleSubscribeError }
    )

    const progressUnsub = db.subscribe(
      'adminData/progress',
      (raw) => setProgressItems(parseProgressList(raw)),
      { onError: handleSubscribeError }
    )

    const workingProjectsUnsub = db.subscribe(
      'adminData/workingProjects',
      (raw) => setWorkingProjects(parseWorkingProjectsList(raw)),
      { onError: handleSubscribeError }
    )

    const englishTopicsUnsub = db.subscribe(
      'adminData/englishPractice/topics',
      (raw) => setEnglishTopics(parseEnglishTopicsList(raw)),
      { onError: handleSubscribeError }
    )

    const englishRecordingsUnsub = db.subscribe(
      'adminData/englishPractice/recordings',
      (raw) => setEnglishRecordings(parseEnglishRecordingsList(raw)),
      { onError: handleSubscribeError }
    )

    const techStackUnsub = db.subscribe(
      'adminData/techStack',
      (raw) => setTechStackItems(parseTechStackList(raw)),
      { onError: handleSubscribeError }
    )

    const socialAccountsUnsub = db.subscribe(
      'adminData/socialMedia/accounts',
      (raw) => setSocialAccounts(parseSocialAccountsList(raw)),
      { onError: handleSubscribeError }
    )

    const socialPostsUnsub = db.subscribe(
      'adminData/socialMedia/posts',
      (raw) => setSocialPosts(parseSocialPostsList(raw)),
      { onError: handleSubscribeError }
    )

    const learningPathsUnsub = db.subscribe(
      'adminData/learningPaths',
      (raw) => setLearningPaths(parseLearningPathsList(raw)),
      { onError: handleSubscribeError }
    )

    const messagesUnsub = db.subscribe(
      'messages',
      (raw) => {
        if (!raw || typeof raw !== 'object') {
          setMessages([])
          return
        }
        const parsed: ContactMessageRecord[] = Object.entries(
          raw as Record<string, Record<string, unknown>>
        )
          .filter(([, val]) => Boolean(val && typeof val === 'object'))
          .map(([id, val]) => ({
            id,
            name: String(val.name || ''),
            email: String(val.email || ''),
            subject: String(val.subject || ''),
            message: String(val.message || ''),
            createdAt: String(val.createdAt || ''),
            status: (val.status === 'read' ? 'read' : 'unread') as ContactMessageRecord['status'],
          }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        setMessages(parsed)
      },
      { onError: handleSubscribeError }
    )

    const analyticsUnsub = db.subscribe(
      'analytics',
      (raw) => setAnalyticsRaw(raw),
      { onError: () => undefined }
    )

    // Safe READ-ONLY discovery & subscription of registered Learner Goals, Milestones, Daily Targets & Paths
    let cancelled = false
    const learnerUnsubs: Array<(() => void) | null> = []

    const attachLearnerReadOnly = async () => {
      if (!database) {
        if (!cancelled) setLearnerReadStatus('empty')
        return
      }
      try {
        const uidSnap = await get(ref(database, 'learnerConfig/learnerUids'))
        if (cancelled) return
        const uidMap = uidSnap.val() as Record<string, unknown> | null
        const learnerUid =
          uidMap && typeof uidMap === 'object'
            ? Object.entries(uidMap).find(([, v]) => v === true)?.[0] || null
            : null

        if (!learnerUid) {
          setLearnerReadStatus('empty')
          return
        }

        setLearnerReadStatus('ready')
        learnerUnsubs.push(
          db.subscribe(
            `learnerData/${learnerUid}/goals`,
            (raw) => setLearnerGoals(parseLearnerMilestones(raw)),
            { onError: () => setLearnerReadStatus('rules_pending') }
          ),
          db.subscribe(
            `learnerData/${learnerUid}/dailyTargets`,
            (raw) => setLearnerDailyTargets(parseLearnerDailyTargets(raw)),
            { onError: () => undefined }
          ),
          db.subscribe(
            `learnerData/${learnerUid}/paths`,
            (raw) => setLearnerPaths(parseLearnerPaths(raw)),
            { onError: () => undefined }
          )
        )
      } catch {
        if (!cancelled) {
          setLearnerReadStatus('rules_pending')
        }
      }
    }

    void attachLearnerReadOnly()

    return () => {
      cancelled = true
      for (const unsub of learnerUnsubs) {
        if (unsub) unsub()
      }
      if (profileUnsub) profileUnsub()
      if (skillsUnsub) skillsUnsub()
      if (projectsUnsub) projectsUnsub()
      if (experienceUnsub) experienceUnsub()
      if (educationUnsub) educationUnsub()
      if (certificationsUnsub) certificationsUnsub()
      if (profileSummariesUnsub) profileSummariesUnsub()
      if (progressUnsub) progressUnsub()
      if (workingProjectsUnsub) workingProjectsUnsub()
      if (englishTopicsUnsub) englishTopicsUnsub()
      if (englishRecordingsUnsub) englishRecordingsUnsub()
      if (techStackUnsub) techStackUnsub()
      if (socialAccountsUnsub) socialAccountsUnsub()
      if (socialPostsUnsub) socialPostsUnsub()
      if (learningPathsUnsub) learningPathsUnsub()
      if (messagesUnsub) messagesUnsub()
      if (analyticsUnsub) analyticsUnsub()
    }
  }, [user, authLoading])

  const handleLogout = async () => {
    try {
      await authService.signOut()
      router.replace('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      const payload: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(profileForm)) {
        if (value !== undefined) {
          payload[key] = value
        }
      }
      if (!profileForm.profileImageStoragePath) {
        payload.profileImageStoragePath = null
      }
      await db.update('profile', payload)
      showStatus('success', 'Profile metadata updated successfully!')
    } catch (err) {
      console.error('Error updating profile:', err)
      showStatus('error', err instanceof Error ? err.message : 'Failed to update profile changes.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSkill.name.trim()) {
      showStatus('error', 'Skill name is required.')
      return
    }
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      await db.set(`skills/${id}`, { ...newSkill, name: newSkill.name.trim() })
      setNewSkill({ name: '', category: 'frontend', level: 90 })
      showStatus('success', 'Skill added successfully!')
    } catch (err) {
      console.error('Error creating skill:', err)
      showStatus('error', 'Failed to add skill.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleSaveProfileSummary = async (e: React.FormEvent) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await db.set(`profileSummaries/${summaryRole}`, { summary: summaryText })
      showStatus('success', 'Profile summary updated successfully!')
    } catch (err) {
      console.error('Error saving profile summary:', err)
      showStatus('error', 'Failed to save profile summary changes.')
    } finally {
      setActionLoading(false)
    }
  }

  const sanitizeProjectImages = (items: ProjectImageItem[]): ProjectImageItem[] =>
    items.map((item, idx) => {
      const clean: ProjectImageItem = {
        id: item.id,
        url: item.url,
        source: item.source,
        order: idx,
      }
      if (item.storagePath) clean.storagePath = item.storagePath
      if (item.fileName) clean.fileName = item.fileName
      return clean
    })

  const resetProjectForm = () => {
    setEditingProjectId(null)
    setNewProject({
      title: '',
      description: '',
      image: '',
      images: [],
      technologies: '',
      link: '',
      github: '',
      featured: false,
    })
  }

  const startEditProject = (project: ProjectItem) => {
    setEditingProjectId(project.id)
    setNewProject({
      title: project.title,
      description: project.description,
      image: project.image || '',
      images: parseProjectImages(project.images, project.image),
      technologies: project.technologies.join(', '),
      link: project.link || '',
      github: project.github || '',
      featured: Boolean(project.featured),
    })
  }

  const handleDeleteProject = async (project: ProjectItem) => {
    setActionLoading(true)
    try {
      const projectImages = parseProjectImages(project.images, project.image)
      const storagePaths = projectImages
        .map((img) => img.storagePath)
        .filter((p): p is string => Boolean(p))
      for (const path of storagePaths) {
        await fileStorage.delete(path).catch((err) => {
          console.warn(`Storage cleanup failed for ${path}:`, err)
        })
      }
      await db.set(`projects/${project.id}`, null)
      if (editingProjectId === project.id) {
        resetProjectForm()
      }
      showStatus('success', 'Project removed successfully.')
    } catch (err) {
      console.error('Error deleting project:', err)
      showStatus('error', err instanceof Error ? err.message : 'Failed to delete project.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProject.title.trim()) {
      showStatus('error', 'Project title is required.')
      return
    }
    setActionLoading(true)
    try {
      const id = editingProjectId || Date.now().toString()
      const cleanImages = sanitizeProjectImages(newProject.images)
      const coverUrl = cleanImages[0]?.url || newProject.image.trim()
      const formattedProject = {
        title: newProject.title.trim(),
        description: newProject.description.trim(),
        image: coverUrl,
        images: cleanImages,
        technologies: newProject.technologies
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        link: newProject.link.trim(),
        github: newProject.github.trim(),
        featured: newProject.featured,
      }
      await db.set(`projects/${id}`, formattedProject)
      const wasEditing = Boolean(editingProjectId)
      resetProjectForm()
      showStatus('success', wasEditing ? 'Project updated successfully!' : 'Project added successfully!')
    } catch (err) {
      console.error('Error writing project record:', err)
      showStatus('error', 'Failed to add project.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newExperience.role.trim() || !newExperience.company.trim()) {
      showStatus('error', 'Role and company name are required.')
      return
    }
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      await db.set(`experience/${id}`, {
        role: newExperience.role.trim(),
        company: newExperience.company.trim(),
        duration: newExperience.duration.trim(),
        description: newExperience.description.trim(),
        category: newExperience.category,
      })
      setNewExperience({
        role: '',
        company: '',
        duration: '',
        description: '',
        category: 'all',
      })
      showStatus('success', 'Experience entry added successfully!')
    } catch (err) {
      console.error('Error writing experience record:', err)
      showStatus('error', 'Failed to add experience entry.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleUpdateEducation = async (e: React.FormEvent) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await db.set('education', educationForm)
      showStatus('success', 'Education parameters updated successfully!')
    } catch (err) {
      console.error('Error updating education references:', err)
      showStatus('error', 'Failed to save education config.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddCertification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCertification.title.trim()) {
      showStatus('error', 'Certification title is required.')
      return
    }
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      await db.set(`certifications/${id}`, {
        ...newCertification,
        title: newCertification.title.trim(),
      })
      setNewCertification({ title: '', issuer: '', year: '', credentialUrl: '' })
      showStatus('success', 'Certification added successfully!')
    } catch (err) {
      console.error('Error writing certification structural node:', err)
      showStatus('error', 'Failed to add certification.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteItem = async (nodePath: string, itemId: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    try {
      const targetPath = itemId.includes('_')
        ? `${nodePath}/${itemId.replace('_', '/')}`
        : `${nodePath}/${itemId}`
      await db.set(targetPath, null)
      showStatus('success', 'Item removed successfully.')
    } catch (err) {
      console.error(`Error deleting from ${nodePath}:`, err)
      showStatus('error', 'Failed to delete item.')
    }
  }

  const overviewDataset: AdminOverviewDataset = useMemo(() => {
    if (demoMode) return demoSnapshot
    return {
      profile: data.profile || {},
      projects: data.projects || [],
      workingProjects,
      skills: data.skills || [],
      techStackItems,
      experience: data.experience || [],
      certifications: data.certifications || [],
      progressItems,
      learningPaths,
      englishTopics,
      englishRecordings,
      socialAccounts,
      socialPosts,
      messages,
      analyticsRaw,
      activityFeed: [],
      learnerGoals,
      learnerDailyTargets,
      learnerPaths,
      learnerReadStatus,
    }
  }, [
    demoMode,
    demoSnapshot,
    data.profile,
    data.projects,
    data.skills,
    data.experience,
    data.certifications,
    workingProjects,
    techStackItems,
    progressItems,
    learningPaths,
    englishTopics,
    englishRecordings,
    socialAccounts,
    socialPosts,
    messages,
    analyticsRaw,
    learnerGoals,
    learnerDailyTargets,
    learnerPaths,
    learnerReadStatus,
  ])

  if (authLoading || (user && loading)) {
    return (
      <div className="min-h-screen bg-[#090909] p-6 sm:p-10">
        <div className="max-w-6xl mx-auto">
          <AdminSkeletonGrid />
        </div>
      </div>
    )
  }

  if (!user) return null

  const unreadMessagesCount = messages.filter((m) => m.status === 'unread').length

  const navigationItems: NavItem[] = [
    { id: 'overview', label: 'Overview', group: 'Command', icon: Icons.Overview },
    { id: 'profile', label: 'Portfolio Profile', group: 'Portfolio CMS', icon: Icons.Profile },
    { id: 'projects', label: 'Projects Showcase', group: 'Portfolio CMS', icon: Icons.Projects },
    { id: 'skills', label: 'Skills Inventory', group: 'Portfolio CMS', icon: Icons.Skills },
    { id: 'experience', label: 'Experience', group: 'Portfolio CMS', icon: Icons.Experience },
    { id: 'education', label: 'Education', group: 'Portfolio CMS', icon: Icons.Education },
    { id: 'certifications', label: 'Certifications', group: 'Portfolio CMS', icon: Icons.Certifications },
    { id: 'resume', label: 'Resume Summaries', group: 'Portfolio CMS', icon: Icons.Resume },
    {
      id: 'messages',
      label: 'Contact Messages',
      group: 'Operations',
      icon: Icons.Messages,
      badge: unreadMessagesCount,
    },
    { id: 'learning-management', label: 'Learning Management', group: 'Operations', icon: Icons.LearningArea },
    { id: 'working-projects', label: 'Working Projects', group: 'Operations', icon: Icons.WorkingProjects },
    { id: 'english-practice', label: 'English Practice', group: 'Operations', icon: Icons.EnglishPractice },
    { id: 'tech-stack', label: 'Tech Stack', group: 'Operations', icon: Icons.TechStack },
    { id: 'social-media', label: 'Social Media', group: 'Operations', icon: Icons.SocialMedia },
    { id: 'settings', label: 'Settings', group: 'System', icon: Icons.Settings },
  ]

  const handleSelectTab = (id: string) => {
    setActiveTab(id === 'analytics' ? 'overview' : id)
    setMobileSidebarOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#090909] text-[#FFFFFF] flex flex-col md:flex-row">
      <aside
        className={`hidden md:block fixed h-full inset-y-0 left-0 z-20 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64 lg:w-72'
        }`}
      >
        <AdminSidebar
          navigationItems={navigationItems}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          userEmail={user.email}
          onLogout={handleLogout}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
      </aside>

      <header className="md:hidden flex items-center justify-between px-5 py-4 bg-[#111111] border-b border-[#303030] sticky top-0 z-30">
        <h1 className="text-lg font-bold text-[#FFFFFF] tracking-tight flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFD600]" />
          Obsidian Control
        </h1>
        <button
          type="button"
          aria-label="Open admin sidebar"
          onClick={() => setMobileSidebarOpen(true)}
          className="p-1.5 rounded-lg border border-[#303030] bg-[#1B1B1B] text-[#A3A3A3] hover:text-[#FFD600] hover:border-[#FFD600]/50 transition-colors"
        >
          <Icons.Menu />
        </button>
      </header>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div className="absolute top-0 bottom-0 left-0 w-72 max-w-[85vw]">
            <div className="absolute top-4 right-4 z-50">
              <button
                type="button"
                aria-label="Close admin sidebar"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg bg-[#090909] border border-[#303030] text-[#A3A3A3] hover:text-[#FFD600]"
              >
                <Icons.Close />
              </button>
            </div>
            <AdminSidebar
              navigationItems={navigationItems}
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              userEmail={user.email}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <main
        className={`flex-1 min-w-0 min-h-screen flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'md:pl-20' : 'md:pl-64 lg:pl-72'
        }`}
      >
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 md:py-9">
          {statusMessage && (
            <div
              role="status"
              className={`mb-6 px-4 py-3 rounded-xl border text-sm ${
                statusMessage.type === 'success'
                  ? 'bg-[#FFD600]/10 border-[#FFD600]/40 text-[#FFD600]'
                  : 'bg-[#FF3333]/10 border-[#FF3333]/40 text-[#FF3333]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {demoMode && (
            <div
              role="region"
              aria-label="Demo mode notice"
              className="mb-6 px-4 py-3 rounded-xl border border-[#FFD600]/45 bg-[#1B1B1B] flex flex-wrap items-center justify-between gap-3 text-xs text-[#FFFFFF]"
            >
              <span>
                <strong className="text-[#FFD600]">Demo Mode Active:</strong> Overview, charts,
                pivot tables, and Digital Goal Watch are previewing temporary mock data. Real
                Firebase records are untouched.
              </span>
              <button
                type="button"
                onClick={() => setDemoMode(false)}
                className="px-3 py-1 rounded-lg bg-[#FF3333]/15 hover:bg-[#FF3333]/25 border border-[#FF3333]/40 font-semibold text-[#FFFFFF] transition-colors cursor-pointer"
              >
                Exit Demo Mode
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: 'easeOut' }}
            >
              {activeTab === 'overview' && (
                <AdminOverview
                  dataset={overviewDataset}
                  demoMode={demoMode}
                  onToggleDemoMode={() => setDemoMode((prev) => !prev)}
                  onSelectTab={handleSelectTab}
                />
              )}

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="mb-2">
                <h2 className="text-2xl font-bold text-white tracking-tight">Profile Settings</h2>
                <p className="text-sm text-[#A3A3A3]">Update presentation details, contact info, and social links.</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-name" className="block text-xs font-semibold text-white mb-1.5">Display Name</label>
                    <input
                      id="profile-name"
                      type="text"
                      value={profileForm.name || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-title" className="block text-xs font-semibold text-white mb-1.5">Professional Title</label>
                    <input
                      id="profile-title"
                      type="text"
                      value={profileForm.title || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="profile-summary" className="block text-xs font-semibold text-white mb-1.5">Hero Summary</label>
                    <input
                      id="profile-summary"
                      type="text"
                      value={profileForm.summary || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-email" className="block text-xs font-semibold text-white mb-1.5">Email Address</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profileForm.email || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-phone" className="block text-xs font-semibold text-white mb-1.5">Phone Number</label>
                    <input
                      id="profile-phone"
                      type="text"
                      value={profileForm.phone || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-location" className="block text-xs font-semibold text-white mb-1.5">Location</label>
                    <input
                      id="profile-location"
                      type="text"
                      value={profileForm.location || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <SingleImageField
                      label="Profile Image Path / URL or Local Upload"
                      folder="profile"
                      urlInputId="profile-image"
                      value={profileForm.profileImage || ''}
                      storagePath={profileForm.profileImageStoragePath}
                      placeholder="/profile.jpg or https://..."
                      helperText="Upload a local portrait image or enter an existing path/URL, then click Save Profile Changes."
                      previewShape="circle"
                      disabled={actionLoading}
                      onChange={({ url, storagePath }) =>
                        setProfileForm({
                          ...profileForm,
                          profileImage: url,
                          profileImageStoragePath: storagePath,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-github" className="block text-xs font-semibold text-white mb-1.5">GitHub URL</label>
                    <input
                      id="profile-github"
                      type="url"
                      value={profileForm.github || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-linkedin" className="block text-xs font-semibold text-white mb-1.5">LinkedIn URL</label>
                    <input
                      id="profile-linkedin"
                      type="url"
                      value={profileForm.linkedin || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-about-title" className="block text-xs font-semibold text-white mb-1.5">About Section Header</label>
                    <input
                      id="profile-about-title"
                      type="text"
                      value={profileForm.aboutTitle || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, aboutTitle: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-about-subtitle" className="block text-xs font-semibold text-white mb-1.5">About Section Subtitle</label>
                    <input
                      id="profile-about-subtitle"
                      type="text"
                      value={profileForm.aboutSubtitle || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, aboutSubtitle: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="profile-bio1" className="block text-xs font-semibold text-white mb-1.5">Primary Biography Paragraph</label>
                    <textarea
                      id="profile-bio1"
                      rows={3}
                      value={profileForm.bioParagraph1 || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, bioParagraph1: e.target.value })}
                      className={`${INPUT_CLASS} resize-none`}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-bio2" className="block text-xs font-semibold text-white mb-1.5">Secondary Biography Paragraph</label>
                    <textarea
                      id="profile-bio2"
                      rows={3}
                      value={profileForm.bioParagraph2 || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, bioParagraph2: e.target.value })}
                      className={`${INPUT_CLASS} resize-none`}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2.5 rounded-xl bg-[#FFD600] text-[#090909] font-semibold font-semibold hover:bg-[#FFE033] text-sm disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    {actionLoading ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Skills Inventory</h2>
                <p className="text-sm text-[#A3A3A3]">Add or remove technical skills and edit role-specific resume summaries.</p>
              </div>

              <form onSubmit={handleAddSkill} className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label htmlFor="skill-name" className="block text-xs font-semibold text-white mb-1.5">Skill Name</label>
                  <input
                    id="skill-name"
                    type="text"
                    placeholder="e.g. TypeScript"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="skill-category" className="block text-xs font-semibold text-white mb-1.5">Category</label>
                  <select
                    id="skill-category"
                    value={newSkill.category}
                    onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="frontend">Frontend</option>
                    <option value="backend">Backend</option>
                    <option value="database">Database</option>
                    <option value="tools">Tools</option>
                    <option value="programming">Core Fundamentals</option>
                    <option value="data & analytics">Data &amp; Analytics</option>
                  </select>
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full px-4 py-2.5 bg-[#FFD600] text-[#090909] font-semibold font-semibold rounded-xl hover:bg-[#FFE033] transition-colors text-sm disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading ? 'Saving...' : 'Add Skill'}
                  </button>
                </div>
              </form>

              <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">Target Role Resume Summary</h3>
                    <p className="text-xs text-[#A3A3A3]">Synced directly with the Resume Builder role selector.</p>
                  </div>
                  <select
                    aria-label="Target role for profile summary"
                    value={summaryRole}
                    onChange={(e) => setSummaryRole(e.target.value)}
                    className="px-3 py-2 bg-[#1B1B1B] text-xs text-white border border-[#303030] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] font-semibold"
                  >
                    {SUPPORTED_ROLES.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                <form onSubmit={handleSaveProfileSummary} className="space-y-4">
                  <div>
                    <label htmlFor="summary-text" className="sr-only">Role Summary Text</label>
                    <textarea
                      id="summary-text"
                      rows={4}
                      placeholder="Provide professional summary specific to the selected role..."
                      value={summaryText}
                      onChange={(e) =>
                        setSummaryDrafts((prev) => ({
                          ...prev,
                          [summaryRole]: e.target.value,
                        }))
                      }
                      className={`${INPUT_CLASS} resize-y leading-relaxed`}
                    />
                  </div>
                  <div>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 rounded-xl bg-[#FFD600] text-[#090909] font-semibold font-semibold hover:bg-[#FFE033] text-sm disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      {actionLoading ? 'Saving Summary...' : 'Save Profile Summary'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4 text-white">Active Skills</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.skills && data.skills.length > 0 ? (
                    data.skills.map((skill) => (
                      <div key={skill.id} className="p-4 bg-[#090909] border border-[#303030] rounded-xl flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-white block">{skill.name}</span>
                          <span className="text-[10px] bg-[#FFD600]/15 px-2 py-0.5 rounded uppercase tracking-wider font-bold text-[#FFD600] mt-1 inline-block">{skill.category}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('skills', skill.id)}
                          className="text-xs text-[#FF3333] hover:bg-[#FF3333]/20 bg-[#FF3333]/10 border border-[#FF3333]/35 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#A3A3A3] text-sm col-span-2 py-4">No skills added yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Project Showcases</h2>
                <p className="text-sm text-[#A3A3A3]">Manage portfolio project records.</p>
              </div>

              <form onSubmit={handleAddProject} className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="project-title" className="block text-xs font-semibold text-white mb-1.5">Project Title</label>
                    <input
                      id="project-title"
                      type="text"
                      value={newProject.title}
                      onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="Portfolio Project"
                    />
                  </div>
                  <div>
                    <label htmlFor="project-tech" className="block text-xs font-semibold text-white mb-1.5">Technologies (Comma Separated)</label>
                    <input
                      id="project-tech"
                      type="text"
                      value={newProject.technologies}
                      onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="React, Next.js, Firebase"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="project-desc" className="block text-xs font-semibold text-white mb-1.5">Description</label>
                  <textarea
                    id="project-desc"
                    rows={3}
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className={`${INPUT_CLASS} resize-none`}
                    placeholder="Concise project overview..."
                  />
                </div>

                {editingProjectId && (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FFD600]/15 border border-[#FFD600]/30 px-4 py-2.5">
                    <p className="text-xs font-semibold text-[#FFD600]">
                      Editing project: {newProject.title || editingProjectId} (Update details or manage screenshots below)
                    </p>
                    <button
                      type="button"
                      onClick={resetProjectForm}
                      className="text-xs text-white hover:text-[#FFD600] underline cursor-pointer shrink-0"
                    >
                      Cancel Edit
                    </button>
                  </div>
                )}

                <MultiImageManager
                  label="Project Screenshots & Images"
                  folder="projects"
                  images={newProject.images}
                  disabled={actionLoading}
                  onStatus={showStatus}
                  onChange={(nextImages) =>
                    setNewProject((prev) => ({
                      ...prev,
                      images: nextImages,
                      image: nextImages[0]?.url || '',
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="project-link" className="block text-xs font-semibold text-white mb-1.5">Live Demo URL</label>
                    <input
                      id="project-link"
                      type="text"
                      value={newProject.link}
                      onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="https://app.domain.live"
                    />
                  </div>
                  <div>
                    <label htmlFor="project-github" className="block text-xs font-semibold text-white mb-1.5">GitHub Repository URL</label>
                    <input
                      id="project-github"
                      type="text"
                      value={newProject.github}
                      onChange={(e) => setNewProject({ ...newProject, github: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="https://github.com/profile/repo"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={newProject.featured}
                    onChange={(e) => setNewProject({ ...newProject, featured: e.target.checked })}
                    className="w-4 h-4 rounded accent-[#FFD600] cursor-pointer"
                  />
                  <label htmlFor="featured" className="text-xs font-medium text-white select-none cursor-pointer">
                    Mark as Featured Project
                  </label>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-[#FFD600] text-[#090909] font-semibold rounded-xl hover:bg-[#FFE033] transition-colors text-sm disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading ? 'Saving...' : editingProjectId ? 'Update Project' : 'Add Project'}
                  </button>
                </div>
              </form>

              <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4 text-white">Active Projects</h3>
                <div className="grid gap-3">
                  {data.projects && data.projects.length > 0 ? (
                    data.projects.map((project) => (
                      <div key={project.id} className="p-4 bg-[#090909] border border-[#303030] rounded-xl flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-white text-base truncate">{project.title}</h4>
                            {project.featured && (
                              <span className="text-[10px] tracking-wider uppercase font-bold bg-[#FFD600]/15 text-[#FFD600] px-2 py-0.5 rounded">
                                Featured
                              </span>
                            )}
                            {(() => {
                              const imgs = parseProjectImages(project.images, project.image)
                              return imgs.length > 0 ? (
                                <span className="text-[10px] tracking-wider uppercase font-mono bg-white/5 text-[#A3A3A3] border border-[#303030] px-2 py-0.5 rounded">
                                  {imgs.length} {imgs.length === 1 ? 'image' : 'images'}
                                </span>
                              ) : null
                            })()}
                          </div>
                          <p className="text-xs text-[#A3A3A3] line-clamp-2 max-w-2xl">{project.description}</p>
                          <div className="flex flex-wrap gap-1 pt-1.5">
                            {project.technologies.map((tech, idx) => (
                              <span key={idx} className="text-[11px] bg-[#1B1B1B] px-2 py-0.5 rounded text-[#A3A3A3] border border-[#303030] font-mono">{tech}</span>
                            ))}
                          </div>
                          {(() => {
                            const imgs = parseProjectImages(project.images, project.image)
                            return imgs.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 pt-2">
                                {imgs.slice(0, 6).map((img, idx) => (
                                  <img
                                    key={img.id || idx}
                                    src={img.url}
                                    alt={`${project.title} screenshot ${idx + 1}`}
                                    loading="lazy"
                                    className="w-12 h-8 rounded object-cover border border-[#303030] bg-[#1B1B1B]"
                                  />
                                ))}
                                {imgs.length > 6 && (
                                  <span className="inline-flex items-center px-2 h-8 rounded bg-[#1B1B1B] border border-[#303030] text-[10px] text-[#A3A3A3]">
                                    +{imgs.length - 6}
                                  </span>
                                )}
                              </div>
                            ) : null
                          })()}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                          <button
                            type="button"
                            onClick={() => startEditProject(project)}
                            className="text-xs text-[#FFD600] hover:bg-[#FFD600]/20 bg-[#FFD600]/15 border border-[#FFD600]/30 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(project)}
                            className="text-xs text-[#FF3333] hover:bg-[#FF3333]/20 bg-[#FF3333]/10 border border-[#FF3333]/35 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#A3A3A3] text-sm py-4">No projects added yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Experience Desk</h2>
                <p className="text-sm text-[#A3A3A3]">Manage work experience and internships synced with Portfolio &amp; Resume Builder.</p>
              </div>

              <form onSubmit={handleAddExperience} className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="exp-role" className="block text-xs font-semibold text-white mb-1.5">Role / Position</label>
                    <input
                      id="exp-role"
                      type="text"
                      value={newExperience.role}
                      onChange={(e) => setNewExperience({ ...newExperience, role: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="Frontend Developer Intern"
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-company" className="block text-xs font-semibold text-white mb-1.5">Company / Organization</label>
                    <input
                      id="exp-company"
                      type="text"
                      value={newExperience.company}
                      onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="Company Name"
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-duration" className="block text-xs font-semibold text-white mb-1.5">Duration</label>
                    <input
                      id="exp-duration"
                      type="text"
                      value={newExperience.duration}
                      onChange={(e) => setNewExperience({ ...newExperience, duration: e.target.value })}
                      className={INPUT_CLASS}
                      placeholder="Jun 2024 - Aug 2024"
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-category" className="block text-xs font-semibold text-white mb-1.5">Resume Role Filter</label>
                    <select
                      id="exp-category"
                      value={newExperience.category}
                      onChange={(e) => setNewExperience({ ...newExperience, category: e.target.value })}
                      className={INPUT_CLASS}
                    >
                      <option value="all">All Roles</option>
                      {SUPPORTED_ROLES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="exp-description" className="block text-xs font-semibold text-white mb-1.5">Responsibilities &amp; Impact</label>
                  <textarea
                    id="exp-description"
                    rows={3}
                    value={newExperience.description}
                    onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                    className={`${INPUT_CLASS} resize-none`}
                    placeholder="Built responsive React components and integrated REST APIs..."
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-[#FFD600] text-[#090909] font-semibold font-semibold rounded-xl hover:bg-[#FFE033] transition-colors text-sm disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading ? 'Saving...' : 'Add Experience Entry'}
                  </button>
                </div>
              </form>

              <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4 text-white">Active Experience Entries</h3>
                <div className="grid gap-3">
                  {data.experience && data.experience.length > 0 ? (
                    data.experience.map((exp) => (
                      <div key={exp.id} className="p-4 bg-[#090909] border border-[#303030] rounded-xl flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div className="space-y-1 min-w-0">
                          <h4 className="font-bold text-white text-base">
                            {exp.role}{exp.company ? ` — ${exp.company}` : ''}
                          </h4>
                          <p className="text-xs text-[#FFD600] font-mono">{exp.duration}</p>
                          <p className="text-xs text-[#A3A3A3] max-w-2xl">{exp.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('experience', exp.id)}
                          className="text-xs text-[#FF3333] hover:bg-[#FF3333]/20 bg-[#FF3333]/10 border border-[#FF3333]/35 px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 self-end sm:self-start cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#A3A3A3] text-sm py-4">No experience entries saved yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'education' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Education Desk</h2>
                <p className="text-sm text-[#A3A3A3]">Configure academic records.</p>
              </div>

              <form onSubmit={handleUpdateEducation} className="space-y-6">
                <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-[#FFD600]">10th Grade / Secondary School</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="edu-tenth-school" className="block text-xs font-semibold text-white mb-1.5">School Name</label>
                      <input
                        id="edu-tenth-school"
                        type="text"
                        value={educationForm.tenth.school}
                        onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, school: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-tenth-board" className="block text-xs font-semibold text-white mb-1.5">Board</label>
                      <input
                        id="edu-tenth-board"
                        type="text"
                        value={educationForm.tenth.board}
                        onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, board: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-tenth-pct" className="block text-xs font-semibold text-white mb-1.5">Percentage</label>
                      <input
                        id="edu-tenth-pct"
                        type="text"
                        value={educationForm.tenth.percentage}
                        onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, percentage: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-tenth-year" className="block text-xs font-semibold text-white mb-1.5">Year</label>
                      <input
                        id="edu-tenth-year"
                        type="text"
                        value={educationForm.tenth.year}
                        onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, year: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-[#FFD600]">Polytechnic / Diploma</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="edu-diploma-inst" className="block text-xs font-semibold text-white mb-1.5">Institute Name</label>
                      <input
                        id="edu-diploma-inst"
                        type="text"
                        value={educationForm.diploma.institute}
                        onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, institute: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-diploma-branch" className="block text-xs font-semibold text-white mb-1.5">Branch</label>
                      <input
                        id="edu-diploma-branch"
                        type="text"
                        value={educationForm.diploma.branch}
                        onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, branch: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-diploma-pct" className="block text-xs font-semibold text-white mb-1.5">Percentage</label>
                      <input
                        id="edu-diploma-pct"
                        type="text"
                        value={educationForm.diploma.percentage}
                        onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, percentage: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-diploma-year" className="block text-xs font-semibold text-white mb-1.5">Year</label>
                      <input
                        id="edu-diploma-year"
                        type="text"
                        value={educationForm.diploma.year}
                        onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, year: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-[#FFD600]">Bachelor&apos;s Degree</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                      <label htmlFor="edu-bach-college" className="block text-xs font-semibold text-white mb-1.5">College / University</label>
                      <input
                        id="edu-bach-college"
                        type="text"
                        value={educationForm.bachelors.college}
                        onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, college: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-bach-degree" className="block text-xs font-semibold text-white mb-1.5">Degree</label>
                      <input
                        id="edu-bach-degree"
                        type="text"
                        value={educationForm.bachelors.degree}
                        onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, degree: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-bach-branch" className="block text-xs font-semibold text-white mb-1.5">Branch</label>
                      <input
                        id="edu-bach-branch"
                        type="text"
                        value={educationForm.bachelors.branch}
                        onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, branch: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-bach-cgpa" className="block text-xs font-semibold text-white mb-1.5">CGPA</label>
                      <input
                        id="edu-bach-cgpa"
                        type="text"
                        value={educationForm.bachelors.cgpa}
                        onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, cgpa: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="edu-bach-year" className="block text-xs font-semibold text-white mb-1.5">Year</label>
                      <input
                        id="edu-bach-year"
                        type="text"
                        value={educationForm.bachelors.year}
                        onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, year: e.target.value } })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-6 py-3 bg-[#FFD600] hover:bg-[#FFE033] font-semibold text-[#090909] text-sm rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    {actionLoading ? 'Saving...' : 'Save Education Details'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'certifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Certifications Log</h2>
                <p className="text-sm text-[#A3A3A3]">Add and manage verified certifications.</p>
              </div>

              <form onSubmit={handleAddCertification} className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cert-title" className="block text-xs font-semibold text-white mb-1.5">Certification Title</label>
                    <input
                      id="cert-title"
                      type="text"
                      value={newCertification.title}
                      onChange={(e) => setNewCertification({ ...newCertification, title: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="cert-issuer" className="block text-xs font-semibold text-white mb-1.5">Issuing Organization</label>
                    <input
                      id="cert-issuer"
                      type="text"
                      value={newCertification.issuer}
                      onChange={(e) => setNewCertification({ ...newCertification, issuer: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="cert-year" className="block text-xs font-semibold text-white mb-1.5">Year</label>
                    <input
                      id="cert-year"
                      type="text"
                      value={newCertification.year}
                      onChange={(e) => setNewCertification({ ...newCertification, year: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cert-url" className="block text-xs font-semibold text-white mb-1.5">Credential URL</label>
                    <input
                      id="cert-url"
                      type="text"
                      value={newCertification.credentialUrl}
                      onChange={(e) => setNewCertification({ ...newCertification, credentialUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-[#FFD600] text-[#090909] font-semibold font-semibold rounded-xl hover:bg-[#FFE033] transition-colors text-sm disabled:opacity-40 cursor-pointer"
                  >
                    Add Certification
                  </button>
                </div>
              </form>

              <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4 text-white">Active Certifications</h3>
                <div className="grid gap-3">
                  {data.certifications && data.certifications.length > 0 ? (
                    data.certifications.map((cert) => (
                      <div key={cert.id} className="p-4 bg-[#090909] border border-[#303030] rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="min-w-0">
                          <h4 className="font-bold text-white text-base truncate">{cert.title}</h4>
                          <p className="text-xs text-[#A3A3A3] font-medium flex items-center gap-1.5 pt-0.5">
                            <span>{cert.issuer}</span>
                            <span className="w-1 h-1 rounded-full bg-[#CCCCCC]" />
                            <span>{cert.year}</span>
                          </p>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-[#FFD600] hover:underline block pt-1 truncate max-w-xl"
                            >
                              {cert.credentialUrl}
                            </a>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('certifications', cert.id)}
                          className="text-xs text-[#FF3333] hover:bg-[#FF3333]/20 bg-[#FF3333]/10 border border-[#FF3333]/35 px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 self-end sm:self-start cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#A3A3A3] text-sm py-4">No active certifications populated.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'resume' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    Resume Management
                  </h2>
                  <p className="text-sm text-[#A3A3A3]">
                    Tailor role-specific executive summaries used across the ATS and HR resume
                    exports.
                  </p>
                </div>
                <Link
                  href="/resume"
                  className="px-5 py-2.5 bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-semibold rounded-xl text-sm transition-colors"
                >
                  Open Live Resume Builder ↗
                </Link>
              </div>

              <form
                onSubmit={handleSaveProfileSummary}
                className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor="resume-role-select"
                    className="block text-xs font-semibold text-white mb-1.5"
                  >
                    Target Role
                  </label>
                  <select
                    id="resume-role-select"
                    value={summaryRole}
                    onChange={(e) => setSummaryRole(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {SUPPORTED_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="resume-role-summary"
                    className="block text-xs font-semibold text-white mb-1.5"
                  >
                    Role Summary Text
                  </label>
                  <textarea
                    id="resume-role-summary"
                    rows={4}
                    value={summaryText}
                    onChange={(e) =>
                      setSummaryDrafts({ ...summaryDrafts, [summaryRole]: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 bg-[#FFD600] text-[#090909] font-semibold rounded-xl hover:bg-[#FFE033] transition-colors text-sm disabled:opacity-40 cursor-pointer"
                >
                  Save Resume Summary
                </button>
              </form>
            </div>
          )}

          {activeTab === 'messages' && (
            <ContactMessagesManager messages={messages} onStatus={showStatus} />
          )}

          {activeTab === 'learning-management' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    Learning Management
                  </h2>
                  <p className="text-sm text-[#A3A3A3]">
                    Manage public learning milestones and structured portfolio learning roadmaps.
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-[#303030] bg-[#1B1B1B] p-1">
                  <button
                    type="button"
                    onClick={() => setLearningSubTab('progress')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      learningSubTab === 'progress'
                        ? 'bg-[#FFD600] text-[#090909]'
                        : 'text-[#A3A3A3] hover:text-white'
                    }`}
                  >
                    My Progress ({progressItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLearningSubTab('roadmaps')}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      learningSubTab === 'roadmaps'
                        ? 'bg-[#FFD600] text-[#090909]'
                        : 'text-[#A3A3A3] hover:text-white'
                    }`}
                  >
                    Learning Roadmaps ({learningPaths.length})
                  </button>
                </div>
              </div>

              {learningSubTab === 'progress' ? (
                <ProgressManager items={progressItems} onStatus={showStatus} />
              ) : (
                <LearningAreaManager paths={learningPaths} onStatus={showStatus} />
              )}
            </div>
          )}

          {activeTab === 'working-projects' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Working Projects</h2>
                <p className="text-sm text-[#A3A3A3]">
                  Manage Landing Page Projects (L→R marquee) and Product &amp; Service-Based
                  Projects (R→L marquee).
                </p>
              </div>
              <WorkingProjectsManager items={workingProjects} onStatus={showStatus} />
            </div>
          )}

          {activeTab === 'english-practice' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  English Speaking Practice (Private)
                </h2>
                <p className="text-sm text-[#A3A3A3]">
                  Private interview speaking workspace with browser voice recording and authenticated
                  storage.
                </p>
              </div>
              <EnglishPracticeManager
                topics={englishTopics}
                recordings={englishRecordings}
                onStatus={showStatus}
              />
            </div>
          )}

          {activeTab === 'tech-stack' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Tech Stack Management
                </h2>
                <p className="text-sm text-[#A3A3A3]">
                  Curate categorized Frontend, Backend, Database, and CS Fundamentals skills with
                  real levels and resources.
                </p>
              </div>
              <TechStackManager items={techStackItems} onStatus={showStatus} />
            </div>
          )}

          {activeTab === 'social-media' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Social Media Management
                </h2>
                <p className="text-sm text-[#A3A3A3]">
                  Manage Instagram, Facebook, and Pinterest accounts, manual growth stats, and
                  content calendar ideas.
                </p>
              </div>
              <SocialMediaManager
                accounts={socialAccounts}
                posts={socialPosts}
                onStatus={showStatus}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Admin Settings</h2>
                <p className="text-sm text-[#A3A3A3]">
                  Active Firebase session diagnostics and environment isolation details.
                </p>
              </div>

              <div className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl border border-[#303030] bg-[#090909] p-4">
                    <p className="text-xs font-mono text-[#A3A3A3] uppercase">Signed-In Admin</p>
                    <p className="font-semibold text-white mt-1 break-all">
                      {user.email || 'Unknown'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#303030] bg-[#090909] p-4">
                    <p className="text-xs font-mono text-[#A3A3A3] uppercase">Verified UID</p>
                    <p className="font-mono text-xs text-[#FFD600] mt-1 break-all">{user.uid}</p>
                  </div>
                  <div className="rounded-xl border border-[#303030] bg-[#090909] p-4">
                    <p className="text-xs font-mono text-[#A3A3A3] uppercase">Firebase Project</p>
                    <p className="font-mono text-xs text-white mt-1">
                      {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'Not configured'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#303030] bg-[#090909] p-4">
                    <p className="text-xs font-mono text-[#A3A3A3] uppercase">
                      Environment Separation
                    </p>
                    <p className="text-xs text-[#D1D5DB] mt-1">
                      Admin writes `/adminData/*` and public portfolio nodes; Learner Studio is
                      isolated under `/learnerData/&lt;learnerUid&gt;`.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
