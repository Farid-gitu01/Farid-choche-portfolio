import { parseWorkingProjectsList } from '@/lib/growth-data'
import {
  parseProjectsCollection,
  type ExperienceItem,
  type ProjectItem,
  type SkillItem,
} from '@/lib/portfolio-data'

export type PositionProjectTuple = [string, string]
export type PositionProjectsMap = Record<string, PositionProjectTuple>

export interface ResumeProjectOverride {
  problemSolved?: string
  keyFeatures?: string[]
}

export type ResumeProjectOverridesMap = Record<string, ResumeProjectOverride>

export interface StructuredResumeProject {
  id: string
  title: string
  techStack: string[]
  problemSolved: string
  keyFeatures: string[]
  github?: string
  link?: string
  optionalDate?: string
}

export interface ProfessionalLinkItem {
  id: string
  label: string
  url: string
}

export interface ResumeCustomSection {
  id: string
  title: string
  enabled: boolean
  entries: string[]
}

export type ResumeSectionKey =
  | 'summary'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'hobbiesAchievements'
  | 'customSections'

export const DEFAULT_RESUME_SECTION_ORDER: ResumeSectionKey[] = [
  'summary',
  'skills',
  'projects',
  'experience',
  'education',
  'certifications',
  'hobbiesAchievements',
  'customSections',
]

export const RESUME_SECTION_LABELS: Record<ResumeSectionKey, string> = {
  summary: 'Professional Summary',
  skills: 'Technical Skills',
  projects: 'Projects',
  experience: 'Work Experience',
  education: 'Education',
  certifications: 'Certifications',
  hobbiesAchievements: 'Hobbies / Achievements',
  customSections: 'Custom Sections',
}

export type EducationSectionKey = 'bachelors' | 'diploma' | 'tenth'

export interface PositionResumeConfig {
  selectedSkillIds?: string[]
  customSkills?: { id: string; name: string; category: string }[]
  selectedExperienceIds?: string[]
  selectedEducationKeys?: EducationSectionKey[]
  selectedCertificationIds?: string[]
  hobbies?: string[]
  achievements?: string[]
  customSections?: ResumeCustomSection[]
  sectionOrder?: ResumeSectionKey[]
}

export type PositionResumeConfigsMap = Record<string, PositionResumeConfig>

export interface SharedResumeConfig {
  additionalLinks: ProfessionalLinkItem[]
}

export function normalizeProjectKey(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')
}

export function mergeDashboardProjects(
  rawProjects: unknown,
  rawWorkingProjects?: unknown
): ProjectItem[] {
  const showcase = parseProjectsCollection(rawProjects)
  const working = parseWorkingProjectsList(rawWorkingProjects)
  const seen = new Set(showcase.map((p) => normalizeProjectKey(p.title)))
  const extra: ProjectItem[] = []

  for (const item of working) {
    const key = normalizeProjectKey(item.title)
    if (!key || seen.has(key)) continue
    seen.add(key)
    extra.push({
      id: `working_${item.id}`,
      title: item.title,
      description: item.description,
      image: item.imageUrl,
      images: item.images,
      technologies: item.technologies,
      link: item.liveUrl,
      github: item.githubUrl,
      featured: item.featured,
    })
  }

  return [...showcase, ...extra]
}

export function extractPositionProjectSelections(rawSummaries: unknown): PositionProjectsMap {
  if (!rawSummaries || typeof rawSummaries !== 'object') return {}
  const root = (rawSummaries as Record<string, unknown>).positionProjects
  if (!root || typeof root !== 'object') return {}

  const result: PositionProjectsMap = {}
  for (const [roleId, rawEntry] of Object.entries(root as Record<string, unknown>)) {
    if (Array.isArray(rawEntry)) {
      const s1 = typeof rawEntry[0] === 'string' ? rawEntry[0].trim() : ''
      const s2 = typeof rawEntry[1] === 'string' ? rawEntry[1].trim() : ''
      result[roleId] = s1 && s1 === s2 ? [s1, ''] : [s1, s2]
    } else if (rawEntry && typeof rawEntry === 'object') {
      const rec = rawEntry as Record<string, unknown>
      const s1 = typeof rec.slot1 === 'string' ? rec.slot1.trim() : ''
      const s2 = typeof rec.slot2 === 'string' ? rec.slot2.trim() : ''
      result[roleId] = s1 && s1 === s2 ? [s1, ''] : [s1, s2]
    }
  }
  return result
}

