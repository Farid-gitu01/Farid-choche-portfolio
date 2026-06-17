'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AdminAuthProvider'
import { useEffect, useState } from 'react'
import { authService } from '@/lib/firebase-auth'
import { db } from '@/lib/firebase-db'
import { motion, AnimatePresence, Variants } from 'framer-motion'

// Simple SVG Icons to avoid adding external dependencies
const Icons = {
  Profile: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Skills: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  Projects: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>,
  Education: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>,
  Certifications: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>,
  Logout: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  Menu: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>,
  Close: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
}

interface ProfileData {
  name?: string
  title?: string
  aboutTitle?: string
  aboutSubtitle?: string
  bioParagraph1?: string
  bioParagraph2?: string
  experienceYears?: string
  projectsCompleted?: string
  clientsSatisfied?: string
  technologiesCount?: string
}

interface SkillData {
  id: string
  name: string
  category: string
  level: number
}

interface ProjectData {
  id: string
  title: string
  description: string
  image: string
  technologies: string[]
  link: string
  github: string
  featured: boolean
}

interface TenthEducation {
  school: string
  board: string
  percentage: string
  year: string
}

interface DiplomaEducation {
  institute: string
  branch: string
  percentage: string
  year: string
}

interface BachelorsEducation {
  college: string
  degree: string
  branch: string
  cgpa: string
  year: string
}

interface EducationData {
  tenth: TenthEducation
  diploma: DiplomaEducation
  bachelors: BachelorsEducation
}

interface CertificationData {
  id: string
  title: string
  issuer: string
  year: string
  credentialUrl: string
}

