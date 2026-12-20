import { parseRecordMap, type DifficultyLevel, type SkillLevel } from '@/lib/growth-data'

export const MERN_CORE_MODULES = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Frontend Projects',
  'Interview Preparation',
  'Node.js',
  'Express.js',
  'MongoDB',
] as const

export type LearnerTrackKind = 'mern' | 'dsa' | 'custom'

export interface LearnerResource {
  id: string
  title: string
  url: string
  type: 'video' | 'docs' | 'article' | 'course'
}

export interface LearnerTask {
  id: string
  title: string
  taskType: 'Practice' | 'Assignment' | 'Reading' | 'Project'
  completed: boolean
  dueDate?: string
  updatedAt: string
}

export interface LearnerTopic {
  id: string
  submodule: string
  title: string
  order: number
  dayNumber?: number
  type?: string
  sectionId?: string
  sectionTitle?: string
  completed: boolean
  completedAt?: string
  notes: string
  tasks: Record<string, LearnerTask>
  resources: LearnerResource[]
}

export interface LearnerSection {
  id: string
  sectionId: string
  title: string
  order: number
  duration?: string
  dateRange?: string
  dayRange?: string
  topicIds: string[]
}

export interface LearnerPathAssignment {
  id: string
  title: string
  moduleId?: string
  sectionId?: string
  submodule?: string
  dayNumber?: number
  type?: string
  dueDate?: string
  description?: string
  order: number
  completed: boolean
  completedAt?: string
}

export interface LearnerReinforcementItem {
  id: string
  title: string
  dayNumber?: number
  dateRange?: string
  type?: string
  submodule?: string
  description?: string
  order: number
  completed: boolean
  completedAt?: string
}

export interface LearnerReinforcementBuffer {
  title: string
  duration?: string
  dateRange?: string
  dayRange?: string
  description?: string
  tasks: Record<string, LearnerReinforcementItem>
}

export interface LearnerModule {
  id: string
  moduleId?: string
  title: string
  description: string
  duration?: string
  dateRange?: string
  dayRange?: string
  order: number
  sections?: Record<string, LearnerSection>
  topics: Record<string, LearnerTopic>
  assignments?: Record<string, LearnerPathAssignment>
}

export interface LearnerPath {
  id: string
  title: string
  technology: string
  track?: string
  trackKind?: LearnerTrackKind
  description: string
  difficulty: DifficultyLevel
  targetDate: string
  duration?: string
  dateRange?: string
  importChecksum?: string
  importedChecksums?: string[]
  status: 'Not Started' | 'In Progress' | 'Completed'
  modules: Record<string, LearnerModule>
  assignments?: Record<string, LearnerPathAssignment>
  reinforcementBuffer?: LearnerReinforcementBuffer
  createdAt: string
  updatedAt: string
}

export interface LearnerTechnology {
  id: string
  name: string
  category: string
  level: SkillLevel
  goal: string
  status: 'Queued' | 'Learning' | 'Practicing' | 'Completed'
  notes: string
  updatedAt: string
}

export interface LearnerMilestone {
  id: string
  title: string
  category: string
  targetDate: string
  completed: boolean
  notes: string
  updatedAt: string
}

export type DailyTargetTrack =
  | 'MERN'
  | 'DSA'
  | 'Project'
  | 'Assignment'
  | 'Revision'
  | 'General'

export interface LearnerDailyTarget {
  id: string
  title: string
  date: string
  track: DailyTargetTrack
  priority: 'Low' | 'Medium' | 'High'
  estimatedMinutes?: number
  completed: boolean
  completedAt?: string
  notes: string
  linkedPathId?: string
  linkedTopicId?: string
  createdAt: string
  updatedAt: string
}

export type AssignmentTrack =
  | 'MERN'
  | 'DSA'
  | 'Frontend'
  | 'Backend'
  | 'CS Fundamentals'
  | 'General'

