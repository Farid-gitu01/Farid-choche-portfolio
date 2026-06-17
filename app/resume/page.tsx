'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase-db'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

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
  email?: string
  phone?: string
  location?: string
  github?: string
  linkedin?: string
}

interface SkillItem {
  id: string
  name: string
  category: string
  level?: string
}

interface ProjectItem {
  id: string
  title: string
  description?: string
  technologies?: string
  github?: string
  link?: string
  featured?: boolean | string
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

interface EducationStructure {
  tenth?: TenthEducation
  diploma?: DiplomaEducation
  bachelors?: BachelorsEducation
}

interface CertificationItem {
  id: string
  title: string
  issuer: string
  year: string
  credentialUrl?: string
}

interface ResumeData {
  profile?: ProfileData
  skills?: SkillItem[]
  projects?: ProjectItem[]
  education?: EducationStructure
  certifications?: CertificationItem[]
}

const roles = [
  { id: 'fullstack', label: 'Full Stack Developer' },
  { id: 'frontend', label: 'Frontend Developer' },
  { id: 'backend', label: 'Backend Developer' },
  { id: 'analyst', label: 'Data Analyst' },
]

export default function ResumePage() {
  const [data, setData] = useState<ResumeData>({})
  const [selectedRole, setSelectedRole] = useState('fullstack')
  const [loading, setLoading] = useState(true)
  const [activePreviewTab, setActivePreviewTab] = useState<'ats' | 'hr'>('ats')

  const atsPrintRef = useRef<HTMLDivElement>(null)
  const hrPrintRef = useRef<HTMLDivElement>(null)

  const demoData: ResumeData = {
    profile: {
      name: 'Farid Choche',
      title: 'Full Stack Developer',
      aboutTitle: 'Who I Am',
      aboutSubtitle: 'A passionate full stack developer dedicated to creating exceptional digital experiences',
      bioParagraph1: "I'm a full-stack developer with a passion for building beautiful, functional, and user-centric digital products.",
      bioParagraph2: 'My journey in tech has been driven by curiosity and a commitment to continuous learning.',
      experienceYears: '3',
      projectsCompleted: '12+',
      clientsSatisfied: '8',
      technologiesCount: '15+',
      email: 'contact@example.com',
      phone: '(123) 456-7890',
      location: 'San Francisco, CA',
      github: 'github.com/example',
      linkedin: 'linkedin.com/in/example',
    },
    skills: [
      { id: 'd1', name: 'React', category: 'Frontend', level: 'Expert' },
      { id: 'd2', name: 'Next.js', category: 'Frontend', level: 'Expert' },
      { id: 'd3', name: 'TypeScript', category: 'Frontend', level: 'Advanced' },
      { id: 'd4', name: 'Node.js', category: 'Backend', level: 'Advanced' },
      { id: 'd5', name: 'PostgreSQL', category: 'Database', level: 'Intermediate' },
      { id: 'd6', name: 'Firebase', category: 'Backend', level: 'Advanced' },
      { id: 'd7', name: 'Python', category: 'Data Analysis', level: 'Intermediate' },
      { id: 'd8', name: 'Pandas', category: 'Data Analysis', level: 'Intermediate' },
    ],
    projects: [
      {
        id: 'p1',
        title: 'E-Commerce Platform',
        description: 'Full-stack e-commerce solution with payment processing and admin dashboard using real-time synchronization pipelines.',
        technologies: 'Next.js, Node.js, PostgreSQL, Stripe',
        featured: true,
      },
      {
        id: 'p2',
        title: 'Task Management App',
        description: 'Real-time collaborative task management application optimized for enterprise workload distribution layout matrix systems.',
        technologies: 'React, TypeScript, Firebase, Tailwind CSS',
        featured: true,
      },
    ],
    education: {
      tenth: { school: 'High School Academy', board: 'State Board', percentage: '92%', year: '2016' },
      diploma: { institute: 'Polytechnic Institute', branch: 'Information Technology', percentage: '88%', year: '2019' },
      bachelors: { college: 'University of Technology', degree: 'Bachelor of Technology', branch: 'Computer Science', cgpa: '8.9', year: '2022' }
    },
    certifications: [
      { id: 'c1', title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2024', credentialUrl: 'https://aws.amazon.com' }
    ]
  }

  useEffect(() => {
    let profileLoaded = false
    let skillsLoaded = false
    let projectsLoaded = false
    let educationLoaded = false
    let certificationsLoaded = false

    const checkLoadingState = () => {
      if (profileLoaded && skillsLoaded && projectsLoaded && educationLoaded && certificationsLoaded) {
        setLoading(false)
      }
    }

    const profileUnsub = db.subscribe('profile', (profileData: any) => {
      setData((prev) => ({
        ...prev,
        profile: profileData ? { ...demoData.profile, ...profileData } : demoData.profile,
      }))
      profileLoaded = true
      checkLoadingState()
    })

    const skillsUnsub = db.subscribe('skills', (skillsData: any) => {
      if (skillsData) {
        const skillsArray = Object.entries(skillsData).map(([id, skillData]: [string, any]) => ({
          id,
          name: skillData.name || '',
          category: skillData.category || '',
          level: skillData.level || '',
        }))
        setData((prev) => ({ ...prev, skills: skillsArray }))
      } else {
        setData((prev) => ({ ...prev, skills: demoData.skills }))
      }
      skillsLoaded = true
      checkLoadingState()
    })

    const projectsUnsub = db.subscribe('projects', (projectsData: any) => {
      if (projectsData) {
        const projectsArray = Object.entries(projectsData).map(([id, projData]: [string, any]) => ({
          id,
          title: projData.title || '',
          description: projData.description || '',
          technologies: projData.technologies || '',
          github: projData.github || '',
          link: projData.link || '',
          featured: projData.featured === true || projData.featured === 'true',
        }))
        setData((prev) => ({ ...prev, projects: projectsArray }))
      } else {
        setData((prev) => ({ ...prev, projects: demoData.projects }))
      }
      projectsLoaded = true
      checkLoadingState()
    })

    const educationUnsub = db.subscribe('education', (educationData: any) => {
      if (educationData) {
        setData((prev) => ({
          ...prev,
          education: {
            tenth: educationData.tenth ? { ...educationData.tenth } : undefined,
            diploma: educationData.diploma ? { ...educationData.diploma } : undefined,
            bachelors: educationData.bachelors ? { ...educationData.bachelors } : undefined,
          }
        }))
      } else {
        setData((prev) => ({ ...prev, education: demoData.education }))
      }
      educationLoaded = true
      checkLoadingState()
    })

    const certificationsUnsub = db.subscribe('certifications', (certsData: any) => {
      if (certsData) {
        const certsArray = Object.entries(certsData).map(([id, certData]: [string, any]) => ({
          id,
          title: certData.title || '',
          issuer: certData.issuer || '',
          year: certData.year || '',
          credentialUrl: certData.credentialUrl || '',
        }))
        setData((prev) => ({ ...prev, certifications: certsArray }))
      } else {
        setData((prev) => ({ ...prev, certifications: demoData.certifications }))
      }
      certificationsLoaded = true
      checkLoadingState()
    })

    return () => {
      if (profileUnsub) profileUnsub()
      if (skillsUnsub) skillsUnsub()
      if (projectsUnsub) projectsUnsub()
      if (educationUnsub) educationUnsub()
      if (certificationsUnsub) certificationsUnsub()
    }
  }, [])

  const getFilteredSkills = (skillsList: SkillItem[] | undefined): SkillItem[] => {
    if (!skillsList) return []
    const lowerRole = selectedRole.toLowerCase()
    if (lowerRole === 'frontend') {
      return [...skillsList].sort((a, b) => {
        const aMatch = ['react', 'next.js', 'typescript', 'tailwind', 'javascript', 'css', 'frontend'].some(kw => a.name.toLowerCase().includes(kw) || a.category.toLowerCase().includes(kw))
        const bMatch = ['react', 'next.js', 'typescript', 'tailwind', 'javascript', 'css', 'frontend'].some(kw => b.name.toLowerCase().includes(kw) || b.category.toLowerCase().includes(kw))
        return aMatch === bMatch ? 0 : aMatch ? -1 : 1
      })
    }
    if (lowerRole === 'backend') {
      return [...skillsList].sort((a, b) => {
        const aMatch = ['node', 'firebase', 'api', 'postgres', 'sql', 'database', 'backend', 'graphql'].some(kw => a.name.toLowerCase().includes(kw) || a.category.toLowerCase().includes(kw))
        const bMatch = ['node', 'firebase', 'api', 'postgres', 'sql', 'database', 'backend', 'graphql'].some(kw => b.name.toLowerCase().includes(kw) || b.category.toLowerCase().includes(kw))
        return aMatch === bMatch ? 0 : aMatch ? -1 : 1
      })
    }
    if (lowerRole === 'analyst') {
      return [...skillsList].sort((a, b) => {
        const aMatch = ['python', 'pandas', 'analytics', 'data', 'sql', 'excel', 'tableau', 'power bi'].some(kw => a.name.toLowerCase().includes(kw) || a.category.toLowerCase().includes(kw))
        const bMatch = ['python', 'pandas', 'analytics', 'data', 'sql', 'excel', 'tableau', 'power bi'].some(kw => b.name.toLowerCase().includes(kw) || b.category.toLowerCase().includes(kw))
        return aMatch === bMatch ? 0 : aMatch ? -1 : 1
      })
    }
    return skillsList
  }

  const rawSkills = data.skills && data.skills.length > 0 ? data.skills : (demoData.skills || [])
  const previewSkills = useMemo(() => getFilteredSkills(rawSkills), [rawSkills, selectedRole])

  const previewSkillsGrouped = useMemo(() => {
    const categoriesMap: Record<string, SkillItem[]> = {}
    previewSkills.forEach(s => {
      const cat = s.category || 'Core Technologies'
      if (!categoriesMap[cat]) categoriesMap[cat] = []
      categoriesMap[cat].push(s)
    })
    return categoriesMap
  }, [previewSkills])

  const previewProjects = useMemo(() => {
    const rawProjects = data.projects && data.projects.length > 0 ? data.projects : (demoData.projects || [])
    const sorted = [...rawProjects].sort((a, b) => {
      const aFeat = a.featured === true || a.featured === 'true' ? 1 : 0
      const bFeat = b.featured === true || b.featured === 'true' ? 1 : 0
      return bFeat - aFeat
    })
    return sorted.slice(0, 5)
  }, [data.projects])

  const previewEducation = data.education || demoData.education
  const previewCertifications = data.certifications && data.certifications.length > 0 ? data.certifications : (demoData.certifications || [])
  const previewProfile = data.profile || demoData.profile || {}

  const hasEducationData = useMemo(() => {
    return !!(previewEducation && (previewEducation.tenth || previewEducation.diploma || previewEducation.bachelors))
  }, [previewEducation])

  const generatePDF = async (elementRef: React.RefObject<HTMLDivElement | null>, filename: string) => {
    try {
      const input = elementRef.current
      if (!input) return

      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      const imgWidth = 210
      const pageHeight = 295
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST')
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST')
        heightLeft -= pageHeight
      }

      pdf.save(filename)
    } catch (error) {
      console.error('Failed to generate PDF document:', error)
    }
  }

  const downloadATS = () => generatePDF(atsPrintRef, 'resume-ats.pdf')
  const downloadHR = () => generatePDF(hrPrintRef, 'resume-hr.pdf')

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-[#fafafa] gap-4">
        <div className="w-8 h-8 border-4 border-zinc-700 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-sm font-mono text-zinc-400 tracking-widest uppercase">Loading Resume Data...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] py-16 antialiased selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Segment */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 space-y-3"
        >
          <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-mono tracking-wider uppercase border border-blue-500/20">
            Engine Optimization Suite
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            Resume Builder
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto text-base">
            Select target industry profiles below to trigger immediate pipeline keyword structural adjustment mappings.
          </p>
        </motion.div>

        {/* Dashboard Panels Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div>
                <h3 className="text-sm font-mono tracking-wider uppercase text-zinc-400 mb-4">
                  1. Targeted Role Alignment
                </h3>
                <div className="flex flex-col gap-2.5">
                  {roles.map((role) => (
                    <button
                      key={role.id}
                      onClick={() => setSelectedRole(role.id)}
                      className={`w-full p-3.5 rounded-xl font-medium text-left text-sm transition-all flex items-center justify-between border ${
                        selectedRole === role.id
                          ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span>{role.label}</span>
                      {selectedRole === role.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[1px] bg-zinc-800" />

              <div>
                <h3 className="text-sm font-mono tracking-wider uppercase text-zinc-400 mb-4">
                  2. Document Pipeline Dispatch
                </h3>
                <div className="space-y-3">
                  <button
                    onClick={downloadATS}
                    className="w-full px-5 py-3.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Download ATS Resume PDF</span>
                  </button>
                  
                  <button
                    onClick={downloadHR}
                    className="w-full px-5 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Download HR Resume PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Viewport Windows */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Viewports Tab Toggles */}
            <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1.5 max-w-sm">
              <button
                onClick={() => setActivePreviewTab('ats')}
                className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold tracking-wide font-mono uppercase transition-all ${
                  activePreviewTab === 'ats'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                ATS Resume
              </button>
              <button
                onClick={() => setActivePreviewTab('hr')}
                className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold tracking-wide font-mono uppercase transition-all ${
                  activePreviewTab === 'hr'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                HR Resume
              </button>
            </div>

            {/* Hidden Export Engine Elements Nodes (Guarantees A4 White Canvas Background prints flawlessly without web layout dependencies) */}
            <div className="absolute overflow-hidden h-0 w-0 opacity-0 pointer-events-none">
              
              {/* ATS Print Block */}
              <div ref={atsPrintRef} className="w-[210mm] bg-white text-black p-[20mm] font-serif space-y-5 text-justify">
                <div className="text-center space-y-1">
                  <h2 className="text-2xl font-bold tracking-wide uppercase">{previewProfile.name || 'Your Name'}</h2>
                  <p className="text-sm font-medium italic text-zinc-800">{previewProfile.title || roles.find(r => r.id === selectedRole)?.label}</p>
                  <p className="text-xs text-zinc-700 font-mono">
                    {[previewProfile.email || 'contact@example.com', previewProfile.phone || '(123) 456-7890', previewProfile.location || 'San Francisco, CA'].filter(Boolean).join('  |  ')}
                  </p>
                  <p className="text-xs text-zinc-600 font-mono">
                    {[previewProfile.linkedin, previewProfile.github].filter(Boolean).join('  |  ')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Professional Summary</h4>
                    <p className="text-sm leading-relaxed text-zinc-900">{previewProfile.bioParagraph1 || 'Experienced application infrastructure and system deployment parameters configuration architecture modules.'}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Skills</h4>
                    {previewSkills.length === 0 ? (
                      <p className="text-sm text-zinc-500 italic">No skills available</p>
                    ) : (
                      <div className="space-y-1">
                        {Object.entries(previewSkillsGrouped).map(([category, items]) => (
                          <p key={category} className="text-sm text-zinc-900">
                            <strong className="font-semibold">{category}:</strong> {items.map(i => `${i.name}${i.level ? ` (${i.level})` : ''}`).join(', ')}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Projects</h4>
                    {previewProjects.length === 0 ? (
                      <p className="text-sm text-zinc-500 italic">No projects available</p>
                    ) : (
                      <div className="space-y-3">
                        {previewProjects.map(proj => (
                          <div key={proj.id} className="space-y-0.5">
                            <div className="flex justify-between items-baseline">
                              <span className="font-bold text-sm text-black">{proj.title}</span>
                              {proj.technologies && <span className="text-xs italic text-zinc-700">({proj.technologies})</span>}
                            </div>
                            <p className="text-xs text-zinc-800 leading-relaxed">{proj.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Education</h4>
                    {!hasEducationData ? (
                      <p className="text-sm text-zinc-500 italic">No education information available</p>
                    ) : (
                      <div className="space-y-2">
                        {previewEducation?.bachelors && (
                          <div className="flex justify-between text-sm text-zinc-900">
                            <div>
                              <span className="font-bold">{previewEducation.bachelors.college}</span>
                              <p className="text-xs text-zinc-700">{previewEducation.bachelors.degree} in {previewEducation.bachelors.branch}</p>
                            </div>
                            <span className="text-xs font-mono text-right">{previewEducation.bachelors.year} (CGPA: {previewEducation.bachelors.cgpa})</span>
                          </div>
                        )}
                        {previewEducation?.diploma && (
                          <div className="flex justify-between text-sm text-zinc-900">
                            <div>
                              <span className="font-bold">{previewEducation.diploma.institute}</span>
                              <p className="text-xs text-zinc-700">Diploma in {previewEducation.diploma.branch}</p>
                            </div>
                            <span className="text-xs font-mono text-right">{previewEducation.diploma.year} ({previewEducation.diploma.percentage})</span>
                          </div>
                        )}
                        {previewEducation?.tenth && (
                          <div className="flex justify-between text-sm text-zinc-900">
                            <div>
                              <span className="font-bold">{previewEducation.tenth.school}</span>
                              <p className="text-xs text-zinc-700">10th Standard ({previewEducation.tenth.board})</p>
                            </div>
                            <span className="text-xs font-mono text-right">{previewEducation.tenth.year} ({previewEducation.tenth.percentage})</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">Certifications</h4>
                    {previewCertifications.length === 0 ? (
                      <p className="text-sm text-zinc-500 italic">No certifications available</p>
                    ) : (
                      <div className="space-y-1.5">
                        {previewCertifications.map(cert => (
                          <div key={cert.id} className="flex justify-between text-sm text-zinc-900">
                            <p><span className="font-bold">{cert.title}</span> — {cert.issuer}</p>
                            <span className="text-xs font-mono">{cert.year}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* HR Print Block */}
              <div ref={hrPrintRef} className="w-[210mm] bg-white text-zinc-900 p-[15mm] font-sans space-y-6">
                <div className="p-6 bg-zinc-900 text-white rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-3xl font-black tracking-tight text-white">{previewProfile.name || 'Your Name'}</h2>
                      <p className="text-sm text-blue-400 font-medium font-mono uppercase tracking-wider">{previewProfile.title || roles.find(r => r.id === selectedRole)?.label}</p>
                    </div>
                    <div className="text-right text-xs space-y-0.5 text-zinc-300 font-mono">
                      <p>{previewProfile.email}</p>
                      <p>{previewProfile.phone}</p>
                      <p>{previewProfile.location}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600">Executive Summary</h4>
                    <p className="text-sm text-zinc-700 leading-relaxed">{previewProfile.bioParagraph1}</p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600">Core Expertise &amp; Tooling</h4>
                    {previewSkills.length === 0 ? (
                      <p className="text-sm text-zinc-400 italic">No skills available</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {previewSkills.map(skill => (
                          <span key={skill.id} className="px-2.5 py-1 text-xs rounded bg-blue-50 text-blue-800 border border-blue-100 font-medium">
                            {skill.name}{skill.level ? ` (${skill.level})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600">Engineering Matrix Projects</h4>
                    {previewProjects.length === 0 ? (
                      <p className="text-sm text-zinc-400 italic">No projects available</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        {previewProjects.map(proj => (
                          <div key={proj.id} className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg space-y-1">
                            <h5 className="font-bold text-zinc-900 text-sm">{proj.title}</h5>
                            <p className="text-xs text-zinc-600 line-clamp-3">{proj.description}</p>
                            {proj.technologies && <p className="text-[10px] font-mono text-zinc-400 pt-1"># {proj.technologies}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600">Academic Background</h4>
                    {!hasEducationData ? (
                      <p className="text-sm text-zinc-400 italic">No education information available</p>
                    ) : (
                      <div className="space-y-2">
                        {previewEducation?.bachelors && (
                          <div className="flex justify-between items-baseline p-3 bg-zinc-50 rounded-lg text-xs">
                            <div>
                              <span className="font-bold text-sm text-zinc-900">{previewEducation.bachelors.college}</span>
                              <p className="text-zinc-600">{previewEducation.bachelors.degree} in {previewEducation.bachelors.branch}</p>
                            </div>
                            <span className="font-mono text-zinc-500">{previewEducation.bachelors.year} (CGPA: {previewEducation.bachelors.cgpa})</span>
                          </div>
                        )}
                        {previewEducation?.diploma && (
                          <div className="flex justify-between items-baseline p-3 bg-zinc-50 rounded-lg text-xs">
                            <div>
                              <span className="font-bold text-sm text-zinc-900">{previewEducation.diploma.institute}</span>
                              <p className="text-zinc-600">Diploma in {previewEducation.diploma.branch}</p>
                            </div>
                            <span className="font-mono text-zinc-500">{previewEducation.diploma.year} ({previewEducation.diploma.percentage})</span>
                          </div>
                        )}
                        {previewEducation?.tenth && (
                          <div className="flex justify-between items-baseline p-3 bg-zinc-50 rounded-lg text-xs">
                            <div>
                              <span className="font-bold text-sm text-zinc-900">{previewEducation.tenth.school}</span>
                              <p className="text-zinc-600">Secondary Education ({previewEducation.tenth.board})</p>
                            </div>
                            <span className="font-mono text-zinc-500">{previewEducation.tenth.year} ({previewEducation.tenth.percentage})</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600">Professional Certifications</h4>
                    {previewCertifications.length === 0 ? (
                      <p className="text-sm text-zinc-400 italic">No certifications available</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        {previewCertifications.map(cert => (
                          <div key={cert.id} className="p-3 bg-zinc-50 border border-zinc-100 rounded-lg flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-zinc-900">{cert.title}</p>
                              <p className="text-zinc-500 text-[11px]">{cert.issuer}</p>
                            </div>
                            <span className="font-mono text-zinc-400">{cert.year}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Viewport View Displays */}
            <div className="relative min-h-[600px] rounded-2xl transition-all border overflow-hidden bg-zinc-950 border-zinc-800">
              {activePreviewTab === 'ats' ? (
                
                /* ATS Live Monitor Render Layout Node Grid Wrapper */
                <div className="bg-white text-zinc-950 p-8 md:p-12 font-serif min-h-[600px] shadow-xl space-y-6 selection:bg-zinc-200">
                  <div className="text-center space-y-1">
                    <h2 className="text-2xl font-bold tracking-wide uppercase">{previewProfile.name || 'Your Name'}</h2>
                    <p className="text-xs text-zinc-700 tracking-wider italic font-sans">
                      {previewProfile.title || roles.find(r => r.id === selectedRole)?.label}
                    </p>
                    <p className="text-xs text-zinc-600 tracking-tight font-sans">
                      {[previewProfile.email, previewProfile.phone, previewProfile.location].filter(Boolean).join('  •  ')}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-1.5">
                        Professional Summary
                      </h4>
                      <p className="text-sm text-zinc-800 leading-relaxed text-justify">
                        {previewProfile.bioParagraph1 || 'Database profile statements cluster sequence tracking payload optimization pipelines configuration frameworks deployment structures.'}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-1.5">
                        Skills
                      </h4>
                      {previewSkills.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No skills available</p>
                      ) : (
                        <div className="space-y-1 font-sans">
                          {Object.entries(previewSkillsGrouped).map(([category, items]) => (
                            <p key={category} className="text-sm text-zinc-800">
                              <strong className="font-bold text-zinc-900">{category}:</strong> {items.map(i => `${i.name}${i.level ? ` (${i.level})` : ''}`).join(', ')}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Key Technical Operations
                      </h4>
                      {previewProjects.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No projects available</p>
                      ) : (
                        <div className="space-y-3">
                          {previewProjects.map(proj => (
                            <div key={proj.id} className="space-y-0.5">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-bold text-sm text-zinc-900 font-serif">{proj.title}</span>
                                {proj.technologies && (
                                  <span className="text-xs italic text-zinc-600 font-sans">({proj.technologies})</span>
                                )}
                              </div>
                              <p className="text-sm text-zinc-700 leading-relaxed text-justify font-serif">{proj.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Academic Profile Data
                      </h4>
                      {!hasEducationData ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No education information available</p>
                      ) : (
                        <div className="space-y-3 font-sans">
                          {previewEducation?.bachelors && (
                            <div className="flex justify-between items-start text-sm text-zinc-800">
                              <div>
                                <span className="font-bold text-zinc-900">{previewEducation.bachelors.college}</span>
                                <p className="text-xs text-zinc-600">{previewEducation.bachelors.degree} in {previewEducation.bachelors.branch}</p>
                              </div>
                              <span className="text-xs text-zinc-600 font-mono text-right shrink-0">{previewEducation.bachelors.year} (CGPA: {previewEducation.bachelors.cgpa})</span>
                            </div>
                          )}
                          {previewEducation?.diploma && (
                            <div className="flex justify-between items-start text-sm text-zinc-800">
                              <div>
                                <span className="font-bold text-zinc-900">{previewEducation.diploma.institute}</span>
                                <p className="text-xs text-zinc-600">Diploma in {previewEducation.diploma.branch}</p>
                              </div>
                              <span className="text-xs text-zinc-600 font-mono text-right shrink-0">{previewEducation.diploma.year} ({previewEducation.diploma.percentage})</span>
                            </div>
                          )}
                          {previewEducation?.tenth && (
                            <div className="flex justify-between items-start text-sm text-zinc-800">
                              <div>
                                <span className="font-bold text-zinc-900">{previewEducation.tenth.school}</span>
                                <p className="text-xs text-zinc-600">Secondary Board ({previewEducation.tenth.board})</p>
                              </div>
                              <span className="text-xs text-zinc-600 font-mono text-right shrink-0">{previewEducation.tenth.year} ({previewEducation.tenth.percentage})</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Certifications
                      </h4>
                      {previewCertifications.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No certifications available</p>
                      ) : (
                        <div className="space-y-1.5 font-sans">
                          {previewCertifications.map(cert => (
                            <div key={cert.id} className="flex justify-between text-sm text-zinc-800">
                              <p><span className="font-bold text-zinc-900">{cert.title}</span> — {cert.issuer}</p>
                              <span className="text-xs font-mono text-zinc-600 text-right shrink-0">{cert.year}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                
                /* HR Elite High Visual Hierarchy Interactive Viewport Render Layer */
                <div className="bg-zinc-950 text-zinc-100 p-6 md:p-8 font-sans min-h-[600px] space-y-6">
                  <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-xl relative overflow-hidden space-y-3">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                      <div>
                        <h2 className="text-2xl font-black text-white tracking-tight">{previewProfile.name || 'Your Name'}</h2>
                        <p className="text-sm text-blue-400 font-medium font-mono uppercase tracking-wider">
                          {previewProfile.title || roles.find(r => r.id === selectedRole)?.label}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400 font-mono md:text-right">
                        <p>{previewProfile.email}</p>
                        <p>{previewProfile.phone}</p>
                        <p>{previewProfile.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Executive Overview
                      </h4>
                      <p className="text-sm text-zinc-300 leading-relaxed pl-3.5 border-l border-zinc-800">
                        {previewProfile.bioParagraph1 || 'Highly responsive operational deployment interface node module optimized for portfolio data array systems parameters.'}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Expertise Inventory
                      </h4>
                      {previewSkills.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No skills available</p>
                      ) : (
                        <div className="flex flex-wrap gap-2 pl-3.5">
                          {previewSkills.map(skill => (
                            <span
                              key={skill.id}
                              className="px-2.5 py-1 text-xs rounded-lg bg-blue-950/40 border border-blue-900/40 text-blue-300 font-medium tracking-wide"
                            >
                              {skill.name}{skill.level ? ` (${skill.level})` : ''}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Engineering Matrix Projects
                      </h4>
                      {previewProjects.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No projects available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-3.5">
                          {previewProjects.map(proj => (
                            <div key={proj.id} className="p-4 bg-zinc-900/40 border border-zinc-800/80 rounded-xl space-y-2 hover:border-zinc-700 transition-colors">
                              <h5 className="font-bold text-white text-sm tracking-wide">{proj.title}</h5>
                              <p className="text-xs text-zinc-400流 leading-relaxed line-clamp-3">{proj.description}</p>
                              {proj.technologies && (
                                <div className="pt-1 text-[10px] font-mono text-zinc-500 tracking-tight">
                                  {proj.technologies.split(',').map(t => `#${t.trim()}`).join(' ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Academic Formations
                      </h4>
                      {!hasEducationData ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No education information available</p>
                      ) : (
                        <div className="space-y-3 pl-3.5">
                          {previewEducation?.bachelors && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-zinc-900/30 rounded-xl border border-zinc-800/40">
                              <div className="space-y-0.5">
                                <span className="font-bold text-zinc-200 text-sm">{previewEducation.bachelors.college}</span>
                                <p className="text-zinc-400">{previewEducation.bachelors.degree} in {previewEducation.bachelors.branch}</p>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 text-right whitespace-nowrap">{previewEducation.bachelors.year} (CGPA: {previewEducation.bachelors.cgpa})</span>
                            </div>
                          )}
                          {previewEducation?.diploma && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-zinc-900/30 rounded-xl border border-zinc-800/40">
                              <div className="space-y-0.5">
                                <span className="font-bold text-zinc-200 text-sm">{previewEducation.diploma.institute}</span>
                                <p className="text-zinc-400">Diploma in {previewEducation.diploma.branch}</p>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 text-right whitespace-nowrap">{previewEducation.diploma.year} ({previewEducation.diploma.percentage})</span>
                            </div>
                          )}
                          {previewEducation?.tenth && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-zinc-900/30 rounded-xl border border-zinc-800/40">
                              <div className="space-y-0.5">
                                <span className="font-bold text-zinc-200 text-sm">{previewEducation.tenth.school}</span>
                                <p className="text-zinc-400">Secondary Education ({previewEducation.tenth.board})</p>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 text-right whitespace-nowrap">{previewEducation.tenth.year} ({previewEducation.tenth.percentage})</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Certifications
                      </h4>
                      {previewCertifications.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No certifications available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3.5">
                          {previewCertifications.map(cert => (
                            <div key={cert.id} className="p-3 bg-zinc-900/40 border border-zinc-800/60 rounded-xl flex justify-between items-center text-xs">
                              <div>
                                <p className="font-bold text-white">{cert.title}</p>
                                <p className="text-zinc-500 text-[11px]">{cert.issuer}</p>
                              </div>
                              <span className="font-mono text-zinc-400 shrink-0 text-right ml-2">{cert.year}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  )
}