interface DashboardData {
  profile?: ProfileData
  skills?: SkillData[]
  projects?: ProjectData[]
  education?: EducationData
  certifications?: CertificationData[]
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
    featured: false
  })

  const [educationForm, setEducationForm] = useState<EducationData>({
    tenth: { school: '', board: '', percentage: '', year: '' },
    diploma: { institute: '', branch: '', percentage: '', year: '' },
    bachelors: { college: '', degree: '', branch: '', cgpa: '', year: '' }
  })

  const [newCertification, setNewCertification] = useState({
    title: '',
    issuer: '',
    year: '',
    credentialUrl: ''
  })
  
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/admin/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (!user) return

    const profileUnsub = db.subscribe('profile', (profileData: any) => {
      if (profileData) {
        setData((prev) => ({ ...prev, profile: profileData }))
        setProfileForm(profileData)
      }
    })

    const skillsUnsub = db.subscribe('skills', (skillsData: any) => {
      const skillsArray = skillsData
        ? Object.entries(skillsData).map(([id, s]: [string, any]) => ({ id, ...s }))
        : []
      setData((prev) => ({ ...prev, skills: skillsArray }))
    })

    const projectsUnsub = db.subscribe('projects', (projectsData: any) => {
      const projectsArray = projectsData
        ? Object.entries(projectsData).map(([id, p]: [string, any]) => ({ id, ...p }))
        : []
      setData((prev) => ({ ...prev, projects: projectsArray }))
    })

    const educationUnsub = db.subscribe('education', (eduData: any) => {
      if (eduData) {
        const structuralData: EducationData = {
          tenth: { school: eduData.tenth?.school || '', board: eduData.tenth?.board || '', percentage: eduData.tenth?.percentage || '', year: eduData.tenth?.year || '' },
          diploma: { institute: eduData.diploma?.institute || '', branch: eduData.diploma?.branch || '', percentage: eduData.diploma?.percentage || '', year: eduData.diploma?.year || '' },
          bachelors: { college: eduData.bachelors?.college || '', degree: eduData.bachelors?.degree || '', branch: eduData.bachelors?.branch || '', cgpa: eduData.bachelors?.cgpa || '', year: eduData.bachelors?.year || '' }
        }
        setData((prev) => ({ ...prev, education: structuralData }))
        setEducationForm(structuralData)
      }
    })

    const certificationsUnsub = db.subscribe('certifications', (certData: any) => {
      const certArray = certData
        ? Object.entries(certData).map(([id, c]: [string, any]) => ({ id, ...c }))
        : []
      setData((prev) => ({ ...prev, certifications: certArray }))
    })

    setLoading(false)

    return () => {
      if (profileUnsub) profileUnsub()
      if (skillsUnsub) skillsUnsub()
      if (projectsUnsub) projectsUnsub()
      if (educationUnsub) educationUnsub()
      if (certificationsUnsub) certificationsUnsub()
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
      await db.set('profile', profileForm)
      alert('Profile metadata updated successfully!')
    } catch (err) {
      console.error('Error updating profile:', err)
      alert('Failed to update profile changes.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSkill.name) return
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      await db.set(`skills/${id}`, newSkill)
      setNewSkill({ name: '', category: 'frontend', level: 90 })
    } catch (err) {
      console.error('Error creating skill:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProject.title) return
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      const formattedProject = {
        ...newProject,
        technologies: newProject.technologies.split(',').map(t => t.trim()).filter(Boolean)
      }
      await db.set(`projects/${id}`, formattedProject)
      setNewProject({ title: '', description: '', image: '', technologies: '', link: '', github: '', featured: false })
    } catch (err) {
      console.error('Error writing project record:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleUpdateEducation = async (e: React.FormEvent) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await db.set('education', educationForm)
      alert('Education parameters updated successfully!')
    } catch (err) {
      console.error('Error updating education references:', err)
      alert('Failed to save education matrix config.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAddCertification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCertification.title) return
    setActionLoading(true)
    try {
      const id = Date.now().toString()
      await db.set(`certifications/${id}`, newCertification)
      setNewCertification({ title: '', issuer: '', year: '', credentialUrl: '' })
      alert('Certification document registry append complete!')
    } catch (err) {
      console.error('Error writing certification structural node:', err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteItem = async (nodePath: string, itemId: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    try {
      await db.set(`${nodePath}/${itemId}`, null)
    } catch (err) {
      console.error(`Error deleting from ${nodePath}:`, err)
    }
  }

  const tabVariants: Variants = {
    hidden: { opacity: 0, x: 15 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } }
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

  const navigationItems = [
    { id: 'profile', label: 'Profile Settings', icon: Icons.Profile },
    { id: 'skills', label: 'Skills Inventory', icon: Icons.Skills },
    { id: 'projects', label: 'Project Showcases', icon: Icons.Projects },
    { id: 'education', label: 'Education Desk', icon: Icons.Education },
    { id: 'certifications', label: 'Certifications Log', icon: Icons.Certifications },
  ]

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-zinc-900 border-r border-white/10 text-gray-200">
      {/* Brand Context */}
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
          Admin Console
        </h1>
        <p className="text-xs text-gray-400 mt-1">Live Engine Controller</p>
      </div>

      {/* Navigation Links Group */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {navigationItems.map((item) => {
          const IconComponent = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id)
                setMobileSidebarOpen(false)
              }}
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

      {/* User Context & Actions Footer */}
      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-xs font-bold text-blue-400 uppercase">
            {user.email ? user.email.substring(0, 2) : 'AD'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{user.email}</p>
            <p className="text-[10px] text-gray-500 truncate">System Operator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600/10 text-red-400 border border-red-500/20 font-medium hover:bg-red-600/20 transition-all text-xs"
        >
          <Icons.Logout />
          Sign Out Session
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-neutral-950 text-gray-100 flex flex-col md:flex-row">
      
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 lg:w-72 fixed h-full inset-y-0 left-0 z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Top Navigation Banner */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-zinc-900 border-b border-white/10 sticky top-0 z-30">
        <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          Admin Console
        </h1>
        <button 
          onClick={() => setMobileSidebarOpen(true)}
          className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Icons.Menu />
        </button>
      </header>

      {/* Mobile Animated Slide-out Sidebar Drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            {/* Backdrop Mask */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            {/* Sidebar Shell */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 bottom-0 left-0 w-72 max-w-[85vw]"
            >
              <div className="absolute top-4 right-4 z-50">
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg bg-zinc-800 text-gray-400 hover:text-white"
                >
                  <Icons.Close />
                </button>
              </div>
              <SidebarContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Primary Workspace Interface Area */}
      <main className="flex-1 md:pl-64 lg:pl-72 min-w-0 min-h-screen flex flex-col">
        <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 md:py-10">
          
          {/* Active Matrix View Router */}
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div key="profile" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div className="mb-2">
                  <h2 className="text-2xl font-bold text-white tracking-tight">Profile Canvas</h2>
                  <p className="text-sm text-gray-400">Mutate base presentation statements and static matrix metrics layout config.</p>
                </div>

                <form onSubmit={handleUpdateProfile} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-6 backdrop-blur-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Display Identity Name</label>
                      <input
                        type="text"
                        value={profileForm.name || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Professional Title Line</label>
                      <input
                        type="text"
                        value={profileForm.title || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">About Section Header</label>
                      <input
                        type="text"
                        value={profileForm.aboutTitle || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, aboutTitle: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">About Section Subtitle Tag</label>
                      <input
                        type="text"
                        value={profileForm.aboutSubtitle || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, aboutSubtitle: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Primary Biography Paragraph</label>
                      <textarea
                        rows={3}
                        value={profileForm.bioParagraph1 || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, bioParagraph1: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Secondary Biography Paragraph</label>
                      <textarea
                        rows={3}
                        value={profileForm.bioParagraph2 || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, bioParagraph2: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Experience (Years)</label>
                      <input
                        type="text"
                        value={profileForm.experienceYears || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, experienceYears: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Completed Work Units</label>
                      <input
                        type="text"
                        value={profileForm.projectsCompleted || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, projectsCompleted: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Satisfied Client Units</label>
                      <input
                        type="text"
                        value={profileForm.clientsSatisfied || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, clientsSatisfied: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Core System Stack Count</label>
                      <input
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
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Skill Label Name</label>
                    <input
                      type="text"
                      placeholder="e.g. TypeScript"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Target Classification</label>
                    <select
                      value={newSkill.category}
                      onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="frontend">Frontend</option>
                      <option value="backend">Backend</option>
                      <option value="database">Database</option>
                      <option value="socialmedia">Social media marerketing</option>
                      <option value="dataentry">Data Entry</option>
                      <option value="tools">Tools / Arch</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm shadow-lg shadow-blue-600/15 disabled:opacity-40"
                  >
                    Insert Skill Set
                  </button>
                </form>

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
                  <h3 className="text-lg font-bold text-white">Append Project Card Block</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Project Heading Title</label>
                      <input
                        type="text"
                        value={newProject.title}
                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="E-Commerce Core Engine"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Comma-separated Technologies</label>
                      <input
                        type="text"
                        value={newProject.technologies}
                        onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="React, Next.js, Go, Postgres"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">Detailed Description Meta Text</label>
                    <textarea
                      rows={3}
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Image CDN Asset Link</label>
                      <input
                        type="text"
                        value={newProject.image}
                        onChange={(e) => setNewProject({ ...newProject, image: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="/images/project-one.jpg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Live Production URL Path</label>
                      <input
                        type="text"
                        value={newProject.link}
                        onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="https://app.domain.live"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">GitHub Repository Link</label>
                      <input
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
                                <span className="text-[9px] tracking-widest uppercase font-extrabold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 line-clamp-2 max-w-2xl">{project.description}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteItem('projects', project.id)}
                            className="text-xs text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-md font-medium transition-colors self-end sm:self-start shrink-0"
                          >
                            Delete Node
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm py-4">No structural project modules stored in database references.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'education' && (
              <motion.div key="education" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Education Track Control</h2>
                  <p className="text-sm text-gray-400">Configure scholastic history thresholds for 10th Standard, Diploma, and Bachelor modules.</p>
                </div>

                <form onSubmit={handleUpdateEducation} className="space-y-6">
                  {/* Tenth Matrix */}
                  <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                    <h3 className="text-base font-bold text-blue-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      Secondary School Metrics (10th)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">School Name</label>
                        <input
                          type="text"
                          value={educationForm.tenth.school}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            tenth: { ...educationForm.tenth, school: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="High School Institute"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Examination Board</label>
                        <input
                          type="text"
                          value={educationForm.tenth.board}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            tenth: { ...educationForm.tenth, board: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="CBSE / ICSE / State Board"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Aggregate Percentage (%)</label>
                        <input
                          type="text"
                          value={educationForm.tenth.percentage}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            tenth: { ...educationForm.tenth, percentage: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 92%"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Completion Year</label>
                        <input
                          type="text"
                          value={educationForm.tenth.year}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            tenth: { ...educationForm.tenth, year: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 2018"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Diploma Matrix */}
                  <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                    <h3 className="text-base font-bold text-blue-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      Polytechnic / Diploma Registry
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Institute Name</label>
                        <input
                          type="text"
                          value={educationForm.diploma.institute}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            diploma: { ...educationForm.diploma, institute: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="Polytechnic College"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Educational Branch Stream</label>
                        <input
                          type="text"
                          value={educationForm.diploma.branch}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            diploma: { ...educationForm.diploma, branch: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. Computer Engineering"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Aggregate Percentage (%)</label>
                        <input
                          type="text"
                          value={educationForm.diploma.percentage}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            diploma: { ...educationForm.diploma, percentage: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 88%"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Completion Year</label>
                        <input
                          type="text"
                          value={educationForm.diploma.year}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            diploma: { ...educationForm.diploma, year: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 2021"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bachelors Matrix */}
                  <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                    <h3 className="text-base font-bold text-blue-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      Undergraduate Degree Registry (Bachelors)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">College / University Name</label>
                        <input
                          type="text"
                          value={educationForm.bachelors.college}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            bachelors: { ...educationForm.bachelors, college: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="Technical University Infrastructure"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Degree nomenclature</label>
                        <input
                          type="text"
                          value={educationForm.bachelors.degree}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            bachelors: { ...educationForm.bachelors, degree: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. B.E. / B.Tech"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Discipline Branch</label>
                        <input
                          type="text"
                          value={educationForm.bachelors.branch}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            bachelors: { ...educationForm.bachelors, branch: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. Information Technology"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Cumulative CGPA</label>
                        <input
                          type="text"
                          value={educationForm.bachelors.cgpa}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            bachelors: { ...educationForm.bachelors, cgpa: e.target.value }
                          })}
                          className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                          placeholder="e.g. 9.1"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5">Graduation Year</label>
                        <input
                          type="text"
                          value={educationForm.bachelors.year}
                          onChange={(e) => setEducationForm({
                            ...educationForm,
                            bachelors: { ...educationForm.bachelors, year: e.target.value }
                          })}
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
                      className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 text-sm disabled:opacity-40 transition-colors shadow-lg shadow-blue-600/15"
                    >
                      {actionLoading ? 'Saving Metrics...' : 'Save Education Parameters'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'certifications' && (
              <motion.div key="certifications" initial="hidden" animate="visible" exit="hidden" variants={tabVariants} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Certifications Log Center</h2>
                  <p className="text-sm text-gray-400">Append authority licenses, global certifications, or verifiable credentials tokens.</p>
                </div>

                <form onSubmit={handleAddCertification} className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 space-y-4 backdrop-blur-sm">
                  <h3 className="text-lg font-bold text-white">Log External Credentials Node</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Certification Title</label>
                      <input
                        type="text"
                        value={newCertification.title}
                        onChange={(e) => setNewCertification({ ...newCertification, title: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="AWS Certified Solutions Architect"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Issuing Organization / Authority</label>
                      <input
                        type="text"
                        value={newCertification.issuer}
                        onChange={(e) => setNewCertification({ ...newCertification, issuer: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="Amazon Web Services (AWS)"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Acquisition Year</label>
                      <input
                        type="text"
                        value={newCertification.year}
                        onChange={(e) => setNewCertification({ ...newCertification, year: e.target.value })}
                        className="w-full px-3 py-2.5 bg-neutral-900/90 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                        placeholder="e.g. 2025"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">Verifiable Credential URL Destination</label>
                      <input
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
                      Add Certification Document
                    </button>
                  </div>
                </form>

                <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <h3 className="text-lg font-bold mb-4 text-white">Active Certifications Array</h3>
                  <div className="grid gap-3">
                    {data.certifications && data.certifications.length > 0 ? (
                      data.certifications.map((cert) => (
                        <div key={cert.id} className="p-4 bg-neutral-900/60 border border-white/5 rounded-xl flex flex-col sm:flex-row justify-between items-start gap-4 transition-all hover:border-white/10">
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-bold text-white text-base truncate">{cert.title}</h4>
                            <p className="text-xs text-gray-400 flex items-center gap-2">
                              <span>{cert.issuer}</span>
                              <span className="w-1 h-1 rounded-full bg-neutral-700" />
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
                            onClick={() => handleDeleteItem('certifications', cert.id)}
                            className="text-xs text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-md font-medium transition-colors shrink-0 self-end sm:self-start"
                          >
                            Delete Node
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm py-4">No active cryptographic certification tokens populated.</p>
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