export function extractProjectOverrides(rawSummaries: unknown): ResumeProjectOverridesMap {
  if (!rawSummaries || typeof rawSummaries !== 'object') return {}
  const root = (rawSummaries as Record<string, unknown>).projectOverrides
  if (!root || typeof root !== 'object') return {}

  const result: ResumeProjectOverridesMap = {}
  for (const [projId, rawVal] of Object.entries(root as Record<string, unknown>)) {
    if (!rawVal || typeof rawVal !== 'object') continue
    const rec = rawVal as Record<string, unknown>
    const problemSolved =
      typeof rec.problemSolved === 'string' ? rec.problemSolved.trim() : undefined
    const keyFeatures = Array.isArray(rec.keyFeatures)
      ? rec.keyFeatures
          .map((item) => String(item).trim())
          .filter(Boolean)
          .slice(0, 3)
      : undefined
    result[projId] = {
      ...(problemSolved ? { problemSolved } : {}),
      ...(keyFeatures && keyFeatures.length > 0 ? { keyFeatures } : {}),
    }
  }
  return result
}

function sanitizeStringArray(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined
  return raw.map((v) => String(v).trim()).filter(Boolean)
}

function normalizeSectionOrder(raw: unknown): ResumeSectionKey[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const validSet = new Set<ResumeSectionKey>(DEFAULT_RESUME_SECTION_ORDER)
  const picked: ResumeSectionKey[] = []
  for (const item of raw) {
    if (typeof item === 'string' && validSet.has(item as ResumeSectionKey)) {
      const k = item as ResumeSectionKey
      if (!picked.includes(k)) picked.push(k)
    }
  }
  for (const k of DEFAULT_RESUME_SECTION_ORDER) {
    if (!picked.includes(k)) picked.push(k)
  }
  return picked
}