export interface LearnerAssignment {
  id: string
  title: string
  track: AssignmentTrack
  kind: 'Assignment' | 'Coding Practice' | 'Quiz' | 'Revision'
  difficulty: DifficultyLevel
  status: 'Pending' | 'In Progress' | 'Completed'
  dueDate?: string
  platform?: string
  problemUrl?: string
  notes: string
  linkedPathId?: string
  linkedModuleId?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface LearnerProjectMilestone {
  id: string
  title: string
  completed: boolean
}

export interface LearnerProject {
  id: string
  title: string
  track: 'MERN' | 'Frontend' | 'Backend' | 'Full-Stack' | 'DSA' | 'Personal'
  status: 'Planned' | 'In Progress' | 'Testing' | 'Completed'
  description: string
  technologies: string[]
  githubUrl?: string
  liveUrl?: string
  targetDate?: string
  milestones: LearnerProjectMilestone[]
  notes: string
  createdAt: string
  updatedAt: string
}

export interface LearnerNote {
  id: string
  title: string
  track: string
  topicLabel: string
  content: string
  pinned: boolean
  createdAt: string
  updatedAt: string
}

export interface LearnerStandaloneResource {
  id: string
  title: string
  url: string
  type: LearnerResource['type']
  track: string
  notes: string
  createdAt: string
  updatedAt: string
}

export type LearnerHistoryKind =
  | 'topic'
  | 'task'
  | 'daily_target'
  | 'assignment'
  | 'project'
  | 'milestone'
  | 'session'

export interface LearnerHistoryEntry {
  id: string
  kind: LearnerHistoryKind
  action: string
  title: string
  detail?: string
  track?: string
  durationMinutes?: number
  timestamp: string
  dateKey: string
}

export interface LearnerProfileSettings {
  displayName: string
  targetRole: string
  dailyTargetGoal: number
  dailyStudyMinutesGoal: number
  focusTrack: 'MERN' | 'DSA' | 'Both'
  studyMotto: string
  updatedAt: string
}

export const DEFAULT_LEARNER_PROFILE: LearnerProfileSettings = {
  displayName: '',
  targetRole: 'Full-Stack MERN & DSA Engineer',
  dailyTargetGoal: 3,
  dailyStudyMinutesGoal: 120,
  focusTrack: 'Both',
  studyMotto: 'Consistent daily execution across systems and problem solving.',
  updatedAt: '',
}

export function getTodayDateKey(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear()
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0')
  const day = String(referenceDate.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getRecentDateKeys(days = 7): string[] {
  const keys: string[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    keys.push(getTodayDateKey(d))
  }
  return keys
}

export function inferTrackKind(path: Pick<LearnerPath, 'trackKind' | 'title' | 'technology'>): LearnerTrackKind {
  if (path.trackKind === 'mern' || path.trackKind === 'dsa' || path.trackKind === 'custom') {
    return path.trackKind
  }
  const haystack = `${path.title} ${path.technology}`.toLowerCase()
  if (haystack.includes('mern') || haystack.includes('full-stack') || haystack.includes('fullstack')) {
    return 'mern'
  }
  if (haystack.includes('dsa') || haystack.includes('c++') || haystack.includes('data structures')) {
    return 'dsa'
  }
  return 'custom'
}

export function computeLearnerModuleStats(mod: LearnerModule) {
  const topics = Object.values(mod.topics || {}).sort((a, b) => a.order - b.order)
  let completedTopics = 0
  let totalTasks = 0
  let completedTasks = 0

  for (const topic of topics) {
    if (topic.completed) completedTopics += 1
    const tasks = Object.values(topic.tasks || {})
    totalTasks += tasks.length
    completedTasks += tasks.filter((t) => t.completed).length
  }

  const totalUnits = totalTasks > 0 ? totalTasks : topics.length
  const completedUnits = totalTasks > 0 ? completedTasks : completedTopics
  const progressPct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0

  return {
    totalTopics: topics.length,
    completedTopics,
    pendingTopics: topics.length - completedTopics,
    totalTasks,
    completedTasks,
    pendingTasks: totalTasks - completedTasks,
    progressPct,
  }
}

export function computeLearnerPathStats(path: LearnerPath) {
  const modules = Object.values(path.modules || {}).sort((a, b) => a.order - b.order)
  let totalTopics = 0
  let completedTopics = 0
  let totalTasks = 0
  let completedTasks = 0
  let nextIncompleteLabel: string | null = null

  for (const mod of modules) {
    const modStats = computeLearnerModuleStats(mod)
    totalTopics += modStats.totalTopics
    completedTopics += modStats.completedTopics
    totalTasks += modStats.totalTasks
    completedTasks += modStats.completedTasks

    if (!nextIncompleteLabel) {
      const topics = Object.values(mod.topics || {}).sort((a, b) => a.order - b.order)
      for (const topic of topics) {
        if (!topic.completed) {
          nextIncompleteLabel = `${mod.title} → ${topic.title}`
          break
        }
        const pendingTask = Object.values(topic.tasks || {}).find((t) => !t.completed)
        if (pendingTask) {
          nextIncompleteLabel = `${mod.title} → ${topic.title} (${pendingTask.title})`
          break
        }
      }
    }
  }

  const totalUnits = totalTasks > 0 ? totalTasks : totalTopics
  const completedUnits = totalTasks > 0 ? completedTasks : completedTopics
  const progressPct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0

  return {
    totalModules: modules.length,
    totalTopics,
    completedTopics,
    pendingTopics: totalTopics - completedTopics,
    totalTasks,
    completedTasks,
    pendingTasks: totalTasks - completedTasks,
    progressPct,
    nextIncompleteLabel,
  }
}

export function findResumeTarget(
  paths: LearnerPath[],
  preferredPathId?: string
): { path: LearnerPath; mod: LearnerModule; topic: LearnerTopic } | null {
  const orderedPaths = preferredPathId
    ? [...paths.filter((p) => p.id === preferredPathId), ...paths.filter((p) => p.id !== preferredPathId)]
    : paths

  for (const path of orderedPaths) {
    const modules = Object.values(path.modules || {}).sort((a, b) => a.order - b.order)
    for (const mod of modules) {
      const topics = Object.values(mod.topics || {}).sort((a, b) => a.order - b.order)
      for (const topic of topics) {
        if (!topic.completed) {
          return { path, mod, topic }
        }
        const hasPendingTask = Object.values(topic.tasks || {}).some((t) => !t.completed)
        if (hasPendingTask) {
          return { path, mod, topic }
        }
      }
    }
  }
  return null
}

export function computeOverallLearnerStats(
  paths: LearnerPath[],
  technologies: LearnerTechnology[]
) {
  let totalModules = 0
  let totalTopics = 0
  let completedTopics = 0
  let totalTasks = 0
  let completedTasks = 0

  for (const p of paths) {
    const s = computeLearnerPathStats(p)
    totalModules += s.totalModules
    totalTopics += s.totalTopics
    completedTopics += s.completedTopics
    totalTasks += s.totalTasks
    completedTasks += s.completedTasks
  }

  const totalUnits = totalTasks > 0 ? totalTasks : totalTopics
  const completedUnits = totalTasks > 0 ? completedTasks : completedTopics
  const overallProgressPct =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0

  return {
    totalPaths: paths.length,
    completedPaths: paths.filter((p) => p.status === 'Completed').length,
    totalModules,
    totalTopics,
    completedTopics,
    pendingTopics: totalTopics - completedTopics,
    totalTasks,
    completedTasks,
    pendingTasks: totalTasks - completedTasks,
    overallProgressPct,
    totalTechnologies: technologies.length,
  }
}

export function computeDailyTargetStats(targets: LearnerDailyTarget[], todayKey = getTodayDateKey()) {
  const todayTargets = targets.filter((t) => t.date === todayKey)
  const todayCompleted = todayTargets.filter((t) => t.completed).length
  const todayPct =
    todayTargets.length > 0 ? Math.round((todayCompleted / todayTargets.length) * 100) : 0
  const pendingTargets = targets.filter((t) => !t.completed)
  const overdueTargets = pendingTargets.filter((t) => t.date && t.date < todayKey)
  const completedTargets = targets.filter((t) => t.completed)

  // Consecutive days up to today (or yesterday if today has no completed targets yet) with >= 1 completed target
  const completedDates = new Set(completedTargets.map((t) => t.date).filter(Boolean))
  let streak = 0
  const cursor = new Date()
  if (!completedDates.has(getTodayDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
  }
  while (completedDates.has(getTodayDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  const last7Days = getRecentDateKeys(7).map((dateKey) => {
    const dayItems = targets.filter((t) => t.date === dateKey)
    const done = dayItems.filter((t) => t.completed).length
    return {
      dateKey,
      label: dateKey.slice(5),
      total: dayItems.length,
      completed: done,
      pct: dayItems.length > 0 ? Math.round((done / dayItems.length) * 100) : 0,
    }
  })

  return {
    todayTargets,
    todayTotal: todayTargets.length,
    todayCompleted,
    todayPending: todayTargets.length - todayCompleted,
    todayPct,
    pendingTargets,
    overdueTargets,
    completedTargets,
    streak,
    last7Days,
  }
}

export function computeProjectProgress(project: LearnerProject): number {
  if (project.milestones.length > 0) {
    const done = project.milestones.filter((m) => m.completed).length
    return Math.round((done / project.milestones.length) * 100)
  }
  if (project.status === 'Completed') return 100
  if (project.status === 'Testing') return 80
  if (project.status === 'In Progress') return 45
  return 0
}

function parseAssignmentsMap(raw: unknown): Record<string, LearnerPathAssignment> | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const out: Record<string, LearnerPathAssignment> = {}
  for (const [aId, aVal] of Object.entries(raw as Record<string, unknown>)) {
    if (!aVal || typeof aVal !== 'object') continue
    const v = aVal as Record<string, unknown>
    if (typeof v.title !== 'string' || !v.title.trim()) continue
    const item: LearnerPathAssignment = {
      id: aId,
      title: v.title,
      order: Number(v.order || 0),
      completed: Boolean(v.completed),
    }
    if (typeof v.moduleId === 'string' && v.moduleId) item.moduleId = v.moduleId
    if (typeof v.sectionId === 'string' && v.sectionId) item.sectionId = v.sectionId
    if (typeof v.submodule === 'string' && v.submodule) item.submodule = v.submodule
    if (typeof v.dayNumber === 'number') item.dayNumber = v.dayNumber
    if (typeof v.type === 'string' && v.type) item.type = v.type
    if (typeof v.dueDate === 'string' && v.dueDate) item.dueDate = v.dueDate
    if (typeof v.description === 'string' && v.description) item.description = v.description
    if (typeof v.completedAt === 'string' && v.completedAt) item.completedAt = v.completedAt
    out[aId] = item
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function parseReinforcementBuffer(raw: unknown): LearnerReinforcementBuffer | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const v = raw as Record<string, unknown>
  const tasksRaw =
    v.tasks && typeof v.tasks === 'object' ? (v.tasks as Record<string, unknown>) : {}
  const tasks: Record<string, LearnerReinforcementItem> = {}
  for (const [tId, tVal] of Object.entries(tasksRaw)) {
    if (!tVal || typeof tVal !== 'object') continue
    const tv = tVal as Record<string, unknown>
    if (typeof tv.title !== 'string' || !tv.title.trim()) continue
    const item: LearnerReinforcementItem = {
      id: tId,
      title: tv.title,
      order: Number(tv.order || 0),
      completed: Boolean(tv.completed),
    }
    if (typeof tv.dayNumber === 'number') item.dayNumber = tv.dayNumber
    if (typeof tv.dateRange === 'string' && tv.dateRange) item.dateRange = tv.dateRange
    if (typeof tv.type === 'string' && tv.type) item.type = tv.type
    if (typeof tv.submodule === 'string' && tv.submodule) item.submodule = tv.submodule
    if (typeof tv.description === 'string' && tv.description) item.description = tv.description
    if (typeof tv.completedAt === 'string' && tv.completedAt) item.completedAt = tv.completedAt
    tasks[tId] = item
  }
  const buf: LearnerReinforcementBuffer = {
    title: typeof v.title === 'string' && v.title.trim() ? v.title : 'Reinforcement Buffer',
    tasks,
  }
  if (typeof v.duration === 'string' && v.duration) buf.duration = v.duration
  if (typeof v.dateRange === 'string' && v.dateRange) buf.dateRange = v.dateRange
  if (typeof v.dayRange === 'string' && v.dayRange) buf.dayRange = v.dayRange
  if (typeof v.description === 'string' && v.description) buf.description = v.description
  return buf
}

export function parseLearnerPaths(raw: unknown): LearnerPath[] {
  return parseRecordMap<LearnerPath>(raw, (id, val) => {
    const modulesRaw =
      val.modules && typeof val.modules === 'object'
        ? (val.modules as Record<string, Record<string, unknown>>)
        : {}

    const modules: Record<string, LearnerModule> = {}
    for (const [mId, mVal] of Object.entries(modulesRaw)) {
      if (!mVal || typeof mVal !== 'object') continue
      const topicsRaw =
        mVal.topics && typeof mVal.topics === 'object'
          ? (mVal.topics as Record<string, Record<string, unknown>>)
          : {}
      const topics: Record<string, LearnerTopic> = {}
      for (const [tId, tVal] of Object.entries(topicsRaw)) {
        if (!tVal || typeof tVal !== 'object') continue
        const tasksRaw =
          tVal.tasks && typeof tVal.tasks === 'object'
            ? (tVal.tasks as Record<string, Record<string, unknown>>)
            : {}
        const tasks: Record<string, LearnerTask> = {}
        for (const [tkId, tkVal] of Object.entries(tasksRaw)) {
          if (!tkVal || typeof tkVal !== 'object') continue
          tasks[tkId] = {
            id: tkId,
            title: String(tkVal.title || ''),
            taskType:
              tkVal.taskType === 'Assignment' ||
              tkVal.taskType === 'Reading' ||
              tkVal.taskType === 'Project'
                ? tkVal.taskType
                : 'Practice',
            completed: Boolean(tkVal.completed),
            dueDate: typeof tkVal.dueDate === 'string' ? tkVal.dueDate : undefined,
            updatedAt: String(tkVal.updatedAt || ''),
          }
        }
        const topicItem: LearnerTopic = {
          id: tId,
          submodule: String(tVal.submodule || ''),
          title: String(tVal.title || ''),
          order: Number(tVal.order || 0),
          completed: Boolean(tVal.completed),
          notes: String(tVal.notes || ''),
          tasks,
          resources: Array.isArray(tVal.resources)
            ? tVal.resources
                .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
                .map((r, idx) => ({
                  id: String(r.id || `res_${idx}`),
                  title: String(r.title || ''),
                  url: String(r.url || ''),
                  type:
                    r.type === 'video' ||
                    r.type === 'article' ||
                    r.type === 'course'
                      ? r.type
                      : 'docs',
                }))
            : [],
        }
        if (typeof tVal.dayNumber === 'number') topicItem.dayNumber = tVal.dayNumber
        if (typeof tVal.type === 'string' && tVal.type) topicItem.type = tVal.type
        if (typeof tVal.sectionId === 'string' && tVal.sectionId) topicItem.sectionId = tVal.sectionId
        if (typeof tVal.sectionTitle === 'string' && tVal.sectionTitle) topicItem.sectionTitle = tVal.sectionTitle
        if (typeof tVal.completedAt === 'string' && tVal.completedAt) topicItem.completedAt = tVal.completedAt
        topics[tId] = topicItem
      }

      const sectionsRaw =
        mVal.sections && typeof mVal.sections === 'object'
          ? (mVal.sections as Record<string, Record<string, unknown>>)
          : null
      const sections: Record<string, LearnerSection> = {}
      if (sectionsRaw) {
        for (const [sKey, sVal] of Object.entries(sectionsRaw)) {
          if (!sVal || typeof sVal !== 'object') continue
          const secItem: LearnerSection = {
            id: sKey,
            sectionId: typeof sVal.sectionId === 'string' && sVal.sectionId ? sVal.sectionId : sKey,
            title: String(sVal.title || ''),
            order: Number(sVal.order || 0),
            topicIds: Array.isArray(sVal.topicIds) ? sVal.topicIds.map(String) : [],
          }
          if (typeof sVal.duration === 'string' && sVal.duration) secItem.duration = sVal.duration
          if (typeof sVal.dateRange === 'string' && sVal.dateRange) secItem.dateRange = sVal.dateRange
          if (typeof sVal.dayRange === 'string' && sVal.dayRange) secItem.dayRange = sVal.dayRange
          sections[sKey] = secItem
        }
      }

      const modAssignments = parseAssignmentsMap(mVal.assignments)
      const modItem: LearnerModule = {
        id: mId,
        title: String(mVal.title || ''),
        description: String(mVal.description || ''),
        order: Number(mVal.order || 0),
        topics,
      }
      if (typeof mVal.moduleId === 'string' && mVal.moduleId) modItem.moduleId = mVal.moduleId
      if (typeof mVal.duration === 'string' && mVal.duration) modItem.duration = mVal.duration
      if (typeof mVal.dateRange === 'string' && mVal.dateRange) modItem.dateRange = mVal.dateRange
      if (typeof mVal.dayRange === 'string' && mVal.dayRange) modItem.dayRange = mVal.dayRange
      if (Object.keys(sections).length > 0) modItem.sections = sections
      if (modAssignments) modItem.assignments = modAssignments
      modules[mId] = modItem
    }

    const difficulty =
      val.difficulty === 'Easy' || val.difficulty === 'Hard' ? val.difficulty : 'Medium'
    const status =
      val.status === 'In Progress' || val.status === 'Completed'
        ? val.status
        : 'Not Started'
    const trackKind =
      val.trackKind === 'mern' || val.trackKind === 'dsa' || val.trackKind === 'custom'
        ? val.trackKind
        : undefined
    const topAssignments = parseAssignmentsMap(val.assignments)
    const reinforcementBuffer = parseReinforcementBuffer(val.reinforcementBuffer)

    const pathObj: LearnerPath = {
      id,
      title: String(val.title || ''),
      technology: String(val.technology || ''),
      trackKind,
      description: String(val.description || ''),
      difficulty,
      targetDate: String(val.targetDate || ''),
      status,
      modules,
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
    if (typeof val.track === 'string' && val.track) pathObj.track = val.track
    if (typeof val.duration === 'string' && val.duration) pathObj.duration = val.duration
    if (typeof val.dateRange === 'string' && val.dateRange) pathObj.dateRange = val.dateRange
    if (typeof val.importChecksum === 'string' && val.importChecksum) pathObj.importChecksum = val.importChecksum
    if (Array.isArray(val.importedChecksums)) {
      const list = val.importedChecksums.filter((c): c is string => typeof c === 'string' && Boolean(c))
      if (list.length > 0) pathObj.importedChecksums = list
    } else if (val.importedChecksums && typeof val.importedChecksums === 'object') {
      const list = Object.values(val.importedChecksums as Record<string, unknown>).filter(
        (c): c is string => typeof c === 'string' && Boolean(c)
      )
      if (list.length > 0) pathObj.importedChecksums = list
    }
    if (topAssignments) pathObj.assignments = topAssignments
    if (reinforcementBuffer) pathObj.reinforcementBuffer = reinforcementBuffer
    return pathObj
  }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerTechnologies(raw: unknown): LearnerTechnology[] {
  return parseRecordMap<LearnerTechnology>(raw, (id, val) => {
    const level =
      val.level === 'Basic' ||
      val.level === 'Intermediate' ||
      val.level === 'Advanced' ||
      val.level === 'Proficient'
        ? val.level
        : 'Beginner'
    const status =
      val.status === 'Learning' ||
      val.status === 'Practicing' ||
      val.status === 'Completed'
        ? val.status
        : 'Queued'

    return {
      id,
      name: String(val.name || ''),
      category: String(val.category || 'General'),
      level,
      goal: String(val.goal || ''),
      status,
      notes: String(val.notes || ''),
      updatedAt: String(val.updatedAt || ''),
    }
  }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerMilestones(raw: unknown): LearnerMilestone[] {
  return parseRecordMap<LearnerMilestone>(raw, (id, val) => ({
    id,
    title: String(val.title || ''),
    category: String(val.category || 'General'),
    targetDate: String(val.targetDate || ''),
    completed: Boolean(val.completed),
    notes: String(val.notes || ''),
    updatedAt: String(val.updatedAt || ''),
  })).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerDailyTargets(raw: unknown): LearnerDailyTarget[] {
  const validTracks: DailyTargetTrack[] = [
    'MERN',
    'DSA',
    'Project',
    'Assignment',
    'Revision',
    'General',
  ]
  return parseRecordMap<LearnerDailyTarget>(raw, (id, val) => {
    if (typeof val.title !== 'string' || !val.title.trim()) return null
    const track = validTracks.includes(val.track as DailyTargetTrack)
      ? (val.track as DailyTargetTrack)
      : 'General'
    const priority =
      val.priority === 'High' || val.priority === 'Low' ? val.priority : 'Medium'
    return {
      id,
      title: val.title,
      date: String(val.date || getTodayDateKey()),
      track,
      priority,
      estimatedMinutes:
        typeof val.estimatedMinutes === 'number' && val.estimatedMinutes > 0
          ? val.estimatedMinutes
          : undefined,
      completed: Boolean(val.completed),
      completedAt: typeof val.completedAt === 'string' ? val.completedAt : undefined,
      notes: String(val.notes || ''),
      linkedPathId: typeof val.linkedPathId === 'string' ? val.linkedPathId : undefined,
      linkedTopicId: typeof val.linkedTopicId === 'string' ? val.linkedTopicId : undefined,
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
  }).sort((a, b) => b.date.localeCompare(a.date) || (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerAssignments(raw: unknown): LearnerAssignment[] {
  const validTracks: AssignmentTrack[] = [
    'MERN',
    'DSA',
    'Frontend',
    'Backend',
    'CS Fundamentals',
    'General',
  ]
  return parseRecordMap<LearnerAssignment>(raw, (id, val) => {
    if (typeof val.title !== 'string' || !val.title.trim()) return null
    const track = validTracks.includes(val.track as AssignmentTrack)
      ? (val.track as AssignmentTrack)
      : 'General'
    const kind =
      val.kind === 'Coding Practice' || val.kind === 'Quiz' || val.kind === 'Revision'
        ? val.kind
        : 'Assignment'
    const difficulty: DifficultyLevel =
      val.difficulty === 'Easy' || val.difficulty === 'Hard' ? val.difficulty : 'Medium'
    const status =
      val.status === 'In Progress' || val.status === 'Completed' ? val.status : 'Pending'
    return {
      id,
      title: val.title,
      track,
      kind,
      difficulty,
      status,
      dueDate: typeof val.dueDate === 'string' && val.dueDate ? val.dueDate : undefined,
      platform: typeof val.platform === 'string' && val.platform ? val.platform : undefined,
      problemUrl: typeof val.problemUrl === 'string' && val.problemUrl ? val.problemUrl : undefined,
      notes: String(val.notes || ''),
      linkedPathId: typeof val.linkedPathId === 'string' ? val.linkedPathId : undefined,
      linkedModuleId: typeof val.linkedModuleId === 'string' ? val.linkedModuleId : undefined,
      completedAt: typeof val.completedAt === 'string' ? val.completedAt : undefined,
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
  }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerProjects(raw: unknown): LearnerProject[] {
  return parseRecordMap<LearnerProject>(raw, (id, val) => {
    if (typeof val.title !== 'string' || !val.title.trim()) return null
    const track =
      val.track === 'Frontend' ||
      val.track === 'Backend' ||
      val.track === 'Full-Stack' ||
      val.track === 'DSA' ||
      val.track === 'Personal'
        ? val.track
        : 'MERN'
    const status =
      val.status === 'In Progress' || val.status === 'Testing' || val.status === 'Completed'
        ? val.status
        : 'Planned'
    const milestonesRaw = Array.isArray(val.milestones) ? val.milestones : []
    const milestones: LearnerProjectMilestone[] = milestonesRaw
      .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
      .map((m, idx) => ({
        id: String(m.id || `pm_${idx}`),
        title: String(m.title || ''),
        completed: Boolean(m.completed),
      }))
      .filter((m) => m.title.length > 0)

    return {
      id,
      title: val.title,
      track,
      status,
      description: String(val.description || ''),
      technologies: Array.isArray(val.technologies)
        ? val.technologies.map(String).filter(Boolean)
        : [],
      githubUrl: typeof val.githubUrl === 'string' && val.githubUrl ? val.githubUrl : undefined,
      liveUrl: typeof val.liveUrl === 'string' && val.liveUrl ? val.liveUrl : undefined,
      targetDate: typeof val.targetDate === 'string' && val.targetDate ? val.targetDate : undefined,
      milestones,
      notes: String(val.notes || ''),
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
  }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerNotes(raw: unknown): LearnerNote[] {
  return parseRecordMap<LearnerNote>(raw, (id, val) => {
    if (typeof val.title !== 'string' || !val.title.trim()) return null
    return {
      id,
      title: val.title,
      track: String(val.track || 'General'),
      topicLabel: String(val.topicLabel || ''),
      content: String(val.content || ''),
      pinned: Boolean(val.pinned),
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
  }).sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerStandaloneResources(raw: unknown): LearnerStandaloneResource[] {
  return parseRecordMap<LearnerStandaloneResource>(raw, (id, val) => {
    if (typeof val.title !== 'string' || typeof val.url !== 'string') return null
    return {
      id,
      title: val.title,
      url: val.url,
      type:
        val.type === 'video' || val.type === 'article' || val.type === 'course'
          ? val.type
          : 'docs',
      track: String(val.track || 'General'),
      notes: String(val.notes || ''),
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
  }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerHistory(raw: unknown): LearnerHistoryEntry[] {
  const validKinds: LearnerHistoryKind[] = [
    'topic',
    'task',
    'daily_target',
    'assignment',
    'project',
    'milestone',
    'session',
  ]
  return parseRecordMap<LearnerHistoryEntry>(raw, (id, val) => {
    if (typeof val.title !== 'string') return null
    const kind = validKinds.includes(val.kind as LearnerHistoryKind)
      ? (val.kind as LearnerHistoryKind)
      : 'session'
    const timestamp = String(val.timestamp || '')
    return {
      id,
      kind,
      action: String(val.action || 'Updated'),
      title: val.title,
      detail: typeof val.detail === 'string' && val.detail ? val.detail : undefined,
      track: typeof val.track === 'string' && val.track ? val.track : undefined,
      durationMinutes:
        typeof val.durationMinutes === 'number' && val.durationMinutes > 0
          ? val.durationMinutes
          : undefined,
      timestamp,
      dateKey: String(val.dateKey || (timestamp ? timestamp.slice(0, 10) : getTodayDateKey())),
    }
  }).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
}

export function parseLearnerProfileSettings(raw: unknown): LearnerProfileSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_LEARNER_PROFILE
  const val = raw as Record<string, unknown>
  const focusTrack =
    val.focusTrack === 'MERN' || val.focusTrack === 'DSA' ? val.focusTrack : 'Both'
  return {
    displayName: String(val.displayName || ''),
    targetRole: String(val.targetRole || DEFAULT_LEARNER_PROFILE.targetRole),
    dailyTargetGoal:
      typeof val.dailyTargetGoal === 'number' && val.dailyTargetGoal > 0
        ? val.dailyTargetGoal
        : DEFAULT_LEARNER_PROFILE.dailyTargetGoal,
    dailyStudyMinutesGoal:
      typeof val.dailyStudyMinutesGoal === 'number' && val.dailyStudyMinutesGoal > 0
        ? val.dailyStudyMinutesGoal
        : DEFAULT_LEARNER_PROFILE.dailyStudyMinutesGoal,
    focusTrack,
    studyMotto: String(val.studyMotto || DEFAULT_LEARNER_PROFILE.studyMotto),
    updatedAt: String(val.updatedAt || ''),
  }
}

export interface ImportedSyllabusTopic {
  id?: string
  title: string
  submodule?: string
  dayNumber?: number
  type?: string
  notes?: string
}

export interface ImportedSyllabusSection {
  sectionId: string
  title: string
  duration?: string
  dateRange?: string
  dayRange?: string
  topics: ImportedSyllabusTopic[]
}

export interface ImportedSyllabusAssignment {
  id?: string
  title: string
  moduleId?: string
  sectionId?: string
  submodule?: string
  dayNumber?: number
  type?: string
  dueDate?: string
  description?: string
}

export interface ImportedSyllabusModule {
  moduleId?: string
  title: string
  description?: string
  duration?: string
  dateRange?: string
  dayRange?: string
  sections?: ImportedSyllabusSection[]
  topics?: ImportedSyllabusTopic[]
  assignments?: ImportedSyllabusAssignment[]
}

export interface ImportedReinforcementBuffer {
  title: string
  duration?: string
  dateRange?: string
  dayRange?: string
  description?: string
  tasks: {
    id?: string
    title: string
    dayNumber?: number
    dateRange?: string
    type?: string
    submodule?: string
    description?: string
  }[]
}

export type SyllabusImportMode = 'create' | 'append'

export interface ExistingTrackSnapshot {
  pathId: string
  pathTitle: string
  existingModuleCount: number
  existingTopicCount: number
  completedTopics: number
  completedAssignments: number
  totalAssignments: number
  completedReinforcementTasks: number
  totalReinforcementTasks: number
  progressPct: number
}

export interface ValidatedSyllabusPreview {
  mode: SyllabusImportMode
  targetPathId: string
  existingSnapshot?: ExistingTrackSnapshot
  track: string
  title: string
  technology: string
  description: string
  difficulty: DifficultyLevel
  duration?: string
  dateRange?: string
  checksum: string
  isExactChecksumAlreadyImported: boolean
  moduleCount: number
  sectionCount: number
  topicCount: number
  assignmentCount: number
  reinforcementTaskCount: number
  newModuleCount: number
  newSectionCount: number
  newTopicCount: number
  newAssignmentCount: number
  newReinforcementTaskCount: number
  modules: ImportedSyllabusModule[]
  skippedDuplicateModules: ImportedSyllabusModule[]
  duplicateModuleIds: string[]
  duplicateTopicIds: string[]
  duplicateAssignmentIds: string[]
  topLevelAssignments: ImportedSyllabusAssignment[]
  reinforcementBuffer?: ImportedReinforcementBuffer
  hasNewItemsToAppend: boolean
}

const INVALID_RTDB_KEY_RE = /[.$#[\]/]/

function assertSafeRtdbKey(raw: unknown, label: string): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error(`${label} must be a non-empty string.`)
  }
  const key = raw.trim()
  if (INVALID_RTDB_KEY_RE.test(key)) {
    throw new Error(
      `${label} "${key}" contains invalid Firebase RTDB key characters (., $, #, [, ], /).`
    )
  }
  return key
}

function optionalNonEmptyString(val: unknown, label: string): string | undefined {
  if (val === undefined || val === null) return undefined
  if (typeof val !== 'string') {
    throw new Error(`${label} must be a string.`)
  }
  const trimmed = val.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function validateTopicInput(
  raw: unknown,
  label: string,
  fallbackSubmodule: string
): ImportedSyllabusTopic {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${label} must be an object.`)
  }
  const t = raw as Record<string, unknown>
  if (typeof t.title !== 'string' || !t.title.trim()) {
    throw new Error(`${label} is missing a non-empty "title" string.`)
  }
  if (t.dayNumber !== undefined && (typeof t.dayNumber !== 'number' || !Number.isFinite(t.dayNumber))) {
    throw new Error(`${label} ("${t.title.trim()}") has invalid "dayNumber": must be a finite number.`)
  }
  const rawId = t.topicId ?? t.id
  const id = rawId !== undefined ? assertSafeRtdbKey(rawId, `${label}.id`) : undefined
  const submodule = optionalNonEmptyString(t.submodule, `${label}.submodule`) ?? fallbackSubmodule
  const type = optionalNonEmptyString(t.type, `${label}.type`)
  const notes = optionalNonEmptyString(t.notes ?? t.description, `${label}.notes`)

  const out: ImportedSyllabusTopic = {
    title: t.title.trim(),
    submodule,
  }
  if (id) out.id = id
  if (typeof t.dayNumber === 'number') out.dayNumber = t.dayNumber
  if (type) out.type = type
  if (notes) out.notes = notes
  return out
}

function validateAssignmentInput(
  raw: unknown,
  label: string,
  defaultModuleId?: string
): ImportedSyllabusAssignment {
  if (typeof raw === 'string') {
    if (!raw.trim()) throw new Error(`${label} cannot be an empty string.`)
    return {
      title: raw.trim(),
      ...(defaultModuleId ? { moduleId: defaultModuleId } : {}),
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${label} must be a string or an assignment object.`)
  }
  const a = raw as Record<string, unknown>
  if (typeof a.title !== 'string' || !a.title.trim()) {
    throw new Error(`${label} is missing a non-empty "title" string.`)
  }
  if (a.dayNumber !== undefined && (typeof a.dayNumber !== 'number' || !Number.isFinite(a.dayNumber))) {
    throw new Error(`${label} ("${a.title.trim()}") has invalid "dayNumber".`)
  }
  const rawId = a.assignmentId ?? a.id
  const id = rawId !== undefined ? assertSafeRtdbKey(rawId, `${label}.id`) : undefined
  const moduleId = optionalNonEmptyString(a.moduleId, `${label}.moduleId`) ?? defaultModuleId
  const sectionId = optionalNonEmptyString(a.sectionId, `${label}.sectionId`)
  const submodule = optionalNonEmptyString(a.submodule, `${label}.submodule`)
  const type = optionalNonEmptyString(a.type, `${label}.type`)
  const dueDate = optionalNonEmptyString(a.dueDate, `${label}.dueDate`)
  const description = optionalNonEmptyString(a.description ?? a.notes, `${label}.description`)

  const out: ImportedSyllabusAssignment = { title: a.title.trim() }
  if (id) out.id = id
  if (moduleId) out.moduleId = moduleId
  if (sectionId) out.sectionId = sectionId
  if (submodule) out.submodule = submodule
  if (typeof a.dayNumber === 'number') out.dayNumber = a.dayNumber
  if (type) out.type = type
  if (dueDate) out.dueDate = dueDate
  if (description) out.description = description
  return out
}

function validateReinforcementBufferInput(raw: unknown): ImportedReinforcementBuffer {
  if (Array.isArray(raw)) {
    if (raw.length === 0) {
      throw new Error('"reinforcementBuffer" array cannot be empty.')
    }
    return {
      title: 'Reinforcement Buffer',
      tasks: raw.map((item, idx) => validateReinforcementTaskItem(item, `reinforcementBuffer[${idx}]`)),
    }
  }
  if (!raw || typeof raw !== 'object') {
    throw new Error('"reinforcementBuffer" must be an object or array of tasks.')
  }
  const b = raw as Record<string, unknown>
  const listRaw = b.tasks ?? b.topics ?? b.items ?? b.days
  if (!Array.isArray(listRaw) || listRaw.length === 0) {
    throw new Error(
      '"reinforcementBuffer" must include a non-empty "tasks", "topics", "items", or "days" array.'
    )
  }
  const out: ImportedReinforcementBuffer = {
    title: optionalNonEmptyString(b.title, 'reinforcementBuffer.title') ?? 'Reinforcement Buffer',
    tasks: listRaw.map((item, idx) =>
      validateReinforcementTaskItem(item, `reinforcementBuffer.tasks[${idx}]`)
    ),
  }
  const duration = optionalNonEmptyString(b.duration, 'reinforcementBuffer.duration')
  const dateRange = optionalNonEmptyString(b.dateRange, 'reinforcementBuffer.dateRange')
  const dayRange = optionalNonEmptyString(b.dayRange, 'reinforcementBuffer.dayRange')
  const description = optionalNonEmptyString(b.description, 'reinforcementBuffer.description')
  if (duration) out.duration = duration
  if (dateRange) out.dateRange = dateRange
  if (dayRange) out.dayRange = dayRange
  if (description) out.description = description
  return out
}

function validateReinforcementTaskItem(raw: unknown, label: string) {
  if (typeof raw === 'string') {
    if (!raw.trim()) throw new Error(`${label} cannot be an empty string.`)
    return { title: raw.trim() }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${label} must be a string or an object.`)
  }
  const item = raw as Record<string, unknown>
  const rawTitle = item.title ?? item.topic ?? item.task ?? item.focus
  if (typeof rawTitle !== 'string' || !rawTitle.trim()) {
    throw new Error(`${label} is missing a non-empty "title" string.`)
  }
  if (item.dayNumber !== undefined && (typeof item.dayNumber !== 'number' || !Number.isFinite(item.dayNumber))) {
    throw new Error(`${label} ("${rawTitle.trim()}") has invalid "dayNumber".`)
  }
  const rawId = item.taskId ?? item.id
  const id = rawId !== undefined ? assertSafeRtdbKey(rawId, `${label}.id`) : undefined
  const dateRange = optionalNonEmptyString(item.dateRange ?? item.date, `${label}.dateRange`)
  const type = optionalNonEmptyString(item.type, `${label}.type`)
  const submodule = optionalNonEmptyString(item.submodule, `${label}.submodule`)
  const description = optionalNonEmptyString(item.description ?? item.notes, `${label}.description`)

  const out: ImportedReinforcementBuffer['tasks'][number] = {
    title: rawTitle.trim(),
  }
  if (id) out.id = id
  if (typeof item.dayNumber === 'number') out.dayNumber = item.dayNumber
  if (dateRange) out.dateRange = dateRange
  if (type) out.type = type
  if (submodule) out.submodule = submodule
  if (description) out.description = description
  return out
}

function computeDeterministicChecksum(input: string): string {
  let h1 = 0x811c9dc5
  let h2 = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i)
    h1 ^= c
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= c + (i % 31)
    h2 = Math.imul(h2, 0x01000193)
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`
}

export function parseAndValidateSyllabusJson(
  jsonText: string,
  options: {
    trackKind: 'mern' | 'dsa'
    defaultTitle: string
    defaultTech: string
    existingPaths?: LearnerPath[]
  }
): ValidatedSyllabusPreview {
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonText)
  } catch (err) {
    throw new Error(
      `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse JSON.'}`
    )
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Syllabus JSON must be an object containing "track" and "modules".')
  }

  if (Array.isArray(parsed) && options.trackKind === 'mern') {
    throw new Error(
      'MERN syllabus JSON must be an object with "track" and "modules" (plus optional "reinforcementBuffer"), not a bare array.'
    )
  }

  const obj = Array.isArray(parsed) ? { modules: parsed } : (parsed as Record<string, unknown>)

  let track = optionalNonEmptyString(obj.track, 'track')
  if (options.trackKind === 'mern' && !track) {
    throw new Error('Missing required "track" field (for example: "MERN").')
  }
  if (!track) {
    track = optionalNonEmptyString(obj.title, 'title') ?? options.defaultTech
  }

  const trackLower = track.toLowerCase()
  if (
    options.trackKind === 'mern' &&
    (trackLower.includes('dsa') || trackLower.includes('c++')) &&
    !trackLower.includes('mern')
  ) {
    throw new Error(
      `Track mismatch: JSON track "${track}" appears to be DSA. Import it inside DSA with C++ to keep tracks separate.`
    )
  }
  if (
    options.trackKind === 'dsa' &&
    (trackLower.includes('mern') || trackLower.includes('full-stack') || trackLower.includes('fullstack')) &&
    !trackLower.includes('dsa')
  ) {
    throw new Error(
      `Track mismatch: JSON track "${track}" appears to be MERN. Import it inside MERN / Full-Stack to keep tracks separate.`
    )
  }

  if (!Array.isArray(obj.modules) || obj.modules.length === 0) {
    throw new Error('"modules" must be a non-empty array.')
  }

  const seenModuleIds = new Set<string>()
  const validatedModules: ImportedSyllabusModule[] = []
  let sectionCount = 0
  let topicCount = 0
  let assignmentCount = 0

  obj.modules.forEach((rawMod, mIdx) => {
    const label = `modules[${mIdx}]`
    if (!rawMod || typeof rawMod !== 'object' || Array.isArray(rawMod)) {
      throw new Error(`${label} must be an object.`)
    }
    const m = rawMod as Record<string, unknown>

    if (typeof m.title !== 'string' || !m.title.trim()) {
      throw new Error(`${label} is missing a non-empty "title".`)
    }
    const modTitle = m.title.trim()

    if (/reinforcement\s*buffer/i.test(modTitle) || (typeof m.moduleId === 'string' && /reinforcement/i.test(m.moduleId))) {
      throw new Error(
        `${label} ("${modTitle}") must not place the reinforcement buffer inside "modules". Put it under top-level "reinforcementBuffer".`
      )
    }

    let moduleId: string
    if (m.moduleId !== undefined) {
      moduleId = assertSafeRtdbKey(m.moduleId, `${label}.moduleId`)
    } else if (options.trackKind === 'mern') {
      throw new Error(`${label} ("${modTitle}") is missing required "moduleId".`)
    } else {
      moduleId = `mod_${mIdx + 1}`
    }

    if (seenModuleIds.has(moduleId)) {
      throw new Error(`Duplicate moduleId "${moduleId}" found at ${label}.`)
    }
    seenModuleIds.add(moduleId)

    const description = optionalNonEmptyString(m.description, `${label}.description`) ?? ''
    const duration = optionalNonEmptyString(m.duration, `${label}.duration`)
    const dateRange = optionalNonEmptyString(m.dateRange, `${label}.dateRange`)
    const dayRange = optionalNonEmptyString(m.dayRange, `${label}.dayRange`)

    if (m.sections !== undefined && !Array.isArray(m.sections)) {
      throw new Error(`${label}.sections must be an array when provided.`)
    }
    if (m.topics !== undefined && !Array.isArray(m.topics)) {
      throw new Error(`${label}.topics must be an array when provided.`)
    }
    if (m.assignments !== undefined && !Array.isArray(m.assignments)) {
      throw new Error(`${label}.assignments must be an array when provided.`)
    }

    const seenSectionIds = new Set<string>()
    const validatedSections: ImportedSyllabusSection[] = []
    if (Array.isArray(m.sections)) {
      m.sections.forEach((rawSec, sIdx) => {
        const sLabel = `${label}.sections[${sIdx}]`
        if (!rawSec || typeof rawSec !== 'object' || Array.isArray(rawSec)) {
          throw new Error(`${sLabel} must be an object.`)
        }
        const s = rawSec as Record<string, unknown>
        const sectionId = assertSafeRtdbKey(s.sectionId, `${sLabel}.sectionId`)
        if (seenSectionIds.has(sectionId)) {
          throw new Error(`Duplicate sectionId "${sectionId}" inside module "${moduleId}".`)
        }
        seenSectionIds.add(sectionId)

        if (typeof s.title !== 'string' || !s.title.trim()) {
          throw new Error(`${sLabel} ("${sectionId}") is missing a non-empty "title".`)
        }
        if (!Array.isArray(s.topics)) {
          throw new Error(`${sLabel} ("${sectionId}") must contain a "topics" array.`)
        }
        const secTitle = s.title.trim()
        const secTopics = s.topics.map((rawTopic, tIdx) =>
          validateTopicInput(rawTopic, `${sLabel}.topics[${tIdx}]`, secTitle)
        )
        topicCount += secTopics.length
        sectionCount += 1

        const secOut: ImportedSyllabusSection = {
          sectionId,
          title: secTitle,
          topics: secTopics,
        }
        const secDuration = optionalNonEmptyString(s.duration, `${sLabel}.duration`)
        const secDateRange = optionalNonEmptyString(s.dateRange, `${sLabel}.dateRange`)
        const secDayRange = optionalNonEmptyString(s.dayRange, `${sLabel}.dayRange`)
        if (secDuration) secOut.duration = secDuration
        if (secDateRange) secOut.dateRange = secDateRange
        if (secDayRange) secOut.dayRange = secDayRange
        validatedSections.push(secOut)
      })
    }

    const validatedModTopics: ImportedSyllabusTopic[] = Array.isArray(m.topics)
      ? m.topics.map((rawTopic, tIdx) =>
          validateTopicInput(rawTopic, `${label}.topics[${tIdx}]`, modTitle)
        )
      : []
    topicCount += validatedModTopics.length

    const validatedAssignments: ImportedSyllabusAssignment[] = Array.isArray(m.assignments)
      ? m.assignments.map((rawAsg, aIdx) =>
          validateAssignmentInput(rawAsg, `${label}.assignments[${aIdx}]`, moduleId)
        )
      : []
    assignmentCount += validatedAssignments.length

    const modOut: ImportedSyllabusModule = {
      moduleId,
      title: modTitle,
      description,
      topics: validatedModTopics,
    }
    if (duration) modOut.duration = duration
    if (dateRange) modOut.dateRange = dateRange
    if (dayRange) modOut.dayRange = dayRange
    if (validatedSections.length > 0) modOut.sections = validatedSections
    if (validatedAssignments.length > 0) modOut.assignments = validatedAssignments
    validatedModules.push(modOut)
  })

  if (obj.assignments !== undefined && !Array.isArray(obj.assignments)) {
    throw new Error('Top-level "assignments" must be an array when provided.')
  }
  const topLevelAssignments: ImportedSyllabusAssignment[] = Array.isArray(obj.assignments)
    ? obj.assignments.map((rawAsg, idx) =>
        validateAssignmentInput(rawAsg, `assignments[${idx}]`)
      )
    : []
  assignmentCount += topLevelAssignments.length

  const reinforcementBuffer =
    obj.reinforcementBuffer !== undefined
      ? validateReinforcementBufferInput(obj.reinforcementBuffer)
      : undefined
  const reinforcementTaskCount = reinforcementBuffer ? reinforcementBuffer.tasks.length : 0

  if (topicCount === 0 && assignmentCount === 0 && reinforcementTaskCount === 0) {
    throw new Error('Syllabus JSON contains 0 topics, 0 assignments, and 0 reinforcement tasks.')
  }

  const title = optionalNonEmptyString(obj.title, 'title') ?? options.defaultTitle
  const technology = optionalNonEmptyString(obj.technology, 'technology') ?? track ?? options.defaultTech
  const description =
    optionalNonEmptyString(obj.description, 'description') ??
    (options.trackKind === 'mern'
      ? 'Imported MERN / Full-Stack syllabus preserving original module IDs, nested sections, assignments, and reinforcement buffer.'
      : 'Imported 90-day, 21-module DSA with C++ syllabus.')
  const duration = optionalNonEmptyString(obj.duration, 'duration')
  const dateRange = optionalNonEmptyString(obj.dateRange, 'dateRange')
  const difficulty: DifficultyLevel =
    obj.difficulty === 'Easy' || obj.difficulty === 'Medium' || obj.difficulty === 'Hard'
      ? obj.difficulty
      : 'Hard'

  const checksum = computeDeterministicChecksum(
    JSON.stringify({
      trackKind: options.trackKind,
      track,
      modules: validatedModules,
      topLevelAssignments,
      reinforcementBuffer: reinforcementBuffer ?? null,
    })
  )

  const existingPaths = options.existingPaths || []
  const duplicateOtherTrack = existingPaths.find(
    (p) =>
      inferTrackKind(p) !== options.trackKind &&
      (p.importChecksum === checksum || (p.importedChecksums || []).includes(checksum))
  )
  if (duplicateOtherTrack) {
    throw new Error(
      `Duplicate import blocked: this exact syllabus JSON is already imported under "${duplicateOtherTrack.title}" (${duplicateOtherTrack.id}).`
    )
  }

  const existingSameTrack = existingPaths.find((p) => inferTrackKind(p) === options.trackKind)
  const existingStats = existingSameTrack ? computeLearnerPathStats(existingSameTrack) : null
  const isAppendMode = Boolean(existingSameTrack && existingStats && existingStats.totalTopics > 0)
  const targetPathId =
    existingSameTrack?.id || (options.trackKind === 'mern' ? 'lp_mern_fullstack' : 'lp_dsa_cpp_90d')

  if (!isAppendMode) {
    const duplicateSameTrackChecksum =
      existingSameTrack &&
      (existingSameTrack.importChecksum === checksum ||
        (existingSameTrack.importedChecksums || []).includes(checksum))
    if (duplicateSameTrackChecksum) {
      throw new Error(
        `Duplicate import blocked: this exact syllabus JSON is already imported under "${existingSameTrack.title}" (${existingSameTrack.id}).`
      )
    }

    return {
      mode: 'create',
      targetPathId,
      track,
      title,
      technology,
      description,
      difficulty,
      duration,
      dateRange,
      checksum,
      isExactChecksumAlreadyImported: false,
      moduleCount: validatedModules.length,
      sectionCount,
      topicCount,
      assignmentCount,
      reinforcementTaskCount,
      newModuleCount: validatedModules.length,
      newSectionCount: sectionCount,
      newTopicCount: topicCount,
      newAssignmentCount: assignmentCount,
      newReinforcementTaskCount: reinforcementTaskCount,
      modules: validatedModules,
      skippedDuplicateModules: [],
      duplicateModuleIds: [],
      duplicateTopicIds: [],
      duplicateAssignmentIds: [],
      topLevelAssignments,
      reinforcementBuffer,
      hasNewItemsToAppend: true,
    }
  }

  // SAFE APPEND MODE for existing track with topics & progress
  const basePath = existingSameTrack!
  const knownChecksums = new Set<string>(
    [basePath.importChecksum, ...(basePath.importedChecksums || [])].filter(
      (c): c is string => Boolean(c)
    )
  )
  const isExactChecksumAlreadyImported = knownChecksums.has(checksum)

  const existingModIds = new Set<string>()
  const existingTopicIds = new Set<string>()
  let existingModAssignmentsTotal = 0
  let existingModAssignmentsDone = 0

  for (const mod of Object.values(basePath.modules || {})) {
    existingModIds.add(mod.id)
    if (mod.moduleId) existingModIds.add(mod.moduleId)
    for (const [tKey, tVal] of Object.entries(mod.topics || {})) {
      existingTopicIds.add(tKey)
      if (tVal.id) existingTopicIds.add(tVal.id)
    }
    for (const asg of Object.values(mod.assignments || {})) {
      existingModAssignmentsTotal += 1
      if (asg.completed) existingModAssignmentsDone += 1
    }
  }

  const existingTopAssignments = Object.values(basePath.assignments || {})
  const existingTopAssignmentIds = new Set<string>(Object.keys(basePath.assignments || {}))
  const existingTopAssignmentFingerprints = new Set<string>(
    existingTopAssignments.map(
      (a) =>
        `${(a.moduleId || '').toLowerCase()}::${(a.sectionId || '').toLowerCase()}::${a.title.toLowerCase()}::${a.dayNumber ?? ''}`
    )
  )

  const existingRbTasks = Object.values(basePath.reinforcementBuffer?.tasks || {})
  const existingRbTaskIds = new Set<string>(Object.keys(basePath.reinforcementBuffer?.tasks || {}))
  const existingRbTaskFingerprints = new Set<string>(
    existingRbTasks.map((t) => `${t.title.toLowerCase()}::${t.dayNumber ?? ''}`)
  )

  const existingSnapshot: ExistingTrackSnapshot = {
    pathId: basePath.id,
    pathTitle: basePath.title,
    existingModuleCount: existingStats!.totalModules,
    existingTopicCount: existingStats!.totalTopics,
    completedTopics: existingStats!.completedTopics,
    completedAssignments:
      existingModAssignmentsDone + existingTopAssignments.filter((a) => a.completed).length,
    totalAssignments: existingModAssignmentsTotal + existingTopAssignments.length,
    completedReinforcementTasks: existingRbTasks.filter((t) => t.completed).length,
    totalReinforcementTasks: existingRbTasks.length,
    progressPct: existingStats!.progressPct,
  }

  const duplicateModuleIds: string[] = []
  const duplicateTopicIds: string[] = []
  const duplicateAssignmentIds: string[] = []
  const skippedDuplicateModules: ImportedSyllabusModule[] = []
  const appendModules: ImportedSyllabusModule[] = []
  const seenIncomingTopicIds = new Set<string>()

  let newSectionCount = 0
  let newTopicCount = 0
  let newAssignmentCount = 0

  for (let mIdx = 0; mIdx < validatedModules.length; mIdx += 1) {
    const m = validatedModules[mIdx]
    const modKey = m.moduleId || `mod_${mIdx + 1}`

    if (existingModIds.has(modKey)) {
      duplicateModuleIds.push(modKey)
      skippedDuplicateModules.push(m)
      // Record topic IDs from duplicate module that already exist
      let seq = 0
      for (const sec of m.sections || []) {
        for (const t of sec.topics) {
          seq += 1
          const tid = t.id || `${modKey}__${sec.sectionId}__t_${seq}`
          if (existingTopicIds.has(tid)) duplicateTopicIds.push(tid)
        }
      }
      for (const t of m.topics || []) {
        seq += 1
        const tid = t.id || `${modKey}__t_${seq}`
        if (existingTopicIds.has(tid)) duplicateTopicIds.push(tid)
      }
      continue
    }

    // New module: reject any topic IDs that already exist anywhere in basePath or earlier in batch
    let topicSeq = 0
    const filterTopic = (
      t: ImportedSyllabusTopic,
      sectionId?: string
    ): ImportedSyllabusTopic | null => {
      topicSeq += 1
      const resolvedId =
        t.id || (sectionId ? `${modKey}__${sectionId}__t_${topicSeq}` : `${modKey}__t_${topicSeq}`)
      if (existingTopicIds.has(resolvedId) || seenIncomingTopicIds.has(resolvedId)) {
        duplicateTopicIds.push(resolvedId)
        return null
      }
      seenIncomingTopicIds.add(resolvedId)
      return { ...t, id: resolvedId }
    }

    const keptSections: ImportedSyllabusSection[] = []
    for (const sec of m.sections || []) {
      const keptSecTopics = sec.topics
        .map((t) => filterTopic(t, sec.sectionId))
        .filter((t): t is ImportedSyllabusTopic => Boolean(t))
      if (keptSecTopics.length > 0) {
        keptSections.push({ ...sec, topics: keptSecTopics })
        newSectionCount += 1
        newTopicCount += keptSecTopics.length
      }
    }

    const keptModTopics = (m.topics || [])
      .map((t) => filterTopic(t))
      .filter((t): t is ImportedSyllabusTopic => Boolean(t))
    newTopicCount += keptModTopics.length

    const keptModAssignments = (m.assignments || []).map((a, aIdx) => ({
      ...a,
      id: a.id || `${modKey}_asg_${aIdx + 1}`,
    }))

    const originalModTopicCount =
      (m.sections || []).reduce((acc, s) => acc + s.topics.length, 0) + (m.topics || []).length
    const keptTotalModTopics =
      keptSections.reduce((acc, s) => acc + s.topics.length, 0) + keptModTopics.length

    // If a module had topics originally and ALL of them were rejected as duplicate IDs (with 0 assignments), do not append an empty module shell
    if (originalModTopicCount > 0 && keptTotalModTopics === 0 && keptModAssignments.length === 0) {
      duplicateModuleIds.push(modKey)
      skippedDuplicateModules.push(m)
      continue
    }

    newAssignmentCount += keptModAssignments.length
    const modCopy: ImportedSyllabusModule = {
      ...m,
      moduleId: modKey,
      topics: keptModTopics,
    }
    if (keptSections.length > 0) {
      modCopy.sections = keptSections
    } else {
      delete modCopy.sections
    }
    if (keptModAssignments.length > 0) {
      modCopy.assignments = keptModAssignments
    } else {
      delete modCopy.assignments
    }
    appendModules.push(modCopy)
  }

  const appendTopAssignments: ImportedSyllabusAssignment[] = []
  for (const a of topLevelAssignments) {
    const fp = `${(a.moduleId || '').toLowerCase()}::${(a.sectionId || '').toLowerCase()}::${a.title.toLowerCase()}::${a.dayNumber ?? ''}`
    const deterministicId =
      a.id ||
      `asg_${computeDeterministicChecksum(
        JSON.stringify({
          moduleId: a.moduleId || '',
          sectionId: a.sectionId || '',
          title: a.title,
          dayNumber: a.dayNumber ?? null,
        })
      )}`
    if (
      (a.id && existingTopAssignmentIds.has(a.id)) ||
      existingTopAssignmentIds.has(deterministicId) ||
      existingTopAssignmentFingerprints.has(fp)
    ) {
      duplicateAssignmentIds.push(a.id || a.title)
      continue
    }
    existingTopAssignmentIds.add(deterministicId)
    existingTopAssignmentFingerprints.add(fp)
    appendTopAssignments.push({ ...a, id: deterministicId })
  }
  newAssignmentCount += appendTopAssignments.length

  let appendReinforcementBuffer: ImportedReinforcementBuffer | undefined
  if (reinforcementBuffer) {
    const keptRbTasks = reinforcementBuffer.tasks.filter((task) => {
      const fp = `${task.title.toLowerCase()}::${task.dayNumber ?? ''}`
      const deterministicId =
        task.id ||
        `rb_${computeDeterministicChecksum(
          JSON.stringify({ title: task.title, dayNumber: task.dayNumber ?? null })
        )}`
      if (
        (task.id && existingRbTaskIds.has(task.id)) ||
        existingRbTaskIds.has(deterministicId) ||
        existingRbTaskFingerprints.has(fp)
      ) {
        return false
      }
      existingRbTaskIds.add(deterministicId)
      existingRbTaskFingerprints.add(fp)
      return true
    })
    if (keptRbTasks.length > 0) {
      appendReinforcementBuffer = {
        ...reinforcementBuffer,
        tasks: keptRbTasks.map((t) => ({
          ...t,
          id:
            t.id ||
            `rb_${computeDeterministicChecksum(
              JSON.stringify({ title: t.title, dayNumber: t.dayNumber ?? null })
            )}`,
        })),
      }
    }
  }

  const newReinforcementTaskCount = appendReinforcementBuffer?.tasks.length ?? 0
  const hasNewItemsToAppend =
    !isExactChecksumAlreadyImported &&
    (appendModules.length > 0 || appendTopAssignments.length > 0 || newReinforcementTaskCount > 0)

  return {
    mode: 'append',
    targetPathId,
    existingSnapshot,
    track,
    title: basePath.title,
    technology: basePath.technology,
    description: basePath.description,
    difficulty: basePath.difficulty,
    duration,
    dateRange,
    checksum,
    isExactChecksumAlreadyImported,
    moduleCount: validatedModules.length,
    sectionCount,
    topicCount,
    assignmentCount,
    reinforcementTaskCount,
    newModuleCount: hasNewItemsToAppend ? appendModules.length : 0,
    newSectionCount: hasNewItemsToAppend ? newSectionCount : 0,
    newTopicCount: hasNewItemsToAppend ? newTopicCount : 0,
    newAssignmentCount: hasNewItemsToAppend ? newAssignmentCount : 0,
    newReinforcementTaskCount: hasNewItemsToAppend ? newReinforcementTaskCount : 0,
    modules: hasNewItemsToAppend ? appendModules : [],
    skippedDuplicateModules,
    duplicateModuleIds,
    duplicateTopicIds,
    duplicateAssignmentIds,
    topLevelAssignments: hasNewItemsToAppend ? appendTopAssignments : [],
    reinforcementBuffer: hasNewItemsToAppend ? appendReinforcementBuffer : undefined,
    hasNewItemsToAppend,
  }
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        clean[k] = stripUndefinedDeep(v)
      }
    }
    return clean as T
  }
  return value
}

function buildSafeAssignmentsRecord(
  items: ImportedSyllabusAssignment[],
  prefix: string,
  startOrder = 1
): Record<string, LearnerPathAssignment> {
  const out: Record<string, LearnerPathAssignment> = {}
  const usedIds = new Set<string>()
  items.forEach((a, idx) => {
    let asgId = a.id || `${prefix}_asg_${idx + 1}`
    if (usedIds.has(asgId)) {
      asgId = `${asgId}_${idx + 1}`
    }
    usedIds.add(asgId)
    const item: LearnerPathAssignment = {
      id: asgId,
      title: a.title,
      order: startOrder + idx,
      completed: false,
    }
    if (a.moduleId) item.moduleId = a.moduleId
    if (a.sectionId) item.sectionId = a.sectionId
    if (a.submodule) item.submodule = a.submodule
    if (typeof a.dayNumber === 'number') item.dayNumber = a.dayNumber
    if (a.type) item.type = a.type
    if (a.dueDate) item.dueDate = a.dueDate
    if (a.description) item.description = a.description
    out[asgId] = item
  })
  return out
}

function buildLearnerModuleFromImported(m: ImportedSyllabusModule, order: number): LearnerModule {
  const modKey = m.moduleId || `mod_${order}`
  const topics: Record<string, LearnerTopic> = {}
  const sections: Record<string, LearnerSection> = {}
  let topicSeq = 0
  const usedTopicIds = new Set<string>()

  const appendTopic = (
    t: ImportedSyllabusTopic,
    fallbackSubmodule: string,
    sectionMeta?: { sectionId: string; sectionTitle: string }
  ): string => {
    topicSeq += 1
    let topicId =
      t.id ||
      (sectionMeta
        ? `${modKey}__${sectionMeta.sectionId}__t_${topicSeq}`
        : `${modKey}__t_${topicSeq}`)
    if (usedTopicIds.has(topicId)) {
      topicId = `${topicId}_${topicSeq}`
    }
    usedTopicIds.add(topicId)

    const topicObj: LearnerTopic = {
      id: topicId,
      submodule: t.submodule?.trim() || fallbackSubmodule,
      title: t.title.trim(),
      order: topicSeq,
      completed: false,
      notes: t.notes?.trim() || '',
      tasks: {},
      resources: [],
    }
    if (typeof t.dayNumber === 'number') topicObj.dayNumber = t.dayNumber
    if (t.type) topicObj.type = t.type
    if (sectionMeta) {
      topicObj.sectionId = sectionMeta.sectionId
      topicObj.sectionTitle = sectionMeta.sectionTitle
    }
    topics[topicId] = topicObj
    return topicId
  }

  if (Array.isArray(m.sections)) {
    m.sections.forEach((sec, sIdx) => {
      const topicIds = sec.topics.map((t) =>
        appendTopic(t, sec.title, { sectionId: sec.sectionId, sectionTitle: sec.title })
      )
      const secObj: LearnerSection = {
        id: sec.sectionId,
        sectionId: sec.sectionId,
        title: sec.title,
        order: sIdx + 1,
        topicIds,
      }
      if (sec.duration) secObj.duration = sec.duration
      if (sec.dateRange) secObj.dateRange = sec.dateRange
      if (sec.dayRange) secObj.dayRange = sec.dayRange
      sections[sec.sectionId] = secObj
    })
  }

  if (Array.isArray(m.topics)) {
    m.topics.forEach((t) => {
      appendTopic(t, m.title)
    })
  }

  const modObj: LearnerModule = {
    id: modKey,
    moduleId: modKey,
    title: m.title.trim(),
    description: m.description?.trim() || '',
    order,
    topics,
  }
  if (m.duration) modObj.duration = m.duration
  if (m.dateRange) modObj.dateRange = m.dateRange
  if (m.dayRange) modObj.dayRange = m.dayRange
  if (Object.keys(sections).length > 0) modObj.sections = sections
  if (Array.isArray(m.assignments) && m.assignments.length > 0) {
    modObj.assignments = buildSafeAssignmentsRecord(m.assignments, modKey)
  }
  return modObj
}

function buildReinforcementTasksRecord(
  items: ImportedReinforcementBuffer['tasks'],
  startOrder = 1
): Record<string, LearnerReinforcementItem> {
  const tasks: Record<string, LearnerReinforcementItem> = {}
  const usedIds = new Set<string>()
  items.forEach((item, idx) => {
    let itemId = item.id || `rb_${startOrder + idx}`
    if (usedIds.has(itemId)) itemId = `${itemId}_${startOrder + idx}`
    usedIds.add(itemId)
    const rbItem: LearnerReinforcementItem = {
      id: itemId,
      title: item.title,
      order: startOrder + idx,
      completed: false,
    }
    if (typeof item.dayNumber === 'number') rbItem.dayNumber = item.dayNumber
    if (item.dateRange) rbItem.dateRange = item.dateRange
    if (item.type) rbItem.type = item.type
    if (item.submodule) rbItem.submodule = item.submodule
    if (item.description) rbItem.description = item.description
    tasks[itemId] = rbItem
  })
  return tasks
}

export function buildLearnerPathFromValidatedSyllabus(
  preview: ValidatedSyllabusPreview,
  trackKind: 'mern' | 'dsa'
): LearnerPath {
  const now = new Date().toISOString()
  const pathId = trackKind === 'mern' ? 'lp_mern_fullstack' : 'lp_dsa_cpp_90d'
  const modules: Record<string, LearnerModule> = {}

  preview.modules.forEach((m, mIdx) => {
    const modObj = buildLearnerModuleFromImported(m, mIdx + 1)
    modules[modObj.id] = modObj
  })

  const pathObj: LearnerPath = {
    id: pathId,
    title: preview.title,
    technology: preview.technology,
    track: preview.track,
    trackKind,
    description: preview.description,
    difficulty: preview.difficulty,
    targetDate: '',
    importChecksum: preview.checksum,
    importedChecksums: [preview.checksum],
    status: 'Not Started',
    modules,
    createdAt: now,
    updatedAt: now,
  }
  if (preview.duration) pathObj.duration = preview.duration
  if (preview.dateRange) pathObj.dateRange = preview.dateRange
  if (preview.topLevelAssignments.length > 0) {
    pathObj.assignments = buildSafeAssignmentsRecord(preview.topLevelAssignments, pathId)
  }
  if (preview.reinforcementBuffer) {
    const buf: LearnerReinforcementBuffer = {
      title: preview.reinforcementBuffer.title,
      tasks: buildReinforcementTasksRecord(preview.reinforcementBuffer.tasks),
    }
    if (preview.reinforcementBuffer.duration) buf.duration = preview.reinforcementBuffer.duration
    if (preview.reinforcementBuffer.dateRange) buf.dateRange = preview.reinforcementBuffer.dateRange
    if (preview.reinforcementBuffer.dayRange) buf.dayRange = preview.reinforcementBuffer.dayRange
    if (preview.reinforcementBuffer.description) buf.description = preview.reinforcementBuffer.description
    pathObj.reinforcementBuffer = buf
  }

  return stripUndefinedDeep(pathObj)
}

export function buildSafeAppendPatchForPath(
  existingPath: LearnerPath,
  preview: ValidatedSyllabusPreview
): {
  patch: Record<string, unknown>
  appendedModulesCount: number
  appendedTopicsCount: number
  appendedAssignmentsCount: number
  appendedReinforcementCount: number
} {
  if (!preview.hasNewItemsToAppend) {
    throw new Error('No new modules, topics, or assignments to append.')
  }

  const existingModules = existingPath.modules || {}
  const existingTopicIds = new Set<string>()
  let maxModuleOrder = 0
  for (const mod of Object.values(existingModules)) {
    maxModuleOrder = Math.max(maxModuleOrder, Number(mod.order || 0))
    for (const [tKey, tVal] of Object.entries(mod.topics || {})) {
      existingTopicIds.add(tKey)
      if (tVal.id) existingTopicIds.add(tVal.id)
    }
  }

  const existingTopAssignments = existingPath.assignments || {}
  let maxTopAsgOrder = 0
  for (const asg of Object.values(existingTopAssignments)) {
    maxTopAsgOrder = Math.max(maxTopAsgOrder, Number(asg.order || 0))
  }

  const patch: Record<string, unknown> = {}
  let appendedModulesCount = 0
  let appendedTopicsCount = 0
  let appendedAssignmentsCount = 0
  let appendedReinforcementCount = 0

  preview.modules.forEach((m, idx) => {
    const modKey = m.moduleId || `mod_${maxModuleOrder + idx + 1}`
    if (existingModules[modKey]) {
      throw new Error(`Safety guard aborted append: module "${modKey}" already exists.`)
    }
    const builtMod = buildLearnerModuleFromImported(m, maxModuleOrder + idx + 1)
    for (const tid of Object.keys(builtMod.topics || {})) {
      if (existingTopicIds.has(tid)) {
        throw new Error(`Safety guard aborted append: topic ID "${tid}" already exists.`)
      }
      existingTopicIds.add(tid)
    }
    appendedModulesCount += 1
    appendedTopicsCount += Object.keys(builtMod.topics || {}).length
    appendedAssignmentsCount += Object.keys(builtMod.assignments || {}).length
    patch[`modules/${builtMod.id}`] = stripUndefinedDeep(builtMod)
  })

  if (preview.topLevelAssignments.length > 0) {
    const newAsgRecord = buildSafeAssignmentsRecord(
      preview.topLevelAssignments,
      existingPath.id,
      maxTopAsgOrder + 1
    )
    for (const [asgId, asgObj] of Object.entries(newAsgRecord)) {
      if (existingTopAssignments[asgId]) {
        throw new Error(`Safety guard aborted append: assignment "${asgId}" already exists.`)
      }
      appendedAssignmentsCount += 1
      patch[`assignments/${asgId}`] = stripUndefinedDeep(asgObj)
    }
  }

  if (preview.reinforcementBuffer && preview.reinforcementBuffer.tasks.length > 0) {
    if (!existingPath.reinforcementBuffer) {
      const buf: LearnerReinforcementBuffer = {
        title: preview.reinforcementBuffer.title,
        tasks: buildReinforcementTasksRecord(preview.reinforcementBuffer.tasks),
      }
      if (preview.reinforcementBuffer.duration) buf.duration = preview.reinforcementBuffer.duration
      if (preview.reinforcementBuffer.dateRange) buf.dateRange = preview.reinforcementBuffer.dateRange
      if (preview.reinforcementBuffer.dayRange) buf.dayRange = preview.reinforcementBuffer.dayRange
      if (preview.reinforcementBuffer.description) buf.description = preview.reinforcementBuffer.description
      appendedReinforcementCount = Object.keys(buf.tasks).length
      patch.reinforcementBuffer = stripUndefinedDeep(buf)
    } else {
      const existingRbTasks = existingPath.reinforcementBuffer.tasks || {}
      let maxRbOrder = 0
      for (const t of Object.values(existingRbTasks)) {
        maxRbOrder = Math.max(maxRbOrder, Number(t.order || 0))
      }
      const newTasks = buildReinforcementTasksRecord(
        preview.reinforcementBuffer.tasks,
        maxRbOrder + 1
      )
      for (const [tid, tObj] of Object.entries(newTasks)) {
        if (!existingRbTasks[tid]) {
          appendedReinforcementCount += 1
          patch[`reinforcementBuffer/tasks/${tid}`] = stripUndefinedDeep(tObj)
        }
      }
    }
  }

  const nextChecksums = Array.from(
    new Set(
      [
        existingPath.importChecksum,
        ...(existingPath.importedChecksums || []),
        preview.checksum,
      ].filter((c): c is string => Boolean(c))
    )
  )
  patch.importedChecksums = nextChecksums
  patch.updatedAt = new Date().toISOString()
  if (existingPath.status === 'Completed' && appendedTopicsCount > 0) {
    patch.status = 'In Progress'
  }

  return {
    patch,
    appendedModulesCount,
    appendedTopicsCount,
    appendedAssignmentsCount,
    appendedReinforcementCount,
  }
}

export function buildLearnerPathFromImportedModules(
  params: {
    id?: string
    title: string
    technology: string
    trackKind: LearnerTrackKind
    description: string
    difficulty?: DifficultyLevel
    targetDate?: string
    modules: ImportedSyllabusModule[]
  }
): LearnerPath {
  const now = new Date().toISOString()
  const pathId = params.id || `lp_${params.trackKind}_${Date.now()}`
  const modules: Record<string, LearnerModule> = {}

  params.modules.forEach((m, mIdx) => {
    const modId = m.moduleId || `mod_${mIdx + 1}`
    const topics: Record<string, LearnerTopic> = {}
    ;(m.topics || []).forEach((t, tIdx) => {
      const topicId = t.id || `topic_${mIdx + 1}_${tIdx + 1}`
      const topicObj: LearnerTopic = {
        id: topicId,
        submodule: t.submodule?.trim() || m.title,
        title: t.title.trim(),
        order: tIdx + 1,
        completed: false,
        notes: t.notes?.trim() || '',
        tasks: {},
        resources: [],
      }
      if (typeof t.dayNumber === 'number') topicObj.dayNumber = t.dayNumber
      if (t.type) topicObj.type = t.type
      topics[topicId] = topicObj
    })
    const modObj: LearnerModule = {
      id: modId,
      moduleId: modId,
      title: m.title.trim(),
      description: m.description?.trim() || '',
      order: mIdx + 1,
      topics,
    }
    if (m.dayRange) modObj.dayRange = m.dayRange
    if (m.duration) modObj.duration = m.duration
    if (m.dateRange) modObj.dateRange = m.dateRange
    modules[modId] = modObj
  })

  return {
    id: pathId,
    title: params.title.trim(),
    technology: params.technology.trim(),
    trackKind: params.trackKind,
    description: params.description.trim(),
    difficulty: params.difficulty || 'Medium',
    targetDate: params.targetDate || '',
    status: 'Not Started',
    modules,
    createdAt: now,
    updatedAt: now,
  }
}
