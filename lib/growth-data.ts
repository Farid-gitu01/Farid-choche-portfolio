import { normalizeTechnologies, parseProjectImages, type ProjectImageItem } from '@/lib/portfolio-data'

// ==========================================
// 1. MY PROGRESS
// ==========================================
export const PROGRESS_STATUSES = [
  'Not Started',
  'Learning',
  'In Progress',
  'Practicing',
  'Completed',
] as const
export type ProgressStatus = (typeof PROGRESS_STATUSES)[number]

export const SKILL_LEVELS = [
  'Beginner',
  'Basic',
  'Intermediate',
  'Advanced',
  'Proficient',
] as const
export type SkillLevel = (typeof SKILL_LEVELS)[number]

export const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard'] as const
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number]

export interface ProgressEntry {
  id: string
  technology: string
  category: string
  taskTitle: string
  description: string
  learningObjectives: string[]
  toUnderstand: string
  difficulty: DifficultyLevel
  startDate: string
  targetDate: string
  progressPct: number
  status: ProgressStatus
  skillLevel: SkillLevel
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

export type PublicProgressEntry = Omit<ProgressEntry, 'isPublic'>

export function toPublicProgress(item: ProgressEntry): PublicProgressEntry {
  const { isPublic: _ignored, ...rest } = item
  void _ignored
  return rest
}

// ==========================================
// 2. WORKING PROJECTS (TWO CATEGORIES)
// ==========================================
export const WORKING_PROJECT_CATEGORIES = [
  { id: 'landing_page', label: 'Landing Page Projects' },
  { id: 'product_service', label: 'Product & Service-Based Projects' },
] as const
export type WorkingProjectCategory = (typeof WORKING_PROJECT_CATEGORIES)[number]['id']

export const WORKING_PROJECT_STATUSES = [
  'In Progress',
  'Completed',
  'Maintained',
] as const
export type WorkingProjectStatus = (typeof WORKING_PROJECT_STATUSES)[number]

export interface WorkingProjectItem {
  id: string
  category: WorkingProjectCategory
  title: string
  description: string
  imageUrl?: string
  imageStoragePath?: string
  images?: ProjectImageItem[]
  technologies: string[]
  githubUrl?: string
  liveUrl?: string
  status: WorkingProjectStatus
  featured: boolean
  isPublic: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export type PublicWorkingProjectImage = Omit<ProjectImageItem, 'storagePath'>

export type PublicWorkingProjectItem = Omit<
  WorkingProjectItem,
  'isPublic' | 'imageStoragePath' | 'images'
> & {
  images?: PublicWorkingProjectImage[]
}

export function toPublicWorkingProject(item: WorkingProjectItem): PublicWorkingProjectItem {
  const { isPublic: _p, imageStoragePath: _s, images, ...rest } = item
  void _p
  void _s
  if (images && images.length > 0) {
    return {
      ...rest,
      images: images.map(({ storagePath: _sp, ...imgRest }) => {
        void _sp
        return imgRest
      }),
    }
  }
  return rest
}

// ==========================================
// 3. ENGLISH SPEAKING PRACTICE (100% PRIVATE)
// ==========================================
export const ENGLISH_CATEGORIES = [
  'Self Introduction',
  'Daily Conversation',
  'Technical Interview',
  'HR Interview',
  'Project Explanation',
  'Group Discussion',
  'General Communication',
  'Presentation Practice',
] as const
export type EnglishCategory = (typeof ENGLISH_CATEGORIES)[number]

export interface EnglishTopicItem {
  id: string
  title: string
  category: EnglishCategory
  taskType: 'Topic' | 'Daily Task' | 'Speaking Challenge'
  description: string
  instructions: string
  practiceDate: string
  completed: boolean
  privateNotes: string
  createdAt: string
  updatedAt: string
}

export interface EnglishRecordingItem {
  id: string
  topicId: string
  topicTitle: string
  category: string
  storagePath: string
  mimeType: string
  durationSec: number
  notes: string
  createdAt: string
}

// ==========================================
// 4. TECH STACK (ADVANCED FILTERABLE)
// ==========================================
export const TECH_STACK_CATEGORIES = [
  { id: 'frontend', label: 'Frontend Development' },
  { id: 'backend', label: 'Backend Development' },
  { id: 'database', label: 'Database' },
  { id: 'cs_fundamentals', label: 'Computer Science Fundamentals' },
] as const
export type TechStackCategory = (typeof TECH_STACK_CATEGORIES)[number]['id']

export const TECH_STACK_STATUSES = [
  'Not Started',
  'Currently Learning',
  'Practiced',
  'Completed',
] as const
export type TechStackStatus = (typeof TECH_STACK_STATUSES)[number]

export interface ResourceLink {
  title: string
  url: string
}

export interface TechStackEntry {
  id: string
  name: string
  category: TechStackCategory
  description: string
  learningNotes: string
  level: SkillLevel
  status: TechStackStatus
  resources: ResourceLink[]
  isPublic: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export type PublicTechStackEntry = Omit<TechStackEntry, 'learningNotes' | 'isPublic'>

export function toPublicTechStack(item: TechStackEntry): PublicTechStackEntry {
  const { learningNotes: _n, isPublic: _p, ...rest } = item
  void _n
  void _p
  return rest
}

// ==========================================
// 5. SOCIAL MEDIA MANAGEMENT
// ==========================================
export const SOCIAL_PLATFORMS = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'pinterest', label: 'Pinterest' },
] as const
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]['id']

