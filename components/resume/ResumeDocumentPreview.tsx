'use client'

import { Fragment } from 'react'
import { SITE_CONFIG } from '@/lib/site-config'
import type {
  CertificationItem,
  EducationData,
  ExperienceItem,
  ProfileData,
  SkillItem,
} from '@/lib/portfolio-data'
import {
  DEFAULT_RESUME_SECTION_ORDER,
  inferExperienceType,
  type EducationSectionKey,
  type ProfessionalLinkItem,
  type ResumeCustomSection,
  type ResumeSectionKey,
  type StructuredResumeProject,
} from '@/lib/resume-helpers'

const BODY_FONT = "'Aparatos', var(--font-geist-sans), Arial, sans-serif"
const HEADING_FONT = "'Times New Roman', Times, serif"

function formatSocialHandle(url: string | undefined, platform: 'github' | 'linkedin' | 'portfolio'): string {
  if (!url) return ''
  const cleaned = url.trim().replace(/\/+$/, '')
  if (platform === 'github') {
    return cleaned.replace(/^https?:\/\/(www\.)?github\.com\//i, '')
  }
  if (platform === 'linkedin') {
    return cleaned.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, '')
  }
  return cleaned.replace(/^https?:\/\/(www\.)?/i, '')
}

function formatSkillCategoryLabel(rawCategory: string): string {
  const key = rawCategory.trim().toLowerCase()
  switch (key) {
    case 'frontend':
      return 'Frontend'
    case 'backend':
      return 'Backend'
    case 'database':
      return 'Database'
    case 'tools':
      return 'Tools & Others'
    case 'programming':
      return 'Core Fundamentals'
    default:
      return rawCategory.trim().replace(/\b\w/g, (ch) => ch.toUpperCase())
  }
}

function ensureSafeHttpUrl(url: string | undefined): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function formatCompactProjectLinkLabel(rawUrl: string): string {
  const cleaned = rawUrl.trim().replace(/\/+$/, '')
  const withoutProtocol = cleaned.replace(/^https?:\/\/(www\.)?/i, '')
  if (withoutProtocol.length <= 36) return withoutProtocol
  try {
    const parsed = new URL(ensureSafeHttpUrl(cleaned))
    const host = parsed.hostname.replace(/^www\./i, '')
    const parts = parsed.pathname.split('/').filter(Boolean)
    if (parts.length > 0) {
      const candidate = `${host}/.../${parts[parts.length - 1]}`
      return candidate.length <= 40 ? candidate : host
    }
    return host
  } catch {
    return `${withoutProtocol.slice(0, 33)}...`
  }
}

