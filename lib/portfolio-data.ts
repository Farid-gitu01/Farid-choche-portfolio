export interface ProfileData {
  name?: string
  title?: string
  summary?: string
  profileImage?: string
  profileImageStoragePath?: string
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
  portfolio?: string
}

export interface SkillItem {
  id: string
  name: string
  category: string
  level?: number | string
  role?: string
}

export interface ProjectImageItem {
  id: string
  url: string
  storagePath?: string
  source: 'upload' | 'url'
  fileName?: string
  order: number
}

export interface ProjectItem {
  id: string
  title: string
  description: string
  image?: string
  images?: ProjectImageItem[]
  technologies: string[]
  link?: string
  github?: string
  featured?: boolean
  role?: string
  problemSolved?: string
  keyFeatures?: string[]
  duration?: string
}

export function parseProjectImages(rawImages: unknown, fallbackImage?: unknown): ProjectImageItem[] {
  const parsed: ProjectImageItem[] = []
  if (Array.isArray(rawImages)) {
    rawImages.forEach((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        parsed.push({
          id: `img_${idx}`,
          url: item.trim(),
          source: 'url',
          order: idx,
        })
      } else if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>
        if (typeof rec.url === 'string' && rec.url.trim()) {
          const entry: ProjectImageItem = {
            id: typeof rec.id === 'string' && rec.id ? rec.id : `img_${idx}`,
            url: rec.url.trim(),
            source: rec.source === 'upload' ? 'upload' : 'url',
            order: typeof rec.order === 'number' ? rec.order : idx,
          }
          if (typeof rec.storagePath === 'string' && rec.storagePath) entry.storagePath = rec.storagePath
          if (typeof rec.fileName === 'string' && rec.fileName) entry.fileName = rec.fileName
          parsed.push(entry)
        }
      }
    })
  } else if (rawImages && typeof rawImages === 'object') {
    Object.entries(rawImages as Record<string, unknown>).forEach(([key, item], idx) => {
      if (!item || typeof item !== 'object') return
      const rec = item as Record<string, unknown>
      if (typeof rec.url === 'string' && rec.url.trim()) {
        const entry: ProjectImageItem = {
          id: key,
          url: rec.url.trim(),
          source: rec.source === 'upload' ? 'upload' : 'url',
          order: typeof rec.order === 'number' ? rec.order : idx,
        }
        if (typeof rec.storagePath === 'string' && rec.storagePath) entry.storagePath = rec.storagePath
        if (typeof rec.fileName === 'string' && rec.fileName) entry.fileName = rec.fileName
        parsed.push(entry)
      }
    })
  }

  const sorted = parsed.sort((a, b) => a.order - b.order)
  if (sorted.length > 0) return sorted

  if (typeof fallbackImage === 'string' && fallbackImage.trim()) {
    return [
      {
        id: 'img_legacy_0',
        url: fallbackImage.trim(),
        source: 'url',
        order: 0,
      },
    ]
  }
  return []
}

export type ExperienceEntryType = 'employment' | 'internship' | 'training'

export interface ExperienceItem {
  id: string
  role: string
  company: string
  duration: string
  description: string
  category?: string
  entryType?: ExperienceEntryType
}

export interface TenthEducation {
  school: string
  board: string
  percentage: string
  year: string
}

export interface DiplomaEducation {
  institute: string
  branch: string
  percentage: string
  year: string
}

export interface BachelorsEducation {
  college: string
  degree: string
  branch: string
  cgpa: string
  year: string
}

export interface EducationData {
  tenth?: TenthEducation
  diploma?: DiplomaEducation
  bachelors?: BachelorsEducation
}

export interface CertificationItem {
  id: string
  title: string
  issuer: string
  year: string
  credentialUrl?: string
}

/**
 * Normalizes project technologies whether stored in Firebase as an array or a comma-separated string.
 */