export const SOCIAL_CONTENT_STATUSES = [
  'Idea',
  'Planned',
  'In Progress',
  'Scheduled',
  'Published',
] as const
export type SocialContentStatus = (typeof SOCIAL_CONTENT_STATUSES)[number]

export interface SocialAccountEntry {
  id: string
  platform: SocialPlatform
  accountName: string
  profileUrl: string
  profileImage?: string
  imageStoragePath?: string
  description: string
  followersCount: number
  engagementSummary: string
  privateNotes: string
  isPublic: boolean
  showMetricsPublicly: boolean
  updatedAt: string
}

export interface SocialPostEntry {
  id: string
  accountId: string
  platform: SocialPlatform
  title: string
  status: SocialContentStatus
  scheduledDate: string
  description: string
  notes: string
  performanceNotes: string
  createdAt: string
  updatedAt: string
}

export interface PublicSocialProfile {
  id: string
  platform: SocialPlatform
  accountName: string
  profileUrl: string
  profileImage?: string
  description: string
  followersCount?: number
  engagementSummary?: string
}

export function toPublicSocialProfile(account: SocialAccountEntry): PublicSocialProfile {
  return {
    id: account.id,
    platform: account.platform,
    accountName: account.accountName,
    profileUrl: account.profileUrl,
    ...(account.profileImage ? { profileImage: account.profileImage } : {}),
    description: account.description,
    ...(account.showMetricsPublicly
      ? {
          followersCount: account.followersCount,
          engagementSummary: account.engagementSummary,
        }
      : {}),
  }
}

// ==========================================
// 6. LEARNING AREA (HIERARCHICAL ROADMAPS)
// ==========================================
export interface LearningResource {
  id: string
  title: string
  url: string
  type: 'video' | 'docs' | 'article'
}

export interface LearningTask {
  id: string
  title: string
  completed: boolean
}

export interface LearningTopic {
  id: string
  title: string
  order: number
  completed: boolean
  privateNotes: string
  tasks: Record<string, LearningTask>
  resources: LearningResource[]
}

export interface LearningModule {
  id: string
  title: string
  order: number
  topics: Record<string, LearningTopic>
}

export interface LearningPathEntry {
  id: string
  subject: string
  description: string
  objectives: string[]
  syllabusSummary: string
  prerequisites: string[]
  difficulty: DifficultyLevel
  targetDate: string
  isPublic: boolean
  started: boolean
  modules: Record<string, LearningModule>
  createdAt: string
  updatedAt: string
}

export interface PublicLearningTopic {
  id: string
  title: string
  order: number
  completed: boolean
  tasksTotal: number
  tasksCompleted: number
  resources: LearningResource[]
}

export interface PublicLearningModule {
  id: string
  title: string
  order: number
  topics: PublicLearningTopic[]
}

