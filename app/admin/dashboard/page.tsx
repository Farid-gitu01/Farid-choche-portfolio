'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AdminAuthProvider'
import { useEffect, useState } from 'react'
import { authService } from '@/lib/firebase-auth'
import { db } from '@/lib/firebase-db'
import { SUPPORTED_ROLES } from '@/lib/site-config'
import {
  extractProfileSummary,
  parseExperienceCollection,
  parseProjectsCollection,
  parseSkillsCollection,
  type CertificationItem,
  type EducationData,
  type ExperienceItem,
  type ProfileData,
  type ProjectItem,
  type SkillItem,
} from '@/lib/portfolio-data'
import { motion, AnimatePresence, Variants } from 'framer-motion'

const Icons = {
  Profile: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Skills: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  Projects: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
  Experience: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
  Education: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>,
  Certifications: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" /></svg>,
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
  icon: () => React.ReactNode
}

function AdminSidebar({
  navigationItems,
  activeTab,
  onSelectTab,
  userEmail,
  onLogout,
}: {
  navigationItems: NavItem[]
  activeTab: string
  onSelectTab: (id: string) => void
  userEmail: string | null
  onLogout: () => void
}) {
  return (
    <div className="flex flex-col h-full bg-zinc-900 border-r border-white/10 text-gray-200">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
          Admin Console
        </h1>
        <p className="text-xs text-gray-400 mt-1">Live Engine Controller</p>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {navigationItems.map((item) => {
          const IconComponent = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}>
                <IconComponent />
              </span>
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-xs font-bold text-blue-400 uppercase">
            {userEmail ? userEmail.substring(0, 2) : 'AD'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{userEmail}</p>
            <p className="text-[10px] text-gray-500 truncate">System Operator</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600/10 text-red-400 border border-red-500/20 font-medium hover:bg-red-600/20 transition-all text-xs"
        >
          <Icons.Logout />
          Sign Out Session
        </button>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [data, setData] = useState<DashboardData>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const [profileForm, setProfileForm] = useState<ProfileData>({})
  const [newSkill, setNewSkill] = useState({ name: '', category: 'frontend', level: 90 })
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    image: '',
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
    if (!authLoading && !user) {
      router.push('/admin/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (!user) return

    let initialLoaded = false
    const finishLoading = () => {
      if (!initialLoaded) {
        initialLoaded = true
        setLoading(false)
      }
    }

    const profileUnsub = db.subscribe('profile', (raw) => {
      const profileData = raw as ProfileData | null
      if (profileData) {
        setData((prev) => ({ ...prev, profile: profileData }))
        setProfileForm(profileData)
      }
      finishLoading()
    })

    const skillsUnsub = db.subscribe('skills', (skillsData: unknown) => {
      const skillsArray = parseSkillsCollection(skillsData)
      setData((prev) => ({ ...prev, skills: skillsArray }))
    })

    const projectsUnsub = db.subscribe('projects', (projectsData: unknown) => {
      const projectsArray = parseProjectsCollection(projectsData)
      setData((prev) => ({ ...prev, projects: projectsArray }))
    })

    const experienceUnsub = db.subscribe('experience', (expData: unknown) => {
      const expArray = parseExperienceCollection(expData)
      setData((prev) => ({ ...prev, experience: expArray }))
    })

    const educationUnsub = db.subscribe('education', (raw) => {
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
    })

    const certificationsUnsub = db.subscribe('certifications', (raw) => {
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
    })

    const profileSummariesUnsub = db.subscribe('profileSummaries', (raw) => {
      const summariesData = raw as DashboardData['profileSummaries'] | null
      setData((prev) => ({ ...prev, profileSummaries: summariesData || {} }))
    })

    return () => {
      if (profileUnsub) profileUnsub()
      if (skillsUnsub) skillsUnsub()
      if (projectsUnsub) projectsUnsub()
      if (experienceUnsub) experienceUnsub()
      if (educationUnsub) educationUnsub()
      if (certificationsUnsub) certificationsUnsub()
      if (profileSummariesUnsub) profileSummariesUnsub()
    }
  }, [user])

  const handleLogout = async () => {
    try {
      await authService.signOut()
      router.push('/admin/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await db.update('profile', profileForm)
      showStatus('success', 'Profile metadata updated successfully!')
    } catch (err) {
      console.error('Error updating profile:', err)
      showStatus('error', 'Failed to update profile changes.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSkill.name.trim()) return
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

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProject.title.trim()) return
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      const formattedProject = {
        ...newProject,
        title: newProject.title.trim(),
        technologies: newProject.technologies
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }
      await db.set(`projects/${id}`, formattedProject)
      setNewProject({
        title: '',
        description: '',
        image: '',
        technologies: '',
        link: '',
        github: '',
        featured: false,
      })
      showStatus('success', 'Project added successfully!')
    } catch (err) {
      console.error('Error writing project record:', err)
      showStatus('error', 'Failed to add project.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newExperience.role.trim() || !newExperience.company.trim()) return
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
    if (!newCertification.title.trim()) return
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
      // Handle both flat IDs (`skills/{id}`) and legacy nested IDs (`skills/{role}_{id}`)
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

  const tabVariants: Variants = {
    hidden: { opacity: 0, x: 15 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-blue-500/30 border-t-blue-500 animate-spin" />
          <p className="text-gray-400 font-medium">Loading Portfolio Workspace...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const navigationItems: NavItem[] = [
    { id: 'profile', label: 'Profile Settings', icon: Icons.Profile },
    { id: 'skills', label: 'Skills Inventory', icon: Icons.Skills },
    { id: 'projects', label: 'Project Showcases', icon: Icons.Projects },
    { id: 'experience', label: 'Experience Desk', icon: Icons.Experience },
    { id: 'education', label: 'Education Desk', icon: Icons.Education },
    { id: 'certifications', label: 'Certifications Log', icon: Icons.Certifications },
  ]

  const handleSelectTab = (id: string) => {
    setActiveTab(id)
    setMobileSidebarOpen(false)
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-gray-100 flex flex-col md:flex-row">
      <aside className="hidden md:block w-64 lg:w-72 fixed h-full inset-y-0 left-0 z-20">
        <AdminSidebar
          navigationItems={navigationItems}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          userEmail={user.email}
          onLogout={handleLogout}
        />
      </aside>

      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-zinc-900 border-b border-white/10 sticky top-0 z-30">
        <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          Admin Console
        </h1>
        <button
          type="button"
          aria-label="Open admin sidebar"
          onClick={() => setMobileSidebarOpen(true)}
          className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Icons.Menu />
        </button>
      </header>

      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 bottom-0 left-0 w-72 max-w-[85vw]"
            >
              <div className="absolute top-4 right-4 z-50">
                <button
                  type="button"
                  aria-label="Close admin sidebar"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg bg-zinc-800 text-gray-400 hover:text-white"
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1 md:pl-64 lg:pl-72 min-w-0 min-h-screen flex flex-col">
        <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 md:py-10">
          {statusMessage && (
            <div
              role="status"
              className={`mb-6 px-4 py-3 rounded-lg border text-sm ${
                statusMessage.type === 'success'
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div key="profile" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div className="mb-2">
                  <h2 className="text-2xl font-bold text-white tracking-tight">Profile Canvas</h2>
                  <p className="text-sm text-gray-400">Update presentation details, contact info, and social links.</p>
                </div>

                <form onSubmit={handleUpdateProfile} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-6 backdrop-blur-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="profile-name" className="block text-xs font-semibold text-gray-300 mb-1.5">Display Identity Name</label>
                      <input
                        id="profile-name"
                        type="text"
                        value={profileForm.name || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-title" className="block text-xs font-semibold text-gray-300 mb-1.5">Professional Title Line</label>
                      <input
                        id="profile-title"
                        type="text"
                        value={profileForm.title || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="profile-summary" className="block text-xs font-semibold text-gray-300 mb-1.5">Hero Summary</label>
                      <input
                        id="profile-summary"
                        type="text"
                        value={profileForm.summary || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-email" className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
                      <input
                        id="profile-email"
                        type="email"
                        value={profileForm.email || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-phone" className="block text-xs font-semibold text-gray-300 mb-1.5">Phone Number</label>
                      <input
                        id="profile-phone"
                        type="text"
                        value={profileForm.phone || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-location" className="block text-xs font-semibold text-gray-300 mb-1.5">Location</label>
                      <input
                        id="profile-location"
                        type="text"
                        value={profileForm.location || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-image" className="block text-xs font-semibold text-gray-300 mb-1.5">Profile Image Path / URL</label>
                      <input
                        id="profile-image"
                        type="text"
                        value={profileForm.profileImage || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, profileImage: e.target.value })}
                        placeholder="/profile.jpg"
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-github" className="block text-xs font-semibold text-gray-300 mb-1.5">GitHub URL</label>
                      <input
                        id="profile-github"
                        type="url"
                        value={profileForm.github || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-linkedin" className="block text-xs font-semibold text-gray-300 mb-1.5">LinkedIn URL</label>
                      <input
                        id="profile-linkedin"
                        type="url"
                        value={profileForm.linkedin || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-about-title" className="block text-xs font-semibold text-gray-300 mb-1.5">About Section Header</label>
                      <input
                        id="profile-about-title"
                        type="text"
                        value={profileForm.aboutTitle || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, aboutTitle: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-about-subtitle" className="block text-xs font-semibold text-gray-300 mb-1.5">About Section Subtitle Tag</label>
                      <input
                        id="profile-about-subtitle"
                        type="text"
                        value={profileForm.aboutSubtitle || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, aboutSubtitle: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="profile-bio1" className="block text-xs font-semibold text-gray-300 mb-1.5">Primary Biography Paragraph</label>
                      <textarea
                        id="profile-bio1"
                        rows={3}
                        value={profileForm.bioParagraph1 || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, bioParagraph1: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-bio2" className="block text-xs font-semibold text-gray-300 mb-1.5">Secondary Biography Paragraph</label>
                      <textarea
                        id="profile-bio2"
                        rows={3}
                        value={profileForm.bioParagraph2 || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, bioParagraph2: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                    <div>
                      <label htmlFor="profile-exp-years" className="block text-xs font-semibold text-gray-300 mb-1.5">Experience (Years)</label>
                      <input
                        id="profile-exp-years"
                        type="text"
                        value={profileForm.experienceYears || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, experienceYears: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-projects-count" className="block text-xs font-semibold text-gray-300 mb-1.5">Completed Work Units</label>
                      <input
                        id="profile-projects-count"
                        type="text"
                        value={profileForm.projectsCompleted || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, projectsCompleted: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-clients-count" className="block text-xs font-semibold text-gray-300 mb-1.5">Satisfied Client Units</label>
                      <input
                        id="profile-clients-count"
                        type="text"
                        value={profileForm.clientsSatisfied || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, clientsSatisfied: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="profile-tech-count" className="block text-xs font-semibold text-gray-300 mb-1.5">Core System Stack Count</label>
                      <input
                        id="profile-tech-count"
                        type="text"
                        value={profileForm.technologiesCount || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, technologiesCount: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 text-sm disabled:opacity-40 transition-colors shadow-lg shadow-blue-600/15"
                    >
                      {actionLoading ? 'Saving...' : 'Commit Database Changes'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'skills' && (
              <motion.div key="skills" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Skills Capability Desk</h2>
                  <p className="text-sm text-gray-400">Append stack modules or delete redundant data blocks directly.</p>
                </div>

                <form onSubmit={handleAddSkill} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end backdrop-blur-sm">
                  <div className="sm:col-span-2">
                    <label htmlFor="skill-name" className="block text-xs font-semibold text-gray-300 mb-1.5">Skill Label Name</label>
                    <input
                      id="skill-name"
                      type="text"
                      placeholder="e.g. TypeScript"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="skill-category" className="block text-xs font-semibold text-gray-300 mb-1.5">Target Classification</label>
                    <select
                      id="skill-category"
                      value={newSkill.category}
                      onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="frontend">Frontend</option>
                      <option value="backend">Backend</option>
                      <option value="database">Database</option>
                      <option value="tools">Tools</option>
                      <option value="programming">Core Fundamentals</option>
                      <option value="data & analytics">Data &amp; Analytics</option>
                      <option value="digitalmarketing">Digital Marketing</option>
                      <option value="dataentry">Data Entry</option>
                    </select>
                  </div>
                  <div>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm shadow-lg shadow-blue-600/15 disabled:opacity-40"
                    >
                      {actionLoading ? 'Writing...' : 'Push Skill'}
                    </button>
                  </div>
                </form>

                {/* Role-based Profile Summaries synced with Resume Builder */}
                <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 backdrop-blur-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">Target Role Resume Summary</h3>
                      <p className="text-xs text-gray-400">Synced directly with the Resume Builder role selector.</p>
                    </div>
                    <select
                      aria-label="Target role for profile summary"
                      value={summaryRole}
                      onChange={(e) => setSummaryRole(e.target.value)}
                      className="px-3 py-2 bg-neutral-900 text-xs text-white border border-white/10 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 font-semibold"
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
                        placeholder="Provide professional summary segment specific to the selected role..."
                        value={summaryText}
                        onChange={(e) =>
                          setSummaryDrafts((prev) => ({
                            ...prev,
                            [summaryRole]: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-y leading-relaxed"
                      />
                    </div>
                    <div>
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 text-sm disabled:opacity-40 transition-colors shadow-lg shadow-blue-600/15"
                      >
                        {actionLoading ? 'Saving Summary...' : 'Save Profile Summary'}
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-bold mb-4 text-white">Active Core Skills</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {data.skills && data.skills.length > 0 ? (
                      data.skills.map((skill) => (
                        <div key={skill.id} className="p-4 bg-neutral-900/60 border border-white/5 rounded-xl flex justify-between items-center transition-all hover:border-white/10">
                          <div>
                            <span className="font-semibold text-white tracking-wide block">{skill.name}</span>
                            <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase tracking-wider font-bold text-gray-400 mt-1 inline-block">{skill.category}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('skills', skill.id)}
                            className="text-xs text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-md font-medium transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm col-span-2 py-4">No active core skills logs found matching target structures.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'projects' && (
              <motion.div key="projects" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Project Matrix Center</h2>
                  <p className="text-sm text-gray-400">Deploy structural portfolio showcase project nodes directly into database references.</p>
                </div>

                <form onSubmit={handleAddProject} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="project-title" className="block text-xs font-semibold text-gray-300 mb-1.5">Project Title Name</label>
                      <input
                        id="project-title"
                        type="text"
                        value={newProject.title}
                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Project Omega"
                      />
                    </div>
                    <div>
                      <label htmlFor="project-tech" className="block text-xs font-semibold text-gray-300 mb-1.5">System Technology Matrix (Comma Separated)</label>
                      <input
                        id="project-tech"
                        type="text"
                        value={newProject.technologies}
                        onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="React, Next.js, Firebase"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="project-desc" className="block text-xs font-semibold text-gray-300 mb-1.5">Functional Objective Description</label>
                    <textarea
                      id="project-desc"
                      rows={3}
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                      placeholder="High fidelity operational interface engine..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="project-image" className="block text-xs font-semibold text-gray-300 mb-1.5">Visual Assets Path / URL</label>
                      <input
                        id="project-image"
                        type="text"
                        value={newProject.image}
                        onChange={(e) => setNewProject({ ...newProject, image: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="/car-selling-platform.png"
                      />
                    </div>
                    <div>
                      <label htmlFor="project-link" className="block text-xs font-semibold text-gray-300 mb-1.5">Live Demo URL</label>
                      <input
                        id="project-link"
                        type="text"
                        value={newProject.link}
                        onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="https://app.domain.live"
                      />
                    </div>
                    <div>
                      <label htmlFor="project-github" className="block text-xs font-semibold text-gray-300 mb-1.5">GitHub Repository Link</label>
                      <input
                        id="project-github"
                        type="text"
                        value={newProject.github}
                        onChange={(e) => setNewProject({ ...newProject, github: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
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
                      className="w-4 h-4 bg-neutral-900 border border-white/10 rounded accent-blue-500 focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="featured" className="text-xs font-medium text-gray-300 select-none cursor-pointer">
                      Elevate project node configuration as Featured Priority flag
                    </label>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm shadow-lg shadow-blue-600/15 disabled:opacity-40"
                    >
                      Insert Project Record
                    </button>
                  </div>
                </form>

                <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-bold mb-4 text-white">Active Projects Index Array</h3>
                  <div className="grid gap-3">
                    {data.projects && data.projects.length > 0 ? (
                      data.projects.map((project) => (
                        <div key={project.id} className="p-4 bg-neutral-900/60 border border-white/5 rounded-xl flex flex-col sm:flex-row justify-between items-start gap-4 transition-all hover:border-white/10">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-white text-base truncate">{project.title}</h4>
                              {project.featured && (
                                <span className="text-[9px] tracking-widest uppercase font-extrabold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">
                                  Featured Priority
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 line-clamp-2 max-w-2xl">{project.description}</p>
                            <div className="flex flex-wrap gap-1 pt-1.5">
                              {project.technologies.map((tech, idx) => (
                                <span key={idx} className="text-[10px] bg-white/[0.03] px-2 py-0.5 rounded text-gray-500 border border-white/5 font-mono">{tech}</span>
                              ))}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('projects', project.id)}
                            className="text-xs text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-md font-medium transition-colors shrink-0 self-end sm:self-start"
                          >
                            Purge Record
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm py-4">No active core projects logs structured inside database nodes.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'experience' && (
              <motion.div key="experience" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Experience Desk</h2>
                  <p className="text-sm text-gray-400">Manage work experience, internships, and role-specific entries synced with Portfolio &amp; Resume Builder.</p>
                </div>

                <form onSubmit={handleAddExperience} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="exp-role" className="block text-xs font-semibold text-gray-300 mb-1.5">Role / Position</label>
                      <input
                        id="exp-role"
                        type="text"
                        value={newExperience.role}
                        onChange={(e) => setNewExperience({ ...newExperience, role: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Frontend Developer Intern"
                      />
                    </div>
                    <div>
                      <label htmlFor="exp-company" className="block text-xs font-semibold text-gray-300 mb-1.5">Company / Organization</label>
                      <input
                        id="exp-company"
                        type="text"
                        value={newExperience.company}
                        onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Company Name"
                      />
                    </div>
                    <div>
                      <label htmlFor="exp-duration" className="block text-xs font-semibold text-gray-300 mb-1.5">Duration</label>
                      <input
                        id="exp-duration"
                        type="text"
                        value={newExperience.duration}
                        onChange={(e) => setNewExperience({ ...newExperience, duration: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Jun 2024 - Aug 2024"
                      />
                    </div>
                    <div>
                      <label htmlFor="exp-category" className="block text-xs font-semibold text-gray-300 mb-1.5">Resume Role Filter</label>
                      <select
                        id="exp-category"
                        value={newExperience.category}
                        onChange={(e) => setNewExperience({ ...newExperience, category: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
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
                    <label htmlFor="exp-description" className="block text-xs font-semibold text-gray-300 mb-1.5">Responsibilities &amp; Impact</label>
                    <textarea
                      id="exp-description"
                      rows={3}
                      value={newExperience.description}
                      onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                      placeholder="Built responsive React components and integrated REST APIs..."
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm shadow-lg shadow-blue-600/15 disabled:opacity-40"
                    >
                      {actionLoading ? 'Saving...' : 'Add Experience Entry'}
                    </button>
                  </div>
                </form>

                <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-bold mb-4 text-white">Active Experience Entries</h3>
                  <div className="grid gap-3">
                    {data.experience && data.experience.length > 0 ? (
                      data.experience.map((exp) => (
                        <div key={exp.id} className="p-4 bg-neutral-900/60 border border-white/5 rounded-xl flex flex-col sm:flex-row justify-between items-start gap-4 transition-all hover:border-white/10">
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-bold text-white text-base">
                              {exp.role}{exp.company ? ` — ${exp.company}` : ''}
                            </h4>
                            <p className="text-xs text-blue-400 font-mono">{exp.duration}</p>
                            <p className="text-xs text-gray-400 max-w-2xl">{exp.description}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('experience', exp.id)}
                            className="text-xs text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-md font-medium transition-colors shrink-0 self-end sm:self-start"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm py-4">No experience entries saved yet.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'education' && (
              <motion.div key="education" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Education Track Desk</h2>
                  <p className="text-sm text-gray-400">Configure academic matrices across various institutions.</p>
                </div>

                <form onSubmit={handleUpdateEducation} className="space-y-6">
                  <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                    <h3 className="text-base font-bold text-blue-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      10th Grade / Secondary School Registry
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="sm:col-span-2 lg:col-span-1">
                        <label htmlFor="edu-tenth-school" className="block text-xs font-semibold text-gray-300 mb-1.5">School Identifier Name</label>
                        <input
                          id="edu-tenth-school"
                          type="text"
                          value={educationForm.tenth.school}
                          onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, school: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="High School Institute"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-tenth-board" className="block text-xs font-semibold text-gray-300 mb-1.5">Examination Board</label>
                        <input
                          id="edu-tenth-board"
                          type="text"
                          value={educationForm.tenth.board}
                          onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, board: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="CBSE / ICSE / State Board"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-tenth-pct" className="block text-xs font-semibold text-gray-300 mb-1.5">Aggregate Percentage (%)</label>
                        <input
                          id="edu-tenth-pct"
                          type="text"
                          value={educationForm.tenth.percentage}
                          onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, percentage: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 92%"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-tenth-year" className="block text-xs font-semibold text-gray-300 mb-1.5">Completion Year</label>
                        <input
                          id="edu-tenth-year"
                          type="text"
                          value={educationForm.tenth.year}
                          onChange={(e) => setEducationForm({ ...educationForm, tenth: { ...educationForm.tenth, year: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 2018"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                    <h3 className="text-base font-bold text-blue-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      Polytechnic / Diploma Registry
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="sm:col-span-2 lg:col-span-1">
                        <label htmlFor="edu-diploma-inst" className="block text-xs font-semibold text-gray-300 mb-1.5">Institute Name</label>
                        <input
                          id="edu-diploma-inst"
                          type="text"
                          value={educationForm.diploma.institute}
                          onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, institute: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="Polytechnic College"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-diploma-branch" className="block text-xs font-semibold text-gray-300 mb-1.5">Discipline Branch</label>
                        <input
                          id="edu-diploma-branch"
                          type="text"
                          value={educationForm.diploma.branch}
                          onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, branch: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="Computer Science Engineering"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-diploma-pct" className="block text-xs font-semibold text-gray-300 mb-1.5">Aggregate Percentage (%)</label>
                        <input
                          id="edu-diploma-pct"
                          type="text"
                          value={educationForm.diploma.percentage}
                          onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, percentage: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 88%"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-diploma-year" className="block text-xs font-semibold text-gray-300 mb-1.5">Completion Year</label>
                        <input
                          id="edu-diploma-year"
                          type="text"
                          value={educationForm.diploma.year}
                          onChange={(e) => setEducationForm({ ...educationForm, diploma: { ...educationForm.diploma, year: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 2021"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                    <h3 className="text-base font-bold text-blue-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      University Undergraduate / Bachelors Matrix
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div className="sm:col-span-2 lg:col-span-1">
                        <label htmlFor="edu-bach-college" className="block text-xs font-semibold text-gray-300 mb-1.5">College / University</label>
                        <input
                          id="edu-bach-college"
                          type="text"
                          value={educationForm.bachelors.college}
                          onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, college: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="University Name"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-bach-degree" className="block text-xs font-semibold text-gray-300 mb-1.5">Degree</label>
                        <input
                          id="edu-bach-degree"
                          type="text"
                          value={educationForm.bachelors.degree}
                          onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, degree: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. B.E. / B.Tech"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-bach-branch" className="block text-xs font-semibold text-gray-300 mb-1.5">Discipline Branch</label>
                        <input
                          id="edu-bach-branch"
                          type="text"
                          value={educationForm.bachelors.branch}
                          onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, branch: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. ECS Engineering"
                        />
                      </div>
                      <div>
                        <label htmlFor="edu-bach-cgpa" className="block text-xs font-semibold text-gray-300 mb-1.5">Cumulative CGPA</label>
                        <input
                          id="edu-bach-cgpa"
                          type="text"
                          value={educationForm.bachelors.cgpa}
                          onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, cgpa: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 7.5"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-1">
                        <label htmlFor="edu-bach-year" className="block text-xs font-semibold text-gray-300 mb-1.5">Completion Year</label>
                        <input
                          id="edu-bach-year"
                          type="text"
                          value={educationForm.bachelors.year}
                          onChange={(e) => setEducationForm({ ...educationForm, bachelors: { ...educationForm.bachelors, year: e.target.value } })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 2024"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 font-bold tracking-wide text-white text-sm rounded-lg shadow-lg shadow-blue-600/15 transition-all disabled:opacity-40"
                    >
                      {actionLoading ? 'Updating System Matrix...' : 'Commit Complete Academic References'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'certifications' && (
              <motion.div key="certifications" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Certifications Registry Desk</h2>
                  <p className="text-sm text-gray-400">Append verify tokens and track certified credentials.</p>
                </div>

                <form onSubmit={handleAddCertification} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="cert-title" className="block text-xs font-semibold text-gray-300 mb-1.5">Certification Title</label>
                      <input
                        id="cert-title"
                        type="text"
                        value={newCertification.title}
                        onChange={(e) => setNewCertification({ ...newCertification, title: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Certified Cloud Practitioner"
                      />
                    </div>
                    <div>
                      <label htmlFor="cert-issuer" className="block text-xs font-semibold text-gray-300 mb-1.5">Issuing Organization</label>
                      <input
                        id="cert-issuer"
                        type="text"
                        value={newCertification.issuer}
                        onChange={(e) => setNewCertification({ ...newCertification, issuer: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Amazon Web Services (AWS)"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="cert-year" className="block text-xs font-semibold text-gray-300 mb-1.5">Year</label>
                      <input
                        id="cert-year"
                        type="text"
                        value={newCertification.year}
                        onChange={(e) => setNewCertification({ ...newCertification, year: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="e.g. 2025"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="cert-url" className="block text-xs font-semibold text-gray-300 mb-1.5">Verifiable Credential URL</label>
                      <input
                        id="cert-url"
                        type="text"
                        value={newCertification.credentialUrl}
                        onChange={(e) => setNewCertification({ ...newCertification, credentialUrl: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="https://credly.com/verify/token"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm shadow-lg shadow-blue-600/15 disabled:opacity-40"
                    >
                      Append Certification Document
                    </button>
                  </div>
                </form>

                <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-bold mb-4 text-white">Active Certifications Data Logs</h3>
                  <div className="grid gap-3">
                    {data.certifications && data.certifications.length > 0 ? (
                      data.certifications.map((cert) => (
                        <div key={cert.id} className="p-4 bg-neutral-900/60 border border-white/5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all hover:border-white/10">
                          <div className="min-w-0">
                            <h4 className="font-bold text-white text-base truncate">{cert.title}</h4>
                            <p className="text-xs text-gray-400 font-medium flex items-center gap-1.5 pt-0.5">
                              <span>{cert.issuer}</span>
                              <span className="w-1 h-1 rounded-full bg-zinc-600" />
                              <span className="text-neutral-500">{cert.year}</span>
                            </p>
                            {cert.credentialUrl && (
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-blue-400 hover:underline block pt-1 truncate max-w-xl"
                              >
                                {cert.credentialUrl}
                              </a>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('certifications', cert.id)}
                            className="text-xs text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-md font-medium transition-colors shrink-0 self-end sm:self-start"
                          >
                            Delete Node
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm py-4">No active certifications populated.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
