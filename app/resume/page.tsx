'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG, SUPPORTED_ROLES } from '@/lib/site-config'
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

interface ResumeState {
  profile?: ProfileData
  summary?: string
  skills: SkillItem[]
  experience: ExperienceItem[]
  projects: ProjectItem[]
  education?: EducationData
  certifications: CertificationItem[]
}

const ROLE_DEFAULT_SUMMARIES: Record<string, string> = {
  frontend:
    'Frontend Developer focused on building responsive, accessible user interfaces with React, Next.js, TypeScript, and modern CSS.',
  backend:
    'Backend Developer focused on modular server-side logic, REST APIs, authentication, and reliable database design.',
  fullstack:
    'Full Stack Developer building end-to-end web applications from responsive frontend interfaces to database-backed APIs.',
  mern:
    'MERN Stack Developer experienced in building full-stack JavaScript applications with MongoDB, Express, React, and Node.js.',
  softwareengineer:
    'Software Engineer focused on clean code, modular architecture, data structures, and maintainable web systems.',
  dataanalyst:
    'Data Analyst skilled in SQL, Python, spreadsheets, and data visualization for turning raw data into clear insights.',
}

export default function ResumePage() {
  const [selectedRole, setSelectedRole] = useState<string>('fullstack')
  const [rawSkills, setRawSkills] = useState<unknown>(null)
  const [rawExperience, setRawExperience] = useState<unknown>(null)
  const [rawProjects, setRawProjects] = useState<unknown>(null)
  const [rawSummaries, setRawSummaries] = useState<unknown>(null)
  const [profile, setProfile] = useState<ProfileData>({
    name: SITE_CONFIG.name,
    github: SITE_CONFIG.github,
    linkedin: SITE_CONFIG.linkedin,
    portfolio: SITE_CONFIG.siteUrl,
  })
  const [education, setEducation] = useState<EducationData | undefined>(undefined)
  const [certifications, setCertifications] = useState<CertificationItem[]>([])
  const [activePreviewTab, setActivePreviewTab] = useState<'ats' | 'hr'>('ats')
  const [pendingPrintTab, setPendingPrintTab] = useState<'ats' | 'hr' | null>(null)

  const knownLanguages = ['English', 'Hindi', 'Marathi']

  useEffect(() => {
    const profileUnsub = db.subscribe('profile', (raw) => {
      const profileData = raw as Partial<ProfileData> | null
      setProfile({
        name: profileData?.name || SITE_CONFIG.name,
        title: profileData?.title || SITE_CONFIG.defaultTitle,
        email: profileData?.email || undefined,
        phone: profileData?.phone || undefined,
        location: profileData?.location || undefined,
        github: profileData?.github || SITE_CONFIG.github,
        linkedin: profileData?.linkedin || SITE_CONFIG.linkedin,
        portfolio: profileData?.portfolio || SITE_CONFIG.siteUrl,
      })
    })

    const educationUnsub = db.subscribe('education', (raw) => {
      const educationData = raw as EducationData | null
      if (educationData) {
        setEducation({
          tenth: educationData.tenth ? { ...educationData.tenth } : undefined,
          diploma: educationData.diploma ? { ...educationData.diploma } : undefined,
          bachelors: educationData.bachelors ? { ...educationData.bachelors } : undefined,
        })
      } else {
        setEducation(undefined)
      }
    })

    const certificationsUnsub = db.subscribe('certifications', (raw) => {
      if (raw && typeof raw === 'object') {
        const certsData = raw as Record<string, Partial<CertificationItem>>
        const certsArray = Object.entries(certsData).map(([id, certData]) => ({
          id,
          title: certData?.title || '',
          issuer: certData?.issuer || '',
          year: certData?.year || '',
          credentialUrl: certData?.credentialUrl || '',
        }))
        setCertifications(certsArray)
      } else {
        setCertifications([])
      }
    })

    const summariesUnsub = db.subscribe('profileSummaries', (summariesData: unknown) => {
      setRawSummaries(summariesData)
    })

    const skillsUnsub = db.subscribe('skills', (skillsData: unknown) => {
      setRawSkills(skillsData)
    })

    const experienceUnsub = db.subscribe('experience', (expData: unknown) => {
      setRawExperience(expData)
    })

    const projectsUnsub = db.subscribe('projects', (projectsData: unknown) => {
      setRawProjects(projectsData)
    })

    return () => {
      if (profileUnsub) profileUnsub()
      if (educationUnsub) educationUnsub()
      if (certificationsUnsub) certificationsUnsub()
      if (summariesUnsub) summariesUnsub()
      if (skillsUnsub) skillsUnsub()
      if (experienceUnsub) experienceUnsub()
      if (projectsUnsub) projectsUnsub()
    }
  }, [])

  const data: ResumeState = useMemo(() => {
    const resolvedSummary =
      extractProfileSummary(rawSummaries, selectedRole) ||
      ROLE_DEFAULT_SUMMARIES[selectedRole] ||
      ''
    const resolvedSkills = parseSkillsCollection(rawSkills, selectedRole)
    const resolvedExperience = parseExperienceCollection(rawExperience, selectedRole)
    const resolvedProjects = parseProjectsCollection(rawProjects, selectedRole)

    return {
      profile,
      summary: resolvedSummary,
      skills: resolvedSkills,
      experience: resolvedExperience,
      projects: resolvedProjects,
      education,
      certifications,
    }
  }, [profile, rawSummaries, rawSkills, rawExperience, rawProjects, education, certifications, selectedRole])

  const previewSkillsGrouped = useMemo(() => {
    const categoriesMap: Record<string, SkillItem[]> = {}
    data.skills.forEach((s) => {
      const cat = s.category || 'Core Technologies'
      if (!categoriesMap[cat]) categoriesMap[cat] = []
      categoriesMap[cat].push(s)
    })
    return categoriesMap
  }, [data.skills])

  const hasEducationData = useMemo(() => {
    return Boolean(data.education && (data.education.tenth || data.education.diploma || data.education.bachelors))
  }, [data.education])

  const currentRoleLabel = useMemo(() => {
    return SUPPORTED_ROLES.find((r) => r.id === selectedRole)?.label || 'Full Stack Developer'
  }, [selectedRole])

  // Trigger native selectable-text print dialog after ensuring the requested tab is rendered
  useEffect(() => {
    if (!pendingPrintTab) return
    const timer = window.setTimeout(() => {
      window.print()
      setPendingPrintTab(null)
    }, 100)
    return () => window.clearTimeout(timer)
  }, [pendingPrintTab, activePreviewTab])

  const triggerPrintPDF = (tab: 'ats' | 'hr') => {
    setActivePreviewTab(tab)
    setPendingPrintTab(tab)
  }

  const contactParts = [data.profile?.email, data.profile?.phone, data.profile?.location].filter(Boolean)
  const linkParts = [data.profile?.linkedin, data.profile?.github, data.profile?.portfolio].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] py-16 print:py-0 print:bg-white antialiased selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
        {/* Top Back Navigation */}
        <div className="no-print mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            <span aria-hidden="true">←</span> Back to Portfolio
          </Link>
        </div>

        {/* Header Segment */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="no-print text-center mb-12 space-y-3"
        >
          <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-mono tracking-wider uppercase border border-blue-500/20">
            Engine Optimization Suite
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            Resume Builder
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto text-base">
            Select a target role profile below and export a selectable-text ATS or HR PDF via print.
          </p>
        </motion.div>

        {/* Dashboard Panels Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column Controls */}
          <div className="no-print lg:col-span-4 space-y-6">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <div>
                <h2 className="text-sm font-mono tracking-wider uppercase text-zinc-400 mb-4">
                  1. Targeted Role Alignment
                </h2>
                <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
                  {SUPPORTED_ROLES.map((role) => (
                    <button
                      type="button"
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
                <h2 className="text-sm font-mono tracking-wider uppercase text-zinc-400 mb-4">
                  2. Selectable-Text PDF Export
                </h2>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => triggerPrintPDF('ats')}
                    className="w-full px-5 py-3.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Download ATS Resume PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerPrintPDF('hr')}
                    className="w-full px-5 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 text-sm"
                  >
                    <span>Download HR Resume PDF</span>
                  </button>
                </div>
                <p className="text-xs text-zinc-500 mt-3 leading-relaxed">
                  Uses browser print (&ldquo;Save as PDF&rdquo;) so all resume text remains selectable and searchable for ATS parsers.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column Viewport Windows */}
          <div className="lg:col-span-8 space-y-4">
            {/* Viewports Tab Toggles */}
            <div className="no-print flex bg-zinc-900 border border-zinc-800 rounded-xl p-1.5 max-w-sm">
              <button
                type="button"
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
                type="button"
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

            {/* Printable & Live Preview Area */}
            <div
              id="resume-print-area"
              className="relative min-h-[600px] print:min-h-0 rounded-2xl print:rounded-none transition-all border print:border-0 overflow-hidden bg-zinc-950 print:bg-transparent border-zinc-800"
            >
              {activePreviewTab === 'ats' ? (
                /* ATS Selectable-Text Layout */
                <div className="bg-white text-zinc-950 p-8 md:p-12 print:p-0 print:shadow-none print:min-h-0 font-serif min-h-[600px] shadow-xl space-y-6 selection:bg-zinc-200">
                  <div className="text-center space-y-1">
                    <h2 className="text-2xl font-bold tracking-wide uppercase">
                      {data.profile?.name || SITE_CONFIG.name}
                    </h2>
                    <p className="text-xs text-zinc-700 tracking-wider italic font-sans">
                      {currentRoleLabel}
                    </p>
                    {contactParts.length > 0 && (
                      <p className="text-xs text-zinc-600 tracking-tight font-sans">
                        {contactParts.join('  •  ')}
                      </p>
                    )}
                    {linkParts.length > 0 && (
                      <p className="text-xs text-zinc-500 tracking-tight font-sans font-mono break-all">
                        {linkParts.join('  |  ')}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-1.5">
                        Professional Summary
                      </h3>
                      <p className="text-sm text-zinc-800 leading-relaxed text-justify">
                        {data.summary || ''}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-1.5">
                        Skills
                      </h3>
                      {data.skills.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No skills available</p>
                      ) : (
                        <div className="space-y-1 font-sans">
                          {Object.entries(previewSkillsGrouped).map(([category, items]) => (
                            <p key={category} className="text-sm text-zinc-800">
                              <strong className="font-bold text-zinc-900">{category}:</strong>{' '}
                              {items.map((i) => `${i.name}${i.level ? ` (${i.level})` : ''}`).join(', ')}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Work Experience
                      </h3>
                      {data.experience.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No experience entries mapped</p>
                      ) : (
                        <div className="space-y-3 font-serif">
                          {data.experience.map((exp) => (
                            <div key={exp.id} className="space-y-0.5">
                              <div className="flex justify-between items-baseline font-sans text-xs">
                                <span className="font-bold text-sm text-zinc-900 font-serif">
                                  {exp.role}{exp.company ? ` at ${exp.company}` : ''}
                                </span>
                                <span className="text-zinc-600 font-mono">{exp.duration}</span>
                              </div>
                              <p className="text-sm text-zinc-700 leading-relaxed text-justify">
                                {exp.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Projects
                      </h3>
                      {data.projects.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No projects available</p>
                      ) : (
                        <div className="space-y-3">
                          {data.projects.map((proj) => (
                            <div key={proj.id} className="space-y-0.5">
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="font-bold text-sm text-zinc-900 font-serif">{proj.title}</span>
                                {proj.technologies.length > 0 && (
                                  <span className="text-xs italic text-zinc-600 font-sans">
                                    ({proj.technologies.join(', ')})
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-zinc-700 leading-relaxed text-justify font-serif">
                                {proj.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Education
                      </h3>
                      {!hasEducationData ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No education information available</p>
                      ) : (
                        <div className="space-y-3 font-sans">
                          {data.education?.bachelors && (
                            <div className="flex justify-between items-start text-sm text-zinc-800">
                              <div>
                                <span className="font-bold text-zinc-900">{data.education.bachelors.college}</span>
                                <p className="text-xs text-zinc-600">
                                  {data.education.bachelors.degree} in {data.education.bachelors.branch}
                                </p>
                              </div>
                              <span className="text-xs text-zinc-600 font-mono text-right shrink-0">
                                {data.education.bachelors.year} (CGPA: {data.education.bachelors.cgpa})
                              </span>
                            </div>
                          )}
                          {data.education?.diploma && (
                            <div className="flex justify-between items-start text-sm text-zinc-800">
                              <div>
                                <span className="font-bold text-zinc-900">{data.education.diploma.institute}</span>
                                <p className="text-xs text-zinc-600">
                                  Diploma in {data.education.diploma.branch}
                                </p>
                              </div>
                              <span className="text-xs text-zinc-600 font-mono text-right shrink-0">
                                {data.education.diploma.year} ({data.education.diploma.percentage})
                              </span>
                            </div>
                          )}
                          {data.education?.tenth && (
                            <div className="flex justify-between items-start text-sm text-zinc-800">
                              <div>
                                <span className="font-bold text-zinc-900">{data.education.tenth.school}</span>
                                <p className="text-xs text-zinc-600">
                                  Secondary Board ({data.education.tenth.board})
                                </p>
                              </div>
                              <span className="text-xs text-zinc-600 font-mono text-right shrink-0">
                                {data.education.tenth.year} ({data.education.tenth.percentage})
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Certifications
                      </h3>
                      {data.certifications.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic font-sans">No certifications available</p>
                      ) : (
                        <div className="space-y-1.5 font-sans">
                          {data.certifications.map((cert) => (
                            <div key={cert.id} className="flex justify-between text-sm text-zinc-800">
                              <p>
                                <span className="font-bold text-zinc-900">{cert.title}</span> — {cert.issuer}
                              </p>
                              <span className="text-xs font-mono text-zinc-600 text-right shrink-0">{cert.year}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5 mb-2">
                        Languages Known
                      </h3>
                      <p className="text-sm text-zinc-800 font-mono tracking-wide">
                        {knownLanguages.join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* HR Elite Layout Viewport */
                <div className="bg-zinc-950 text-zinc-100 p-6 md:p-8 print:p-6 print:min-h-0 font-sans min-h-[600px] space-y-6">
                  <div className="p-6 bg-zinc-900 text-white border border-zinc-800 rounded-xl relative overflow-hidden space-y-3">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                      <div>
                        <h2 className="text-2xl font-black text-white tracking-tight">
                          {data.profile?.name || SITE_CONFIG.name}
                        </h2>
                        <p className="text-sm text-blue-400 font-medium font-mono uppercase tracking-wider">
                          {currentRoleLabel}
                        </p>
                      </div>
                      {contactParts.length > 0 && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400 font-mono md:text-right">
                          {data.profile?.email && <p>{data.profile.email}</p>}
                          {data.profile?.phone && <p>{data.profile.phone}</p>}
                          {data.profile?.location && <p>{data.profile.location}</p>}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Executive Overview
                      </h3>
                      <p className="text-sm text-zinc-300 leading-relaxed pl-3.5 border-l border-zinc-800">
                        {data.summary || ''}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Expertise Inventory
                      </h3>
                      {data.skills.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No skills available</p>
                      ) : (
                        <div className="flex flex-wrap gap-2 pl-3.5">
                          {data.skills.map((skill) => (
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
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Professional Work History
                      </h3>
                      {data.experience.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No experience entries available</p>
                      ) : (
                        <div className="space-y-2 pl-3.5">
                          {data.experience.map((exp) => (
                            <div key={exp.id} className="p-3 bg-zinc-900/40 border border-zinc-800/80 rounded-xl space-y-1">
                              <div className="flex justify-between text-xs text-zinc-300 font-bold">
                                <span>{exp.role}{exp.company ? ` — ${exp.company}` : ''}</span>
                                <span className="font-mono font-normal text-zinc-500">{exp.duration}</span>
                              </div>
                              <p className="text-xs text-zinc-400 leading-relaxed">{exp.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Engineering Matrix Projects
                      </h3>
                      {data.projects.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No projects available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-3.5">
                          {data.projects.map((proj) => (
                            <div key={proj.id} className="p-4 bg-zinc-900/40 border border-zinc-800/80 rounded-xl space-y-2 hover:border-zinc-700 transition-colors">
                              <h4 className="font-bold text-white text-sm tracking-wide">{proj.title}</h4>
                              <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">{proj.description}</p>
                              {proj.technologies.length > 0 && (
                                <div className="pt-1 text-[10px] font-mono text-zinc-500 tracking-tight">
                                  {proj.technologies.map((t) => `#${t}`).join(' ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Academic Formations
                      </h3>
                      {!hasEducationData ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No education information available</p>
                      ) : (
                        <div className="space-y-3 pl-3.5">
                          {data.education?.bachelors && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-zinc-900/30 rounded-xl border border-zinc-800/40">
                              <div className="space-y-0.5">
                                <span className="font-bold text-zinc-200 text-sm">{data.education.bachelors.college}</span>
                                <p className="text-zinc-400">
                                  {data.education.bachelors.degree} in {data.education.bachelors.branch}
                                </p>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 text-right whitespace-nowrap">
                                {data.education.bachelors.year} (CGPA: {data.education.bachelors.cgpa})
                              </span>
                            </div>
                          )}
                          {data.education?.diploma && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-zinc-900/30 rounded-xl border border-zinc-800/40">
                              <div className="space-y-0.5">
                                <span className="font-bold text-zinc-200 text-sm">{data.education.diploma.institute}</span>
                                <p className="text-zinc-400">Diploma in {data.education.diploma.branch}</p>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 text-right whitespace-nowrap">
                                {data.education.diploma.year} ({data.education.diploma.percentage})
                              </span>
                            </div>
                          )}
                          {data.education?.tenth && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-zinc-900/30 rounded-xl border border-zinc-800/40">
                              <div className="space-y-0.5">
                                <span className="font-bold text-zinc-200 text-sm">{data.education.tenth.school}</span>
                                <p className="text-zinc-400">Secondary Education ({data.education.tenth.board})</p>
                              </div>
                              <span className="text-[11px] font-mono text-zinc-500 text-right whitespace-nowrap">
                                {data.education.tenth.year} ({data.education.tenth.percentage})
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Certifications
                      </h3>
                      {data.certifications.length === 0 ? (
                        <p className="text-sm text-zinc-500 italic pl-3.5">No certifications available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-3.5">
                          {data.certifications.map((cert) => (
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

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Languages Known
                      </h3>
                      <div className="flex gap-4 text-xs font-mono text-zinc-400 pl-3.5">
                        {knownLanguages.map((l) => (
                          <span key={l}>✓ {l}</span>
                        ))}
                      </div>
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