export interface PublicLearningPath {
  id: string
  subject: string
  description: string
  objectives: string[]
  difficulty: DifficultyLevel
  targetDate: string
  totalTopics: number
  completedTopics: number
  progressPct: number
  modules: PublicLearningModule[]
}

export function computeLearningPathProgress(path: LearningPathEntry): {
  totalTopics: number
  completedTopics: number
  progressPct: number
  nextIncompleteTopicTitle: string | null
} {
  const modules = Object.values(path.modules || {}).sort((a, b) => a.order - b.order)
  let totalTopics = 0
  let completedTopics = 0
  let nextIncompleteTopicTitle: string | null = null

  for (const mod of modules) {
    const topics = Object.values(mod.topics || {}).sort((a, b) => a.order - b.order)
    for (const topic of topics) {
      totalTopics += 1
      if (topic.completed) {
        completedTopics += 1
      } else if (!nextIncompleteTopicTitle) {
        nextIncompleteTopicTitle = `${mod.title} → ${topic.title}`
      }
    }
  }

  const progressPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0
  return { totalTopics, completedTopics, progressPct, nextIncompleteTopicTitle }
}

export function toPublicLearningPath(path: LearningPathEntry): PublicLearningPath {
  const { totalTopics, completedTopics, progressPct } = computeLearningPathProgress(path)
  const modules: PublicLearningModule[] = Object.values(path.modules || {})
    .sort((a, b) => a.order - b.order)
    .map((mod) => ({
      id: mod.id,
      title: mod.title,
      order: mod.order,
      topics: Object.values(mod.topics || {})
        .sort((a, b) => a.order - b.order)
        .map((topic) => {
          const tasksList = Object.values(topic.tasks || {})
          return {
            id: topic.id,
            title: topic.title,
            order: topic.order,
            completed: Boolean(topic.completed),
            tasksTotal: tasksList.length,
            tasksCompleted: tasksList.filter((t) => t.completed).length,
            resources: Array.isArray(topic.resources) ? topic.resources : [],
          }
        }),
    }))

  return {
    id: path.id,
    subject: path.subject,
    description: path.description,
    objectives: Array.isArray(path.objectives) ? path.objectives : [],
    difficulty: path.difficulty,
    targetDate: path.targetDate,
    totalTopics,
    completedTopics,
    progressPct,
    modules,
  }
}

// ==========================================
// COLLECTION PARSERS (SAFE NULL/UNDEFINED)
// ==========================================
export function parseRecordMap<T extends { id: string }>(
  raw: unknown,
  mapper: (id: string, val: Record<string, unknown>) => T | null
): T[] {
  if (!raw || typeof raw !== 'object') return []
  const out: T[] = []
  for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue
    const mapped = mapper(id, val as Record<string, unknown>)
    if (mapped) out.push(mapped)
  }
  return out
}

export function parseProgressList(raw: unknown): ProgressEntry[] {
  return parseRecordMap<ProgressEntry>(raw, (id, v) => {
    if (typeof v.taskTitle !== 'string' && typeof v.technology !== 'string') return null
    return {
      id,
      technology: String(v.technology || ''),
      category: String(v.category || 'Frontend'),
      taskTitle: String(v.taskTitle || ''),
      description: String(v.description || ''),
      learningObjectives: Array.isArray(v.learningObjectives)
        ? v.learningObjectives.map(String).filter(Boolean)
        : normalizeTechnologies(v.learningObjectives),
      toUnderstand: String(v.toUnderstand || ''),
      difficulty: (DIFFICULTY_LEVELS.includes(v.difficulty as DifficultyLevel)
        ? v.difficulty
        : 'Medium') as DifficultyLevel,
      startDate: String(v.startDate || ''),
      targetDate: String(v.targetDate || ''),
      progressPct: Math.min(100, Math.max(0, Number(v.progressPct) || 0)),
      status: (PROGRESS_STATUSES.includes(v.status as ProgressStatus)
        ? v.status
        : 'Not Started') as ProgressStatus,
      skillLevel: (SKILL_LEVELS.includes(v.skillLevel as SkillLevel)
        ? v.skillLevel
        : 'Beginner') as SkillLevel,
      isPublic: Boolean(v.isPublic),
      createdAt: String(v.createdAt || ''),
      updatedAt: String(v.updatedAt || ''),
    }
  }).sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt))
}