export function extractPositionResumeConfigs(rawSummaries: unknown): PositionResumeConfigsMap {
  if (!rawSummaries || typeof rawSummaries !== 'object') return {}
  const root = (rawSummaries as Record<string, unknown>).positionConfigs
  if (!root || typeof root !== 'object') return {}

  const result: PositionResumeConfigsMap = {}
  for (const [roleId, rawCfg] of Object.entries(root as Record<string, unknown>)) {
    if (!rawCfg || typeof rawCfg !== 'object') continue
    const rec = rawCfg as Record<string, unknown>

    const customSkills = Array.isArray(rec.customSkills)
      ? rec.customSkills
          .map((item, idx) => {
            if (!item || typeof item !== 'object') return null
            const s = item as Record<string, unknown>
            const name = typeof s.name === 'string' ? s.name.trim() : ''
            if (!name) return null
            return {
              id: typeof s.id === 'string' && s.id ? s.id : `cskill_${idx}`,
              name,
              category:
                typeof s.category === 'string' && s.category.trim()
                  ? s.category.trim()
                  : 'Core',
            }
          })
          .filter((x): x is { id: string; name: string; category: string } => x !== null)
      : undefined

    const customSections = Array.isArray(rec.customSections)
      ? rec.customSections
          .map((item, idx) => {
            if (!item || typeof item !== 'object') return null
            const cs = item as Record<string, unknown>
            const title = typeof cs.title === 'string' ? cs.title.trim() : ''
            if (!title) return null
            return {
              id: typeof cs.id === 'string' && cs.id ? cs.id : `sec_${idx}`,
              title,
              enabled: cs.enabled !== false,
              entries: sanitizeStringArray(cs.entries) || [],
            }
          })
          .filter((x): x is ResumeCustomSection => x !== null)
      : undefined

    const selectedEducationKeys = Array.isArray(rec.selectedEducationKeys)
      ? rec.selectedEducationKeys.filter(
          (k): k is EducationSectionKey =>
            k === 'bachelors' || k === 'diploma' || k === 'tenth'
        )
      : undefined

    result[roleId] = {
      ...(Array.isArray(rec.selectedSkillIds)
        ? { selectedSkillIds: rec.selectedSkillIds.map((v) => String(v)) }
        : {}),
      ...(customSkills ? { customSkills } : {}),
      ...(Array.isArray(rec.selectedExperienceIds)
        ? { selectedExperienceIds: rec.selectedExperienceIds.map((v) => String(v)) }
        : {}),
      ...(selectedEducationKeys ? { selectedEducationKeys } : {}),
      ...(Array.isArray(rec.selectedCertificationIds)
        ? { selectedCertificationIds: rec.selectedCertificationIds.map((v) => String(v)) }
        : {}),
      ...(rec.hobbies !== undefined ? { hobbies: sanitizeStringArray(rec.hobbies) || [] } : {}),
      ...(rec.achievements !== undefined
        ? { achievements: sanitizeStringArray(rec.achievements) || [] }
        : {}),
      ...(customSections ? { customSections } : {}),
      ...(rec.sectionOrder !== undefined
        ? { sectionOrder: normalizeSectionOrder(rec.sectionOrder) }
        : {}),
    }
  }
  return result
}

export function extractSharedResumeConfig(rawSummaries: unknown): SharedResumeConfig {
  if (!rawSummaries || typeof rawSummaries !== 'object') {
    return { additionalLinks: [] }
  }
  const root = (rawSummaries as Record<string, unknown>).sharedResumeConfig
  if (!root || typeof root !== 'object') {
    return { additionalLinks: [] }
  }
  const rec = root as Record<string, unknown>
  const additionalLinks: ProfessionalLinkItem[] = Array.isArray(rec.additionalLinks)
    ? rec.additionalLinks
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null
          const ln = item as Record<string, unknown>
          const label = typeof ln.label === 'string' ? ln.label.trim() : ''
          const url = typeof ln.url === 'string' ? ln.url.trim() : ''
          if (!label || !url) return null
          return {
            id: typeof ln.id === 'string' && ln.id ? ln.id : `link_${idx}`,
            label,
            url,
          }
        })
        .filter((x): x is ProfessionalLinkItem => x !== null)
    : []

  return { additionalLinks }
}

export function updatePositionProjectSlot(
  current: PositionProjectsMap,
  roleId: string,
  slotIndex: 0 | 1,
  projectId: string
): PositionProjectsMap {
  const existing: PositionProjectTuple = current[roleId]
    ? ([...current[roleId]] as PositionProjectTuple)
    : ['', '']
  const trimmedId = projectId.trim()
  const otherIndex = slotIndex === 0 ? 1 : 0

  if (trimmedId && existing[otherIndex] === trimmedId) {
    return current
  }

  existing[slotIndex] = trimmedId
  return {
    ...current,
    [roleId]: existing,
  }
}

export function resolveSelectedProjectsForRole(
  allProjects: ProjectItem[],
  slots: PositionProjectTuple | undefined
): ProjectItem[] {
  if (!slots) return []
  const byId = new Map(allProjects.map((p) => [p.id, p]))
  const selected: ProjectItem[] = []
  const seen = new Set<string>()

  for (const id of slots) {
    if (!id || seen.has(id)) continue
    const match = byId.get(id)
    if (match) {
      seen.add(id)
      selected.push(match)
    }
    if (selected.length >= 2) break
  }

  return selected
}

