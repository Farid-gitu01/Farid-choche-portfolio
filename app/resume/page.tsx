'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download } from 'lucide-react'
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
  const [selectedRole, setSelectedRole] = useState<string>('frontend')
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
    return SUPPORTED_ROLES.find((r) => r.id === selectedRole)?.label || 'Frontend Developer'
  }, [selectedRole])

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
    <div className="min-h-screen bg-[#0A0B0F] text-[#F5F7FA] py-12 sm:py-16 print:py-0 print:bg-white print:text-[#111111] antialiased">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
        {/* Top Back Navigation */}
        <div className="no-print mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#9CA3AF] hover:text-[#B4FF39] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Portfolio
          </Link>
        </div>

        {/* Header */}
        <div className="no-print mb-10 space-y-2">
          <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
            Curriculum Vitae
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Resume Builder
          </h1>
          <p className="text-[#9CA3AF] max-w-2xl text-base">
            Select a target role and export a selectable-text ATS or HR PDF using browser print.
          </p>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="no-print lg:col-span-4 space-y-6">
            <div className="bg-[#12141C] border border-white/10 rounded-2xl p-6 neon-glow-surface space-y-6">
              <div>
                <h2 className="text-xs font-mono font-semibold tracking-wider uppercase text-[#9CA3AF] mb-3">
                  1. Target Role
                </h2>
                <div className="flex flex-col gap-2">
                  {SUPPORTED_ROLES.map((role) => (
                    <button
                      type="button"
                      key={role.id}
                      onClick={() => setSelectedRole(role.id)}
                      className={`w-full px-4 py-3 rounded-xl font-medium text-left text-sm transition-colors flex items-center justify-between border cursor-pointer ${
                        selectedRole === role.id
                          ? 'bg-[#B4FF39] border-[#B4FF39] text-[#0A0B0F] font-semibold'
                          : 'bg-[#0A0B0F] border-white/10 text-[#9CA3AF] hover:border-[#B4FF39]/40 hover:text-white'
                      }`}
                    >
                      <span>{role.label}</span>
                      {selectedRole === role.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0A0B0F]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[1px] bg-white/10" />

              <div>
                <h2 className="text-xs font-mono font-semibold tracking-wider uppercase text-[#9CA3AF] mb-3">
                  2. Export Selectable-Text PDF
                </h2>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => triggerPrintPDF('ats')}
                    className="w-full px-5 py-3 bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download ATS Resume PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerPrintPDF('hr')}
                    className="w-full px-5 py-3 bg-[#181B25] hover:border-[#B4FF39]/40 text-white hover:text-[#B4FF39] border border-white/10 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download HR Resume PDF</span>
                  </button>
                </div>
                <p className="text-xs text-[#9CA3AF] mt-3 leading-relaxed">
                  Uses browser print (&ldquo;Save as PDF&rdquo;) so all resume text remains
                  selectable and searchable for ATS parsers.
                </p>
              </div>
            </div>
          </div>

          {/* Right Preview Area */}
          <div className="lg:col-span-8 space-y-4">
            {/* Tab Toggles */}
            <div className="no-print inline-flex bg-[#12141C] border border-white/10 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setActivePreviewTab('ats')}
                className={`py-2 px-4 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                  activePreviewTab === 'ats'
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                ATS Resume
              </button>
              <button
                type="button"
                onClick={() => setActivePreviewTab('hr')}
                className={`py-2 px-4 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                  activePreviewTab === 'hr'
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                HR Resume
              </button>
            </div>

            {/* Printable & Live Preview Area */}
            <div
              id="resume-print-area"
              className="relative min-h-[600px] print:min-h-0 rounded-2xl print:rounded-none border print:border-0 border-white/15 bg-white print:bg-transparent overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)] print:shadow-none"
            >
              {activePreviewTab === 'ats' ? (
                /* ATS Selectable-Text Layout */
                <div className="bg-white text-[#111111] p-8 md:p-12 print:p-0 print:shadow-none print:min-h-0 font-serif min-h-[600px] space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="text-2xl font-bold tracking-wide uppercase">
                      {data.profile?.name || SITE_CONFIG.name}
                    </h2>
                    <p className="text-xs text-[#444444] tracking-wider italic font-sans">
                      {currentRoleLabel}
                    </p>
                    {contactParts.length > 0 && (
                      <p className="text-xs text-[#444444] tracking-tight font-sans">
                        {contactParts.join('  •  ')}
                      </p>
                    )}
                    {linkParts.length > 0 && (
                      <p className="text-xs text-[#666666] tracking-tight font-sans font-mono break-words">
                        {linkParts.join('  |  ')}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-1.5">
                        Professional Summary
                      </h3>
                      <p className="text-sm text-[#222222] leading-relaxed text-justify">
                        {data.summary || ''}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-1.5">
                        Skills
                      </h3>
                      {data.skills.length === 0 ? (
                        <p className="text-sm text-[#666666] italic font-sans">No skills available</p>
                      ) : (
                        <div className="space-y-1 font-sans">
                          {Object.entries(previewSkillsGrouped).map(([category, items]) => (
                            <p key={category} className="text-sm text-[#222222]">
                              <strong className="font-bold text-[#111111]">{category}:</strong>{' '}
                              {items.map((i) => `${i.name}${i.level ? ` (${i.level})` : ''}`).join(', ')}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-2">
                        Work Experience
                      </h3>
                      {data.experience.length === 0 ? (
                        <p className="text-sm text-[#666666] italic font-sans">No experience entries mapped</p>
                      ) : (
                        <div className="space-y-3 font-serif">
                          {data.experience.map((exp) => (
                            <div key={exp.id} className="space-y-0.5">
                              <div className="flex justify-between items-baseline font-sans text-xs">
                                <span className="font-bold text-sm text-[#111111] font-serif">
                                  {exp.role}{exp.company ? ` at ${exp.company}` : ''}
                                </span>
                                <span className="text-[#555555] font-mono">{exp.duration}</span>
                              </div>
                              <p className="text-sm text-[#333333] leading-relaxed text-justify">
                                {exp.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-2">
                        Projects
                      </h3>
                      {data.projects.length === 0 ? (
                        <p className="text-sm text-[#666666] italic font-sans">No projects available</p>
                      ) : (
                        <div className="space-y-3">
                          {data.projects.map((proj) => (
                            <div key={proj.id} className="space-y-0.5">
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="font-bold text-sm text-[#111111] font-serif">{proj.title}</span>
                                {proj.technologies.length > 0 && (
                                  <span className="text-xs italic text-[#555555] font-sans">
                                    ({proj.technologies.join(', ')})
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-[#333333] leading-relaxed text-justify font-serif">
                                {proj.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-2">
                        Education
                      </h3>
                      {!hasEducationData ? (
                        <p className="text-sm text-[#666666] italic font-sans">No education information available</p>
                      ) : (
                        <div className="space-y-3 font-sans">
                          {data.education?.bachelors && (
                            <div className="flex justify-between items-start text-sm text-[#222222]">
                              <div>
                                <span className="font-bold text-[#111111]">{data.education.bachelors.college}</span>
                                <p className="text-xs text-[#555555]">
                                  {data.education.bachelors.degree} in {data.education.bachelors.branch}
                                </p>
                              </div>
                              <span className="text-xs text-[#555555] font-mono text-right shrink-0">
                                {data.education.bachelors.year} (CGPA: {data.education.bachelors.cgpa})
                              </span>
                            </div>
                          )}
                          {data.education?.diploma && (
                            <div className="flex justify-between items-start text-sm text-[#222222]">
                              <div>
                                <span className="font-bold text-[#111111]">{data.education.diploma.institute}</span>
                                <p className="text-xs text-[#555555]">
                                  Diploma in {data.education.diploma.branch}
                                </p>
                              </div>
                              <span className="text-xs text-[#555555] font-mono text-right shrink-0">
                                {data.education.diploma.year} ({data.education.diploma.percentage})
                              </span>
                            </div>
                          )}
                          {data.education?.tenth && (
                            <div className="flex justify-between items-start text-sm text-[#222222]">
                              <div>
                                <span className="font-bold text-[#111111]">{data.education.tenth.school}</span>
                                <p className="text-xs text-[#555555]">
                                  Secondary Board ({data.education.tenth.board})
                                </p>
                              </div>
                              <span className="text-xs text-[#555555] font-mono text-right shrink-0">
                                {data.education.tenth.year} ({data.education.tenth.percentage})
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-2">
                        Certifications
                      </h3>
                      {data.certifications.length === 0 ? (
                        <p className="text-sm text-[#666666] italic font-sans">No certifications available</p>
                      ) : (
                        <div className="space-y-1.5 font-sans">
                          {data.certifications.map((cert) => (
                            <div key={cert.id} className="flex justify-between text-sm text-[#222222]">
                              <p>
                                <span className="font-bold text-[#111111]">{cert.title}</span> — {cert.issuer}
                              </p>
                              <span className="text-xs font-mono text-[#555555] text-right shrink-0">{cert.year}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold font-sans uppercase tracking-wider text-[#111111] border-b border-[#111111] pb-0.5 mb-2">
                        Languages Known
                      </h3>
                      <p className="text-sm text-[#222222] font-mono tracking-wide">
                        {knownLanguages.join(', ')}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* HR Clean White + Lavender Layout */
                <div className="bg-white text-[#111111] p-6 md:p-8 print:p-0 print:min-h-0 font-sans min-h-[600px] space-y-6">
                  <div className="p-6 bg-[#F1EDFF] border border-[#6C3BFF]/15 rounded-xl space-y-3">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-[#111111] tracking-tight">
                          {data.profile?.name || SITE_CONFIG.name}
                        </h2>
                        <p className="text-sm text-[#6C3BFF] font-semibold uppercase tracking-wider">
                          {currentRoleLabel}
                        </p>
                      </div>
                      {contactParts.length > 0 && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#666666] font-mono md:text-right">
                          {data.profile?.email && <p>{data.profile.email}</p>}
                          {data.profile?.phone && <p>{data.profile.phone}</p>}
                          {data.profile?.location && <p>{data.profile.location}</p>}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Executive Overview
                      </h3>
                      <p className="text-sm text-[#444444] leading-relaxed pl-3.5 border-l-2 border-[#6C3BFF]">
                        {data.summary || ''}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Skills &amp; Technologies
                      </h3>
                      {data.skills.length === 0 ? (
                        <p className="text-sm text-[#666666] italic">No skills available</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {data.skills.map((skill) => (
                            <span
                              key={skill.id}
                              className="px-2.5 py-1 text-xs rounded-lg bg-[#F1EDFF] text-[#6C3BFF] font-medium"
                            >
                              {skill.name}{skill.level ? ` (${skill.level})` : ''}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Work History
                      </h3>
                      {data.experience.length === 0 ? (
                        <p className="text-sm text-[#666666] italic">No experience entries available</p>
                      ) : (
                        <div className="space-y-2">
                          {data.experience.map((exp) => (
                            <div key={exp.id} className="p-3.5 bg-[#F7F7F9] border border-[#EAEAEA] rounded-xl space-y-1">
                              <div className="flex justify-between text-xs text-[#111111] font-bold">
                                <span>{exp.role}{exp.company ? ` — ${exp.company}` : ''}</span>
                                <span className="font-mono font-normal text-[#666666]">{exp.duration}</span>
                              </div>
                              <p className="text-xs text-[#666666] leading-relaxed">{exp.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Projects
                      </h3>
                      {data.projects.length === 0 ? (
                        <p className="text-sm text-[#666666] italic">No projects available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {data.projects.map((proj) => (
                            <div key={proj.id} className="p-4 bg-[#F7F7F9] border border-[#EAEAEA] rounded-xl space-y-2">
                              <h4 className="font-bold text-[#111111] text-sm">{proj.title}</h4>
                              <p className="text-xs text-[#666666] leading-relaxed line-clamp-3">{proj.description}</p>
                              {proj.technologies.length > 0 && (
                                <div className="pt-1 text-[11px] font-mono text-[#6C3BFF]">
                                  {proj.technologies.join(' · ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Education
                      </h3>
                      {!hasEducationData ? (
                        <p className="text-sm text-[#666666] italic">No education information available</p>
                      ) : (
                        <div className="space-y-2.5">
                          {data.education?.bachelors && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-[#F7F7F9] rounded-xl border border-[#EAEAEA]">
                              <div className="space-y-0.5">
                                <span className="font-bold text-[#111111] text-sm">{data.education.bachelors.college}</span>
                                <p className="text-[#666666]">
                                  {data.education.bachelors.degree} in {data.education.bachelors.branch}
                                </p>
                              </div>
                              <span className="text-[11px] font-mono text-[#666666] text-right whitespace-nowrap">
                                {data.education.bachelors.year} (CGPA: {data.education.bachelors.cgpa})
                              </span>
                            </div>
                          )}
                          {data.education?.diploma && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-[#F7F7F9] rounded-xl border border-[#EAEAEA]">
                              <div className="space-y-0.5">
                                <span className="font-bold text-[#111111] text-sm">{data.education.diploma.institute}</span>
                                <p className="text-[#666666]">Diploma in {data.education.diploma.branch}</p>
                              </div>
                              <span className="text-[11px] font-mono text-[#666666] text-right whitespace-nowrap">
                                {data.education.diploma.year} ({data.education.diploma.percentage})
                              </span>
                            </div>
                          )}
                          {data.education?.tenth && (
                            <div className="flex justify-between items-baseline gap-4 text-xs p-3 bg-[#F7F7F9] rounded-xl border border-[#EAEAEA]">
                              <div className="space-y-0.5">
                                <span className="font-bold text-[#111111] text-sm">{data.education.tenth.school}</span>
                                <p className="text-[#666666]">Secondary Education ({data.education.tenth.board})</p>
                              </div>
                              <span className="text-[11px] font-mono text-[#666666] text-right whitespace-nowrap">
                                {data.education.tenth.year} ({data.education.tenth.percentage})
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Certifications
                      </h3>
                      {data.certifications.length === 0 ? (
                        <p className="text-sm text-[#666666] italic">No certifications available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {data.certifications.map((cert) => (
                            <div key={cert.id} className="p-3 bg-[#F7F7F9] border border-[#EAEAEA] rounded-xl flex justify-between items-center text-xs">
                              <div>
                                <p className="font-bold text-[#111111]">{cert.title}</p>
                                <p className="text-[#666666] text-[11px]">{cert.issuer}</p>
                              </div>
                              <span className="font-mono text-[#666666] shrink-0 text-right ml-2">{cert.year}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#6C3BFF]">
                        Languages Known
                      </h3>
                      <div className="flex gap-4 text-xs font-mono text-[#666666]">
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