export function parseWorkingProjectsList(raw: unknown): WorkingProjectItem[] {
  return parseRecordMap<WorkingProjectItem>(raw, (id, v) => {
    if (typeof v.title !== 'string') return null
    const cat = v.category === 'landing_page' ? 'landing_page' : 'product_service'
    const images = parseProjectImages(v.images, v.imageUrl)
    const primaryUrl =
      typeof v.imageUrl === 'string' && v.imageUrl ? v.imageUrl : images[0]?.url
    return {
      id,
      category: cat,
      title: v.title,
      description: String(v.description || ''),
      imageUrl: primaryUrl,
      imageStoragePath:
        typeof v.imageStoragePath === 'string' && v.imageStoragePath
          ? v.imageStoragePath
          : images[0]?.storagePath,
      ...(images.length > 0 ? { images } : {}),
      technologies: normalizeTechnologies(v.technologies),
      githubUrl: typeof v.githubUrl === 'string' && v.githubUrl ? v.githubUrl : undefined,
      liveUrl: typeof v.liveUrl === 'string' && v.liveUrl ? v.liveUrl : undefined,
      status: (WORKING_PROJECT_STATUSES.includes(v.status as WorkingProjectStatus)
        ? v.status
        : 'Completed') as WorkingProjectStatus,
      featured: Boolean(v.featured),
      isPublic: Boolean(v.isPublic),
      order: Number(v.order) || 0,
      createdAt: String(v.createdAt || ''),
      updatedAt: String(v.updatedAt || ''),
    }
  }).sort((a, b) => a.order - b.order || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
}

export function parseTechStackList(raw: unknown): TechStackEntry[] {
  return parseRecordMap<TechStackEntry>(raw, (id, v) => {
    if (typeof v.name !== 'string') return null
    const validCat = TECH_STACK_CATEGORIES.some((c) => c.id === v.category)
      ? (v.category as TechStackCategory)
      : 'frontend'
    return {
      id,
      name: v.name,
      category: validCat,
      description: String(v.description || ''),
      learningNotes: String(v.learningNotes || ''),
      level: (SKILL_LEVELS.includes(v.level as SkillLevel)
        ? v.level
        : 'Beginner') as SkillLevel,
      status: (TECH_STACK_STATUSES.includes(v.status as TechStackStatus)
        ? v.status
        : 'Currently Learning') as TechStackStatus,
      resources: Array.isArray(v.resources)
        ? v.resources
            .filter((r): r is ResourceLink => Boolean(r && typeof r === 'object' && typeof (r as ResourceLink).url === 'string'))
            .map((r) => ({ title: String(r.title || r.url), url: String(r.url) }))
        : [],
      isPublic: Boolean(v.isPublic),
      order: Number(v.order) || 0,
      createdAt: String(v.createdAt || ''),
      updatedAt: String(v.updatedAt || ''),
    }
  }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

export function parseEnglishTopicsList(raw: unknown): EnglishTopicItem[] {
  return parseRecordMap<EnglishTopicItem>(raw, (id, v) => {
    if (typeof v.title !== 'string') return null
    return {
      id,
      title: v.title,
      category: (ENGLISH_CATEGORIES.includes(v.category as EnglishCategory)
        ? v.category
        : 'General Communication') as EnglishCategory,
      taskType:
        v.taskType === 'Daily Task' || v.taskType === 'Speaking Challenge'
          ? v.taskType
          : 'Topic',
      description: String(v.description || ''),
      instructions: String(v.instructions || ''),
      practiceDate: String(v.practiceDate || ''),
      completed: Boolean(v.completed),
      privateNotes: String(v.privateNotes || ''),
      createdAt: String(v.createdAt || ''),
      updatedAt: String(v.updatedAt || ''),
    }
  }).sort((a, b) => (b.practiceDate || b.createdAt).localeCompare(a.practiceDate || a.createdAt))
}

export function parseEnglishRecordingsList(raw: unknown): EnglishRecordingItem[] {
  return parseRecordMap<EnglishRecordingItem>(raw, (id, v) => {
    if (typeof v.storagePath !== 'string') return null
    return {
      id,
      topicId: String(v.topicId || ''),
      topicTitle: String(v.topicTitle || 'Practice Session'),
      category: String(v.category || 'General Communication'),
      storagePath: v.storagePath,
      mimeType: String(v.mimeType || 'audio/webm'),
      durationSec: Number(v.durationSec) || 0,
      notes: String(v.notes || ''),
      createdAt: String(v.createdAt || ''),
    }
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function parseSocialAccountsList(raw: unknown): SocialAccountEntry[] {
  return parseRecordMap<SocialAccountEntry>(raw, (id, v) => {
    if (typeof v.accountName !== 'string') return null
    const platform = SOCIAL_PLATFORMS.some((p) => p.id === v.platform)
      ? (v.platform as SocialPlatform)
      : 'instagram'
    return {
      id,
      platform,
      accountName: v.accountName,
      profileUrl: String(v.profileUrl || ''),
      profileImage: typeof v.profileImage === 'string' && v.profileImage ? v.profileImage : undefined,
      imageStoragePath:
        typeof v.imageStoragePath === 'string' && v.imageStoragePath
          ? v.imageStoragePath
          : undefined,
      description: String(v.description || ''),
      followersCount: Number(v.followersCount) || 0,
      engagementSummary: String(v.engagementSummary || ''),
      privateNotes: String(v.privateNotes || ''),
      isPublic: Boolean(v.isPublic),
      showMetricsPublicly: Boolean(v.showMetricsPublicly),
      updatedAt: String(v.updatedAt || ''),
    }
  })
}

export function parseSocialPostsList(raw: unknown): SocialPostEntry[] {
  return parseRecordMap<SocialPostEntry>(raw, (id, v) => {
    if (typeof v.title !== 'string') return null
    const platform = SOCIAL_PLATFORMS.some((p) => p.id === v.platform)
      ? (v.platform as SocialPlatform)
      : 'instagram'
    return {
      id,
      accountId: String(v.accountId || ''),
      platform,
      title: v.title,
      status: (SOCIAL_CONTENT_STATUSES.includes(v.status as SocialContentStatus)
        ? v.status
        : 'Idea') as SocialContentStatus,
      scheduledDate: String(v.scheduledDate || ''),
      description: String(v.description || ''),
      notes: String(v.notes || ''),
      performanceNotes: String(v.performanceNotes || ''),
      createdAt: String(v.createdAt || ''),
      updatedAt: String(v.updatedAt || ''),
    }
  }).sort((a, b) => (b.scheduledDate || b.updatedAt).localeCompare(a.scheduledDate || a.updatedAt))
}

export function parseLearningPathsList(raw: unknown): LearningPathEntry[] {
  return parseRecordMap<LearningPathEntry>(raw, (id, v) => {
    if (typeof v.subject !== 'string') return null
    const rawModules = (v.modules && typeof v.modules === 'object' ? v.modules : {}) as Record<
      string,
      Record<string, unknown>
    >
    const modules: Record<string, LearningModule> = {}

    for (const [modId, modVal] of Object.entries(rawModules)) {
      if (!modVal || typeof modVal !== 'object') continue
      const rawTopics = (
        modVal.topics && typeof modVal.topics === 'object' ? modVal.topics : {}
      ) as Record<string, Record<string, unknown>>
      const topics: Record<string, LearningTopic> = {}

      for (const [topId, topVal] of Object.entries(rawTopics)) {
        if (!topVal || typeof topVal !== 'object') continue
        const rawTasks = (
          topVal.tasks && typeof topVal.tasks === 'object' ? topVal.tasks : {}
        ) as Record<string, Record<string, unknown>>
        const tasks: Record<string, LearningTask> = {}
        for (const [tId, tVal] of Object.entries(rawTasks)) {
          if (!tVal || typeof tVal !== 'object') continue
          tasks[tId] = {
            id: tId,
            title: String(tVal.title || ''),
            completed: Boolean(tVal.completed),
          }
        }
        topics[topId] = {
          id: topId,
          title: String(topVal.title || ''),
          order: Number(topVal.order) || 0,
          completed: Boolean(topVal.completed),
          privateNotes: String(topVal.privateNotes || ''),
          tasks,
          resources: Array.isArray(topVal.resources)
            ? topVal.resources.map((r: unknown, idx: number) => {
                const rr = (r && typeof r === 'object' ? r : {}) as Partial<LearningResource>
                return {
                  id: String(rr.id || `res-${idx}`),
                  title: String(rr.title || rr.url || 'Resource'),
                  url: String(rr.url || ''),
                  type: rr.type === 'video' || rr.type === 'docs' ? rr.type : 'article',
                }
              })
            : [],
        }
      }

      modules[modId] = {
        id: modId,
        title: String(modVal.title || ''),
        order: Number(modVal.order) || 0,
        topics,
      }
    }

    return {
      id,
      subject: v.subject,
      description: String(v.description || ''),
      objectives: Array.isArray(v.objectives)
        ? v.objectives.map(String).filter(Boolean)
        : normalizeTechnologies(v.objectives),
      syllabusSummary: String(v.syllabusSummary || ''),
      prerequisites: Array.isArray(v.prerequisites)
        ? v.prerequisites.map(String).filter(Boolean)
        : normalizeTechnologies(v.prerequisites),
      difficulty: (DIFFICULTY_LEVELS.includes(v.difficulty as DifficultyLevel)
        ? v.difficulty
        : 'Medium') as DifficultyLevel,
      targetDate: String(v.targetDate || ''),
      isPublic: Boolean(v.isPublic),
      started: Boolean(v.started),
      modules,
      createdAt: String(v.createdAt || ''),
      updatedAt: String(v.updatedAt || ''),
    }
  }).sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt))
}

export function parsePublicSocialProfilesList(raw: unknown): PublicSocialProfile[] {
  return parseRecordMap<PublicSocialProfile>(raw, (id, v) => {
    if (typeof v.accountName !== 'string') return null
    const platform = SOCIAL_PLATFORMS.some((p) => p.id === v.platform)
      ? (v.platform as SocialPlatform)
      : 'instagram'
    return {
      id,
      platform,
      accountName: v.accountName,
      profileUrl: String(v.profileUrl || ''),
      profileImage: typeof v.profileImage === 'string' && v.profileImage ? v.profileImage : undefined,
      description: String(v.description || ''),
      ...(typeof v.followersCount === 'number' ? { followersCount: v.followersCount } : {}),
      ...(typeof v.engagementSummary === 'string' && v.engagementSummary
        ? { engagementSummary: v.engagementSummary }
        : {}),
    }
  })
}

export function parsePublicLearningPathsList(raw: unknown): PublicLearningPath[] {
  return parseRecordMap<PublicLearningPath>(raw, (id, v) => {
    if (typeof v.subject !== 'string') return null
    const rawMods = Array.isArray(v.modules) ? v.modules : []
    const modules: PublicLearningModule[] = rawMods.map((m: unknown, idx: number) => {
      const mm = (m && typeof m === 'object' ? m : {}) as Partial<PublicLearningModule>
      const rawTops = Array.isArray(mm.topics) ? mm.topics : []
      return {
        id: String(mm.id || `mod-${idx}`),
        title: String(mm.title || ''),
        order: Number(mm.order) || idx,
        topics: rawTops.map((t: unknown, tIdx: number) => {
          const tt = (t && typeof t === 'object' ? t : {}) as Partial<PublicLearningTopic>
          return {
            id: String(tt.id || `top-${tIdx}`),
            title: String(tt.title || ''),
            order: Number(tt.order) || tIdx,
            completed: Boolean(tt.completed),
            tasksTotal: Number(tt.tasksTotal) || 0,
            tasksCompleted: Number(tt.tasksCompleted) || 0,
            resources: Array.isArray(tt.resources) ? tt.resources : [],
          }
        }),
      }
    })
    return {
      id,
      subject: v.subject,
      description: String(v.description || ''),
      objectives: Array.isArray(v.objectives) ? v.objectives.map(String) : [],
      difficulty: (DIFFICULTY_LEVELS.includes(v.difficulty as DifficultyLevel)
        ? v.difficulty
        : 'Medium') as DifficultyLevel,
      targetDate: String(v.targetDate || ''),
      totalTopics: Number(v.totalTopics) || 0,
      completedTopics: Number(v.completedTopics) || 0,
      progressPct: Number(v.progressPct) || 0,
      modules,
    }
  })
}