export function normalizeTechnologies(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

/**
 * Checks whether a Firebase node entry is a direct record or a nested role bucket.
 * Preserves compatibility with both flat (`collection/{id}`) and legacy role-nested (`collection/{role}/{id}`) schemas.
 */
export function parseSkillsCollection(raw: unknown, roleFilter?: string): SkillItem[] {
  if (!raw || typeof raw !== 'object') return []

  const flat: SkillItem[] = []
  const roleScoped: SkillItem[] = []

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue
    const record = value as Record<string, unknown>

    if (typeof record.name === 'string') {
      flat.push({
        id: key,
        name: record.name,
        category: typeof record.category === 'string' ? record.category : 'Core',
        level:
          typeof record.level === 'number' || typeof record.level === 'string'
            ? record.level
            : undefined,
        role: typeof record.role === 'string' ? record.role : undefined,
      })
    } else {
      // Legacy nested bucket: skills/{role}/{id}
      for (const [nestedId, nestedVal] of Object.entries(record)) {
        if (!nestedVal || typeof nestedVal !== 'object') continue
        const item = nestedVal as Record<string, unknown>
        if (typeof item.name !== 'string') continue
        const entry: SkillItem = {
          id: `${key}_${nestedId}`,
          name: item.name,
          category: typeof item.category === 'string' ? item.category : 'Core',
          level:
            typeof item.level === 'number' || typeof item.level === 'string'
              ? item.level
              : undefined,
          role: key,
        }
        if (!roleFilter || key.toLowerCase() === roleFilter.toLowerCase()) {
          roleScoped.push(entry)
        }
      }
    }
  }

  if (roleFilter) {
    if (roleScoped.length > 0) return roleScoped
    return filterSkillsForRole(flat, roleFilter)
  }

  // Deduplicate if both flat and nested exist
  const combined = [...flat, ...roleScoped]
  const seen = new Set<string>()
  return combined.filter((item) => {
    const sig = `${item.name.toLowerCase()}::${item.category.toLowerCase()}`
    if (seen.has(sig)) return false
    seen.add(sig)
    return true
  })
}

export function filterSkillsForRole(skills: SkillItem[], roleId: string): SkillItem[] {
  const normalizedRole = roleId.toLowerCase()
  const roleCategoryMap: Record<string, string[]> = {
    frontend: ['frontend', 'frontend development', 'ui', 'core', 'tools'],
    backend: ['backend', 'database', 'backend & database', 'core', 'tools'],
    fullstack: ['frontend', 'frontend development', 'backend', 'database', 'backend & database', 'tools', 'core'],
    mern: ['frontend', 'frontend development', 'backend', 'database', 'backend & database', 'tools'],
    softwareengineer: ['frontend', 'backend', 'database', 'programming', 'programming fundamentals', 'core', 'architecture', 'methodology', 'tools'],
    dataanalyst: ['data & analytics', 'analytics', 'visualization', 'data analysis', 'database', 'dataentry', 'data entry'],
  }

  const allowed = roleCategoryMap[normalizedRole]
  if (!allowed) return skills

  const explicitMatches = skills.filter(
    (s) => s.role && s.role.toLowerCase() === normalizedRole
  )
  if (explicitMatches.length > 0) return explicitMatches

  const categoryMatches = skills.filter((s) =>
    allowed.includes((s.category || '').toLowerCase().trim())
  )
  return categoryMatches.length > 0 ? categoryMatches : skills
}