/**
 * Classifies an ExperienceItem cleanly so training courses are kept separate from employment.
 */
export function inferExperienceType(exp: ExperienceItem): 'employment' | 'internship' | 'training' {
  if (exp.entryType) return exp.entryType
  const combined = `${exp.role} ${exp.description}`.toLowerCase()
  if (
    combined.includes('training') ||
    combined.includes('trainer') ||
    combined.includes('bootcamp') ||
    combined.includes('coursework') ||
    combined.includes('student')
  ) {
    return 'training'
  }
  if (combined.includes('intern')) return 'internship'
  return 'employment'
}

export function resolveSkillsForPosition(
  allSkills: SkillItem[],
  roleFilteredDefaults: SkillItem[],
  config?: PositionResumeConfig
): SkillItem[] {
  const selectedBase =
    config?.selectedSkillIds !== undefined
      ? allSkills.filter((s) => config.selectedSkillIds!.includes(s.id))
      : roleFilteredDefaults

  const custom: SkillItem[] = (config?.customSkills || []).map((c) => ({
    id: c.id,
    name: c.name,
    category: c.category,
  }))

  return [...selectedBase, ...custom]
}

export function reorderCustomSectionsList(
  sections: ResumeCustomSection[],
  index: number,
  direction: 'up' | 'down'
): ResumeCustomSection[] {
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= sections.length) return sections
  const next = [...sections]
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  return next
}

function cleanSentence(text: string): string {
  return text.replace(/\s+/g, ' ').trim().replace(/^[•\-–—]+\s*/, '')
}

function truncateCleanly(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text
  const slice = text.slice(0, maxLen)
  const lastSpace = slice.lastIndexOf(' ')
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).replace(/[,:;.\s]+$/, '')}...`
}

export function structureProjectForResume(
  project: ProjectItem,
  override?: ResumeProjectOverride
): StructuredResumeProject {
  const title = project.title.trim()
  const techStack = project.technologies
  const rawDesc = (project.description || '').replace(/\s+/g, ' ').trim()

  const explicitProblem = override?.problemSolved?.trim() || project.problemSolved?.trim()
  const explicitFeatures =
    override?.keyFeatures && override.keyFeatures.length > 0
      ? override.keyFeatures.slice(0, 3)
      : project.keyFeatures && project.keyFeatures.length > 0
        ? project.keyFeatures.slice(0, 3)
        : null

  const sentences = rawDesc
    ? rawDesc
        .split(/(?<=[.!?])\s+/)
        .map(cleanSentence)
        .filter((s) => s.length > 4)
    : []

  let problemSolved = explicitProblem || ''
  if (!problemSolved && sentences.length > 0) {
    problemSolved = truncateCleanly(sentences[0], 190)
  }

  let keyFeatures: string[] = explicitFeatures ? [...explicitFeatures] : []
  if (keyFeatures.length === 0 && sentences.length > 1) {
    const candidates: string[] = []
    for (const sentence of sentences.slice(1)) {
      if (candidates.length >= 3) break
      const parts = sentence
        .split(/,\s+(?:and\s+)?/i)
        .map((p) => cleanSentence(p).replace(/\.$/, ''))
        .filter((p) => p.length >= 12 && !/^(with|using)\s+[a-z0-9.,\s]+$/i.test(p))

      if (parts.length >= 2 && sentence.length > 90) {
        for (const part of parts) {
          if (candidates.length >= 3) break
          candidates.push(truncateCleanly(part, 110))
        }
      } else {
        candidates.push(truncateCleanly(sentence.replace(/\.$/, ''), 130))
      }
    }
    keyFeatures = candidates.slice(0, 3)
  }

  return {
    id: project.id,
    title,
    techStack,
    problemSolved,
    keyFeatures,
    github: project.github,
    link: project.link,
    optionalDate: project.duration,
  }
}