function CompactProjectEntry({
  proj,
  cardClass = '',
  linkColorClass = 'text-[#111111] underline decoration-[#777777] underline-offset-2 print:no-underline',
}: {
  proj: StructuredResumeProject
  cardClass?: string
  linkColorClass?: string
}) {
  const demoHref = ensureSafeHttpUrl(proj.link)
  const githubHref = ensureSafeHttpUrl(proj.github)

  return (
    <div className={`avoid-page-break space-y-0.5 ${cardClass}`.trim()}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <p className="min-w-0 flex-1 text-[10pt] print:text-[10pt] leading-[1.32] text-[#111111] break-words [overflow-wrap:anywhere]">
          <strong className="font-bold text-black">{proj.title}</strong>
          {proj.techStack.length > 0 && (
            <>
              {' '}
              <span className="text-[#555555]">—</span>{' '}
              <span className="font-medium text-[#111111]">{proj.techStack.join(', ')}</span>
            </>
          )}
          {demoHref && (
            <>
              {' '}
              <span className="text-[#555555]">|</span>{' '}
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkColorClass} [overflow-wrap:anywhere]`}
              >
                {formatCompactProjectLinkLabel(demoHref)} (Demo)
              </a>
            </>
          )}
          {githubHref && (
            <>
              {' '}
              <span className="text-[#555555]">|</span>{' '}
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkColorClass} [overflow-wrap:anywhere]`}
              >
                {formatCompactProjectLinkLabel(githubHref)} (GitHub)
              </a>
            </>
          )}
        </p>
        {proj.optionalDate && (
          <span className="text-[9.5pt] print:text-[9.5pt] font-semibold text-black shrink-0 max-w-[38%] text-right break-words">
            {proj.optionalDate}
          </span>
        )}
      </div>

      {proj.problemSolved && (
        <p className="text-[10pt] print:text-[10pt] text-[#111111] leading-[1.32] break-words">
          {proj.problemSolved}
        </p>
      )}

      {proj.keyFeatures.length > 0 && (
        <ul className="list-disc marker:text-black pl-4 space-y-0.5 text-[10pt] print:text-[10pt] text-[#111111] leading-[1.3]">
          {proj.keyFeatures.map((feat, fIdx) => (
            <li key={fIdx} className="break-words">
              {feat}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
function splitDescriptionBullets(description: string): string[] {
  return description
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•*\-]+/, '').trim())
    .filter(Boolean)
}

export interface ResumeDocumentData {
  profile: ProfileData
  roleLabel: string
  additionalLinks: ProfessionalLinkItem[]
  summary: string
  skills: SkillItem[]
  projects: StructuredResumeProject[]
  experience: ExperienceItem[]
  education?: EducationData
  selectedEducationKeys: EducationSectionKey[]
  certifications: CertificationItem[]
  hobbies: string[]
  achievements: string[]
  customSections: ResumeCustomSection[]
  sectionOrder: ResumeSectionKey[]
}

export default function ResumeDocumentPreview({
  doc,
  variant,
}: {
  doc: ResumeDocumentData
  variant: 'ats' | 'hr'
}) {
  const contactParts = [doc.profile?.email, doc.profile?.phone, doc.profile?.location].filter(
    Boolean
  )

  const linksToRender: { label: string; href: string; display: string }[] = []
  if (doc.profile?.github?.trim()) {
    linksToRender.push({
      label: 'GitHub',
      href: doc.profile.github.trim(),
      display: formatSocialHandle(doc.profile.github, 'github'),
    })
  }
  if (doc.profile?.linkedin?.trim()) {
    linksToRender.push({
      label: 'LinkedIn',
      href: doc.profile.linkedin.trim(),
      display: formatSocialHandle(doc.profile.linkedin, 'linkedin'),
    })
  }
  if (doc.profile?.portfolio?.trim()) {
    linksToRender.push({
      label: 'Portfolio',
      href: doc.profile.portfolio.trim(),
      display: formatSocialHandle(doc.profile.portfolio, 'portfolio'),
    })
  }
  for (const extra of doc.additionalLinks) {
    if (extra.label.trim() && extra.url.trim()) {
      linksToRender.push({
        label: extra.label.trim(),
        href: extra.url.trim(),
        display: formatSocialHandle(extra.url, 'portfolio'),
      })
    }
  }

  const skillsGrouped = doc.skills.reduce(
    (acc, s) => {
      const cat = s.category || 'Core Technologies'
      if (!acc[cat]) acc[cat] = []
      acc[cat].push(s)
      return acc
    },
    {} as Record<string, SkillItem[]>
  )

  const employmentItems = doc.experience.filter((e) => inferExperienceType(e) !== 'training')
  const trainingItems = doc.experience.filter((e) => inferExperienceType(e) === 'training')

  const eduKeysSet = new Set<EducationSectionKey>(doc.selectedEducationKeys)
  const showBachelors = Boolean(doc.education?.bachelors && eduKeysSet.has('bachelors'))
  const showDiploma = Boolean(doc.education?.diploma && eduKeysSet.has('diploma'))
  const showTenth = Boolean(doc.education?.tenth && eduKeysSet.has('tenth'))
  const hasVisibleEducation = showBachelors || showDiploma || showTenth

  const activeCustomSections = doc.customSections.filter(
    (sec) => sec.enabled && sec.title.trim() && sec.entries.length > 0
  )

  const orderedSections =
    doc.sectionOrder.length > 0 ? doc.sectionOrder : DEFAULT_RESUME_SECTION_ORDER

  if (variant === 'hr') {
    return (
      <div
        id="resume-print-area"
        className="relative box-border w-full min-h-[600px] print:min-h-0 print:max-w-none rounded-2xl print:rounded-none border print:border-0 border-[#303030] bg-white overflow-hidden print:overflow-visible shadow-[0_20px_50px_rgba(0,0,0,0.4)] print:shadow-none"
      >
        <article
          aria-label="HR Resume Document"
          style={{ fontFamily: BODY_FONT, fontSize: '10pt' }}
          className="box-border w-full bg-white text-[#111111] p-6 md:p-8 print:p-0 print:min-h-0 space-y-3.5 text-[10pt] print:text-[10pt]"
        >
          <header className="p-4 bg-[#F1EDFF] border border-[#6C3BFF]/15 rounded-xl space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] print:grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <h2
                  style={{ fontFamily: HEADING_FONT }}
                  className="text-[22pt] font-bold text-[#111111] leading-tight break-words"
                >
                  {doc.profile?.name || SITE_CONFIG.name}
                </h2>
                <p
                  style={{ fontFamily: HEADING_FONT }}
                  className="text-[11pt] text-[#6C3BFF] font-bold uppercase tracking-wider break-words"
                >
                  {doc.roleLabel}
                </p>
              </div>
              {contactParts.length > 0 && (
                <div className="min-w-0 text-[10pt] text-[#444444] sm:text-right print:text-right space-y-0.5 break-words [overflow-wrap:anywhere]">
                  {doc.profile?.email && <p>{doc.profile.email}</p>}
                  {doc.profile?.phone && <p>{doc.profile.phone}</p>}
                  {doc.profile?.location && <p>{doc.profile.location}</p>}
                </div>
              )}
            </div>
            {linksToRender.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10pt] text-[#444444] pt-1 border-t border-[#6C3BFF]/15">
                {linksToRender.map((ln) => (
                  <a
                    key={`${ln.label}-${ln.href}`}
                    href={ln.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-[#111111] break-words [overflow-wrap:anywhere]"
                  >
                    <strong>{ln.label}:</strong> {ln.display}
                  </a>
                ))}
              </div>
            )}
          </header>

          {doc.summary.trim() && (
            <section className="space-y-1 avoid-page-break">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Professional Summary
              </h3>
              <p className="text-[10pt] text-[#333333] leading-[1.38] pl-3 border-l-2 border-[#6C3BFF]">
                {doc.summary}
              </p>
            </section>
          )}

          {doc.skills.length > 0 && (
            <section className="space-y-1.5 avoid-page-break">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Technical Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {doc.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="px-2 py-0.5 text-[10pt] rounded-md bg-[#F1EDFF] text-[#6C3BFF] font-medium"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {doc.projects.length > 0 && (
            <section className="space-y-1.5">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Selected Projects
              </h3>
              <div className="space-y-1.5">
                {doc.projects.map((proj) => (
                  <CompactProjectEntry
                    key={proj.id}
                    proj={proj}
                    cardClass="p-2.5 bg-[#F7F7F9] border border-[#EAEAEA] rounded-lg"
                    linkColorClass="text-[#6C3BFF] hover:underline print:no-underline"
                  />
                ))}
              </div>
            </section>
          )}

          {employmentItems.length > 0 && (
            <section className="space-y-1.5">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Work Experience
              </h3>
              <div className="space-y-1.5">
                {employmentItems.map((exp) => (
                  <div
                    key={exp.id}
                    className="avoid-page-break p-2.5 bg-[#F7F7F9] border border-[#EAEAEA] rounded-lg space-y-1"
                  >
                    <div className="flex justify-between text-[10pt] text-[#111111] font-bold">
                      <span>
                        {exp.role}
                        {exp.company ? ` — ${exp.company}` : ''}
                      </span>
                      <span className="font-normal text-[#555555]">{exp.duration}</span>
                    </div>
                    <p className="text-[10pt] text-[#333333] leading-[1.35]">{exp.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {trainingItems.length > 0 && (
            <section className="space-y-1.5">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Professional Training
              </h3>
              <div className="space-y-1.5">
                {trainingItems.map((tr) => (
                  <div
                    key={tr.id}
                    className="avoid-page-break p-2.5 bg-[#F7F7F9] border border-[#EAEAEA] rounded-lg space-y-1"
                  >
                    <div className="flex justify-between text-[10pt] text-[#111111] font-bold">
                      <span>
                        {tr.role}
                        {tr.company ? ` — ${tr.company}` : ''}
                      </span>
                      <span className="font-normal text-[#555555]">{tr.duration}</span>
                    </div>
                    <p className="text-[10pt] text-[#333333] leading-[1.35]">{tr.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasVisibleEducation && (
            <section className="space-y-1.5">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Education
              </h3>
              <div className="space-y-1.5">
                {showBachelors && doc.education?.bachelors && (
                  <div className="avoid-page-break flex justify-between items-baseline text-[10pt] p-2.5 bg-[#F7F7F9] rounded-lg border border-[#EAEAEA]">
                    <div>
                      <span className="font-bold text-[#111111]">
                        {doc.education.bachelors.college}
                      </span>
                      <p className="text-[#444444]">
                        {doc.education.bachelors.degree} in {doc.education.bachelors.branch}
                      </p>
                    </div>
                    <span className="text-[#444444] shrink-0">
                      {doc.education.bachelors.year}
                      {doc.education.bachelors.cgpa
                        ? ` (CGPA: ${doc.education.bachelors.cgpa})`
                        : ''}
                    </span>
                  </div>
                )}
                {showDiploma && doc.education?.diploma && (
                  <div className="avoid-page-break flex justify-between items-baseline text-[10pt] p-2.5 bg-[#F7F7F9] rounded-lg border border-[#EAEAEA]">
                    <div>
                      <span className="font-bold text-[#111111]">
                        {doc.education.diploma.institute}
                      </span>
                      <p className="text-[#444444]">Diploma in {doc.education.diploma.branch}</p>
                    </div>
                    <span className="text-[#444444] shrink-0">
                      {doc.education.diploma.year}
                      {doc.education.diploma.percentage
                        ? ` (${doc.education.diploma.percentage})`
                        : ''}
                    </span>
                  </div>
                )}
                {showTenth && doc.education?.tenth && (
                  <div className="avoid-page-break flex justify-between items-baseline text-[10pt] p-2.5 bg-[#F7F7F9] rounded-lg border border-[#EAEAEA]">
                    <div>
                      <span className="font-bold text-[#111111]">{doc.education.tenth.school}</span>
                      <p className="text-[#444444]">
                        Secondary Education ({doc.education.tenth.board})
                      </p>
                    </div>
                    <span className="text-[#444444] shrink-0">
                      {doc.education.tenth.year}
                      {doc.education.tenth.percentage
                        ? ` (${doc.education.tenth.percentage})`
                        : ''}
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}

          {doc.certifications.length > 0 && (
            <section className="space-y-1.5">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Certifications
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                {doc.certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-2 bg-[#F7F7F9] border border-[#EAEAEA] rounded-lg flex justify-between text-[10pt]"
                  >
                    <span>
                      <strong>{cert.title}</strong>
                      {cert.issuer ? ` — ${cert.issuer}` : ''}
                    </span>
                    <span className="text-[#555555] shrink-0 ml-2">{cert.year}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(doc.hobbies.length > 0 || doc.achievements.length > 0) && (
            <section className="space-y-1 avoid-page-break">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                Hobbies &amp; Achievements
              </h3>
              {doc.achievements.length > 0 && (
                <p className="text-[10pt] text-[#333333]">
                  <strong>Achievements:</strong> {doc.achievements.join(', ')}
                </p>
              )}
              {doc.hobbies.length > 0 && (
                <p className="text-[10pt] text-[#333333]">
                  <strong>Hobbies:</strong> {doc.hobbies.join(', ')}
                </p>
              )}
            </section>
          )}

          {activeCustomSections.map((sec) => (
            <section key={sec.id} className="space-y-1 avoid-page-break">
              <h3
                style={{ fontFamily: HEADING_FONT }}
                className="text-[12pt] font-bold uppercase tracking-wide text-[#6C3BFF] border-b border-[#6C3BFF]/25 pb-0.5"
              >
                {sec.title}
              </h3>
              <ul className="list-disc pl-5 space-y-0.5 text-[10pt] text-[#333333]">
                {sec.entries.map((entry, idx) => (
                  <li key={idx}>{entry}</li>
                ))}
              </ul>
            </section>
          ))}
        </article>
      </div>
    )
  }

  /* ATS Single-Column Reference A4 Sheet */
  const renderSection = (sectionKey: ResumeSectionKey) => {
    switch (sectionKey) {
      case 'summary':
        if (!doc.summary.trim()) return null
        return (
          <section key="summary" className="avoid-page-break">
            <h3
              style={{ fontFamily: HEADING_FONT }}
              className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
            >
              Professional Summary
            </h3>
            <p className="text-[10pt] print:text-[10pt] text-[#111111] leading-[1.38]">
              {doc.summary}
            </p>
          </section>
        )

      case 'skills':
        if (doc.skills.length === 0) return null
        return (
          <section key="skills" className="avoid-page-break">
            <h3
              style={{ fontFamily: HEADING_FONT }}
              className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
            >
              Technical Skills
            </h3>
            <div className="space-y-0.5">
              {Object.entries(skillsGrouped).map(([category, items]) => (
                <div
                  key={category}
                  className="grid grid-cols-1 sm:grid-cols-[125px_1fr] print:grid-cols-[120px_1fr] gap-x-2 text-[10pt] print:text-[10pt] text-[#111111] leading-[1.36]"
                >
                  <span className="font-bold text-black">
                    {formatSkillCategoryLabel(category)}:
                  </span>
                  <span className="min-w-0 break-words">{items.map((i) => i.name).join(', ')}</span>
                </div>
              ))}
            </div>
          </section>
        )

      case 'projects':
        if (doc.projects.length === 0) return null
        return (
          <section key="projects">
            <h3
              style={{ fontFamily: HEADING_FONT }}
              className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
            >
              Projects
            </h3>
            <div className="space-y-1.5">
              {doc.projects.map((proj) => (
                <CompactProjectEntry key={proj.id} proj={proj} />
              ))}
            </div>
          </section>
        )

      case 'experience':
        if (employmentItems.length === 0 && trainingItems.length === 0) return null
        return (
          <Fragment key="experience">
            {employmentItems.length > 0 && (
              <section>
                <h3
                  style={{ fontFamily: HEADING_FONT }}
                  className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
                >
                  Work Experience
                </h3>
                <div className="space-y-2">
                  {employmentItems.map((exp) => {
                    const bullets = exp.description ? splitDescriptionBullets(exp.description) : []
                    return (
                      <div key={exp.id} className="avoid-page-break space-y-0.5">
                        <div className="flex justify-between items-baseline gap-3">
                          <span className="min-w-0 flex-1 font-bold text-[10.5pt] print:text-[10pt] text-black break-words">
                            {exp.role}
                            {exp.company ? ` – ${exp.company}` : ''}
                          </span>
                          {exp.duration && (
                            <span className="text-[10pt] print:text-[9.5pt] font-semibold text-black shrink-0 max-w-[38%] text-right break-words">
                              {exp.duration}
                            </span>
                          )}
                        </div>
                        {bullets.length > 0 && (
                          <ul className="list-disc pl-5 space-y-0.5 text-[10pt] print:text-[10pt] text-[#111111] leading-[1.38]">
                            {bullets.map((bullet, bIdx) => (
                              <li key={bIdx}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {trainingItems.length > 0 && (
              <section>
                <h3
                  style={{ fontFamily: HEADING_FONT }}
                  className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
                >
                  Professional Training
                </h3>
                <div className="space-y-2">
                  {trainingItems.map((tr) => {
                    const bullets = tr.description ? splitDescriptionBullets(tr.description) : []
                    return (
                      <div key={tr.id} className="avoid-page-break space-y-0.5">
                        <div className="flex justify-between items-baseline gap-3">
                          <span className="min-w-0 flex-1 font-bold text-[10.5pt] print:text-[10pt] text-black break-words">
                            {tr.role}
                            {tr.company ? ` – ${tr.company}` : ''}
                          </span>
                          {tr.duration && (
                            <span className="text-[10pt] print:text-[9.5pt] font-semibold text-black shrink-0 max-w-[38%] text-right break-words">
                              {tr.duration}
                            </span>
                          )}
                        </div>
                        {bullets.length > 0 && (
                          <ul className="list-disc pl-5 space-y-0.5 text-[10pt] print:text-[10pt] text-[#111111] leading-[1.38]">
                            {bullets.map((bullet, bIdx) => (
                              <li key={bIdx}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            )}
          </Fragment>
        )

      case 'education':
        if (!hasVisibleEducation) return null
        return (
          <section key="education">
            <h3
              style={{ fontFamily: HEADING_FONT }}
              className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
            >
              Education
            </h3>
            <div className="space-y-1.5">
              {showBachelors && doc.education?.bachelors && (
                <div className="avoid-page-break">
                  <div className="flex justify-between items-baseline gap-3">
                    <span className="min-w-0 flex-1 font-bold text-[10.5pt] print:text-[10pt] text-black break-words">
                      {doc.education.bachelors.degree}
                      {doc.education.bachelors.branch
                        ? ` in ${doc.education.bachelors.branch}`
                        : ''}
                    </span>
                    <span className="text-[10pt] print:text-[9.5pt] font-semibold text-black shrink-0 max-w-[38%] text-right break-words">
                      {doc.education.bachelors.year}
                    </span>
                  </div>
                  <p className="text-[10pt] print:text-[10pt] text-[#111111]">
                    {doc.education.bachelors.college}
                    {doc.education.bachelors.cgpa
                      ? ` • CGPA: ${doc.education.bachelors.cgpa}`
                      : ''}
                  </p>
                </div>
              )}

              {showDiploma && doc.education?.diploma && (
                <div className="avoid-page-break">
                  <div className="flex justify-between items-baseline gap-3">
                    <span className="min-w-0 flex-1 font-bold text-[10.5pt] print:text-[10pt] text-black break-words">
                      Diploma
                      {doc.education.diploma.branch ? ` in ${doc.education.diploma.branch}` : ''}
                    </span>
                    <span className="text-[10pt] print:text-[9.5pt] font-semibold text-black shrink-0 max-w-[38%] text-right break-words">
                      {doc.education.diploma.year}
                    </span>
                  </div>
                  <p className="text-[10pt] print:text-[10pt] text-[#111111]">
                    {doc.education.diploma.institute}
                    {doc.education.diploma.percentage
                      ? ` • Percentage: ${doc.education.diploma.percentage}`
                      : ''}
                  </p>
                </div>
              )}

              {showTenth && doc.education?.tenth && (
                <div className="avoid-page-break">
                  <div className="flex justify-between items-baseline gap-3">
                    <span className="min-w-0 flex-1 font-bold text-[10.5pt] print:text-[10pt] text-black break-words">
                      Secondary Education
                      {doc.education.tenth.board ? ` (${doc.education.tenth.board})` : ''}
                    </span>
                    <span className="text-[10pt] print:text-[9.5pt] font-semibold text-black shrink-0 max-w-[38%] text-right break-words">
                      {doc.education.tenth.year}
                    </span>
                  </div>
                  <p className="text-[10pt] print:text-[10pt] text-[#111111]">
                    {doc.education.tenth.school}
                    {doc.education.tenth.percentage
                      ? ` • Percentage: ${doc.education.tenth.percentage}`
                      : ''}
                  </p>
                </div>
              )}
            </div>
          </section>
        )

      case 'certifications':
        if (doc.certifications.length === 0) return null
        return (
          <section key="certifications">
            <h3
              style={{ fontFamily: HEADING_FONT }}
              className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
            >
              Certifications
            </h3>
            <div className="space-y-0.5">
              {doc.certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="avoid-page-break flex justify-between items-baseline gap-3 text-[10pt] print:text-[10pt] text-[#111111]"
                >
                  <p className="min-w-0 flex-1 break-words">
                    {cert.title}
                    {cert.issuer ? ` – ${cert.issuer}` : ''}
                  </p>
                  {cert.year && (
                    <span className="text-[10pt] print:text-[9.5pt] text-[#111111] shrink-0 max-w-[38%] text-right break-words">
                      {cert.year}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )

      case 'hobbiesAchievements':
        if (doc.hobbies.length === 0 && doc.achievements.length === 0) return null
        return (
          <section key="hobbiesAchievements" className="avoid-page-break">
            <h3
              style={{ fontFamily: HEADING_FONT }}
              className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
            >
              Hobbies &amp; Achievements
            </h3>
            <div className="space-y-0.5 text-[10pt] print:text-[10pt] text-[#111111] leading-[1.4]">
              {doc.achievements.length > 0 && (
                <p>
                  <strong className="font-bold text-black">Achievements:</strong>{' '}
                  {doc.achievements.join(', ')}
                </p>
              )}
              {doc.hobbies.length > 0 && (
                <p>
                  <strong className="font-bold text-black">Hobbies:</strong>{' '}
                  {doc.hobbies.join(', ')}
                </p>
              )}
            </div>
          </section>
        )

      case 'customSections':
        if (activeCustomSections.length === 0) return null
        return (
          <Fragment key="customSections">
            {activeCustomSections.map((sec) => (
              <section key={sec.id} className="avoid-page-break">
                <h3
                  style={{ fontFamily: HEADING_FONT }}
                  className="text-[12.5pt] print:text-[12pt] font-bold text-black border-b border-[#111111] pb-0.5 mb-1.5"
                >
                  {sec.title}
                </h3>
                <ul className="list-disc pl-5 space-y-0.5 text-[10pt] print:text-[10pt] text-[#111111] leading-[1.38]">
                  {sec.entries.map((entry, idx) => (
                    <li key={idx}>{entry}</li>
                  ))}
                </ul>
              </section>
            ))}
          </Fragment>
        )
    }
  }

  return (
    <div
      id="resume-print-area"
      className="relative box-border w-full min-h-[600px] print:min-h-0 print:max-w-none rounded-2xl print:rounded-none border print:border-0 border-[#303030] bg-white overflow-hidden print:overflow-visible shadow-[0_20px_50px_rgba(0,0,0,0.4)] print:shadow-none"
    >
      <article
        aria-label="ATS-Friendly Resume Document"
        style={{ fontFamily: BODY_FONT, fontSize: '10pt' }}
        className="box-border w-full bg-white text-[#111111] px-5 py-6 sm:px-9 sm:py-7 print:px-0 print:py-0 print:m-0 print:shadow-none print:min-h-0 space-y-2.5 text-[10pt] print:text-[10pt]"
      >
        {/* 1, 2, 3, 4. Candidate Name, Position, Contact Details & Professional Links */}
        <header className="border-b-[1.5px] border-[#111111] pb-2">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] print:grid-cols-[minmax(0,1fr)_auto] sm:items-end print:items-end gap-x-4 gap-y-1.5">
            <div className="min-w-0">
              <h2
                style={{ fontFamily: HEADING_FONT }}
                className="text-[24px] sm:text-[28px] print:text-[22pt] font-bold tracking-tight text-black leading-[1.08] break-words"
              >
                {doc.profile?.name || SITE_CONFIG.name}
              </h2>
              <p
                style={{ fontFamily: HEADING_FONT }}
                className="text-[14px] sm:text-[15px] print:text-[11.5pt] font-bold text-[#111111] mt-0.5 leading-snug break-words"
              >
                {doc.roleLabel}
              </p>
              {contactParts.length > 0 && (
                <p className="text-[10pt] print:text-[9.5pt] text-[#111111] mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 break-words">
                  {contactParts.map((part, idx) => (
                    <span key={`${part}-${idx}`}>
                      {idx > 0 && <span className="mr-1.5 text-[#555555]">|</span>}
                      {part}
                    </span>
                  ))}
                </p>
              )}
            </div>

            {linksToRender.length > 0 && (
              <div className="min-w-0 max-w-full sm:max-w-[270px] print:max-w-[250px] text-left sm:text-right print:text-right text-[10pt] print:text-[9.5pt] text-[#111111] leading-[1.35] space-y-0.5">
                {linksToRender.map((ln) => (
                  <p key={`${ln.label}-${ln.href}`} className="break-words [overflow-wrap:anywhere]">
                    <span className="font-bold text-black">{ln.label}:</span>{' '}
                    <a
                      href={ln.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#111111] hover:underline print:no-underline [overflow-wrap:anywhere]"
                    >
                      {ln.display}
                    </a>
                  </p>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* 5..12 Configurable ATS Sections */}
        {orderedSections.map((key) => renderSection(key))}
      </article>
    </div>
  )
}