export function parseProjectsCollection(raw: unknown, roleFilter?: string): ProjectItem[] {
  if (!raw || typeof raw !== 'object') return []

  const flat: ProjectItem[] = []
  const roleScoped: ProjectItem[] = []

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue
    const record = value as Record<string, unknown>

    if (typeof record.title === 'string') {
      const images = parseProjectImages(record.images, record.image)
      flat.push({
        id: key,
        title: record.title,
        description: typeof record.description === 'string' ? record.description : '',
        image:
          typeof record.image === 'string' && record.image.trim()
            ? record.image.trim()
            : images[0]?.url,
        ...(images.length > 0 ? { images } : {}),
        technologies: normalizeTechnologies(record.technologies),
        link: typeof record.link === 'string' ? record.link : undefined,
        github: typeof record.github === 'string' ? record.github : undefined,
        featured: record.featured === true || record.featured === 'true',
        role: typeof record.role === 'string' ? record.role : undefined,
        problemSolved: typeof record.problemSolved === 'string' ? record.problemSolved : undefined,
        keyFeatures: Array.isArray(record.keyFeatures)
          ? record.keyFeatures.map((f) => String(f).trim()).filter(Boolean)
          : undefined,
        duration: typeof record.duration === 'string' ? record.duration : undefined,
      })
    } else {
      for (const [nestedId, nestedVal] of Object.entries(record)) {
        if (!nestedVal || typeof nestedVal !== 'object') continue
        const item = nestedVal as Record<string, unknown>
        if (typeof item.title !== 'string') continue
        const images = parseProjectImages(item.images, item.image)
        const entry: ProjectItem = {
          id: `${key}_${nestedId}`,
          title: item.title,
          description: typeof item.description === 'string' ? item.description : '',
          image:
            typeof item.image === 'string' && item.image.trim()
              ? item.image.trim()
              : images[0]?.url,
          ...(images.length > 0 ? { images } : {}),
          technologies: normalizeTechnologies(item.technologies),
          link: typeof item.link === 'string' ? item.link : undefined,
          github: typeof item.github === 'string' ? item.github : undefined,
          featured: item.featured === true || item.featured === 'true',
          role: key,
          problemSolved: typeof item.problemSolved === 'string' ? item.problemSolved : undefined,
          keyFeatures: Array.isArray(item.keyFeatures)
            ? item.keyFeatures.map((f) => String(f).trim()).filter(Boolean)
            : undefined,
          duration: typeof item.duration === 'string' ? item.duration : undefined,
        }
        if (!roleFilter || key.toLowerCase() === roleFilter.toLowerCase()) {
          roleScoped.push(entry)
        }
      }
    }
  }

  const result = roleFilter && roleScoped.length > 0 ? roleScoped : [...flat, ...roleScoped]
  const seen = new Set<string>()
  return result
    .filter((item) => {
      const sig = item.title.toLowerCase()
      if (seen.has(sig)) return false
      seen.add(sig)
      return true
    })
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
}

export function parseExperienceCollection(raw: unknown, roleFilter?: string): ExperienceItem[] {
  if (!raw || typeof raw !== 'object') return []

  const flat: ExperienceItem[] = []
  const roleScoped: ExperienceItem[] = []

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue
    const record = value as Record<string, unknown>

    if (typeof record.role === 'string' || typeof record.position === 'string' || typeof record.company === 'string') {
      flat.push({
        id: key,
        role:
          typeof record.role === 'string'
            ? record.role
            : typeof record.position === 'string'
              ? record.position
              : '',
        company: typeof record.company === 'string' ? record.company : '',
        duration: typeof record.duration === 'string' ? record.duration : '',
        description: typeof record.description === 'string' ? record.description : '',
        category: typeof record.category === 'string' ? record.category : undefined,
        entryType:
          record.entryType === 'employment' ||
          record.entryType === 'internship' ||
          record.entryType === 'training'
            ? record.entryType
            : undefined,
      })
    } else {
      for (const [nestedId, nestedVal] of Object.entries(record)) {
        if (!nestedVal || typeof nestedVal !== 'object') continue
        const item = nestedVal as Record<string, unknown>
        if (typeof item.role !== 'string' && typeof item.position !== 'string' && typeof item.company !== 'string') {
          continue
        }
        const entry: ExperienceItem = {
          id: `${key}_${nestedId}`,
          role:
            typeof item.role === 'string'
              ? item.role
              : typeof item.position === 'string'
                ? item.position
                : '',
          company: typeof item.company === 'string' ? item.company : '',
          duration: typeof item.duration === 'string' ? item.duration : '',
          description: typeof item.description === 'string' ? item.description : '',
          category: key,
          entryType:
            item.entryType === 'employment' ||
            item.entryType === 'internship' ||
            item.entryType === 'training'
              ? item.entryType
              : undefined,
        }
        if (!roleFilter || key.toLowerCase() === roleFilter.toLowerCase()) {
          roleScoped.push(entry)
        }
      }
    }
  }

  if (roleFilter) {
    if (roleScoped.length > 0) return roleScoped
    const matchingFlat = flat.filter(
      (item) => !item.category || item.category === 'all' || item.category.toLowerCase() === roleFilter.toLowerCase()
    )
    return matchingFlat.length > 0 ? matchingFlat : flat
  }

  return [...flat, ...roleScoped]
}

export function extractProfileSummary(raw: unknown, roleId: string): string {
  if (!raw || typeof raw !== 'object') return ''
  const map = raw as Record<string, unknown>
  const entry = map[roleId]
  if (!entry) return ''
  if (typeof entry === 'string') return entry
  if (typeof entry === 'object') {
    const obj = entry as Record<string, unknown>
    if (typeof obj.summary === 'string') return obj.summary
    if (typeof obj.text === 'string') return obj.text
  }
  return ''
}
