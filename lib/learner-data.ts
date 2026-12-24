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

export type LearnerTrackKind = 'mern' | 'dsa' | 'cs_fundamentals' | 'custom'

export interface CsSubjectMeta {
  subjectId: string
  pathId: string
  name: string
  fullName: string
  shortCode: string
  description: string
}

export const CS_FUNDAMENTALS_SUBJECTS: readonly CsSubjectMeta[] = [
  {
    subjectId: 'oop',
    pathId: 'cs_oop',
    name: 'OOP',
    fullName: 'Object-Oriented Programming',
    shortCode: 'OOP',
    description:
      'Classes, objects, encapsulation, inheritance, polymorphism, abstraction, and SOLID design principles.',
  },
  {
    subjectId: 'cn',
    pathId: 'cs_cn',
    name: 'Computer Networks',
    fullName: 'Computer Networks',
    shortCode: 'CN',
    description:
      'OSI & TCP/IP models, HTTP/HTTPS, DNS, routing, sockets, congestion control, and network security.',
  },
  {
    subjectId: 'dbms',
    pathId: 'cs_dbms',
    name: 'DBMS',
    fullName: 'Database Management Systems',
    shortCode: 'DBMS',
    description:
      'ER modeling, relational algebra, SQL, normalization, indexing, ACID transactions, and concurrency control.',
  },
  {
    subjectId: 'os',
    pathId: 'cs_os',
    name: 'Operating Systems',
    fullName: 'Operating Systems',
    shortCode: 'OS',
    description:
      'Processes, threads, CPU scheduling, synchronization, deadlocks, virtual memory, paging, and file systems.',
  },
  {
    subjectId: 'system_design',
    pathId: 'cs_system_design',
    name: 'System Design',
    fullName: 'System Design',
    shortCode: 'SD',
    description:
      'Scalability, load balancing, caching, sharding, queues, CAP theorem, and high-level architectures.',
  },
] as const

export interface LearnerAttendanceRecord {
  date: string
  status: 'present' | 'missed' | 'excused'
  studyMinutes?: number
  focusTrack?: string
  notes?: string
  recordedAt: string
  updatedAt: string
  source: 'manual' | 'correction'
}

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
  parentTrackId?: string
  parentTrackTitle?: string
  subjectId?: string
  subjectName?: string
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
  | 'OOP'
  | 'DBMS'
  | 'OS'
  | 'Computer Networks'
  | 'System Design'
  | 'General'

export type AssignmentPriority = 'Low' | 'Medium' | 'High'

export interface LearnerAssignment {
  id: string
  title: string
  description?: string
  track: AssignmentTrack
  subject?: string
  kind: 'Assignment' | 'Coding Practice' | 'Quiz' | 'Revision'
  difficulty: DifficultyLevel
  priority?: AssignmentPriority
  status: 'Pending' | 'In Progress' | 'Completed'
  dueDate?: string
  platform?: string
  problemUrl?: string
  notes: string
  linkedPathId?: string
  linkedModuleId?: string
  linkedModuleTitle?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export type LearnerPracticeCategory =
  | 'Coding Practice'
  | 'DSA Problem'
  | 'UI Drill'
  | 'System Design'
  | 'Debugging'
  | 'Quiz'
  | 'Revision'

export interface LearnerPracticeRecord {
  id: string
  title: string
  description: string
  category: LearnerPracticeCategory
  subject: string
  practiceDate: string
  durationMinutes?: number
  difficulty: DifficultyLevel
  status: 'Planned' | 'Practicing' | 'Completed'
  platform?: string
  problemUrl?: string
  notes: string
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
  | 'practice'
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

export function inferTrackKind(
  path: Pick<LearnerPath, 'trackKind' | 'title' | 'technology' | 'parentTrackId' | 'subjectId'>
): LearnerTrackKind {
  if (
    path.trackKind === 'mern' ||
    path.trackKind === 'dsa' ||
    path.trackKind === 'cs_fundamentals' ||
    path.trackKind === 'custom'
  ) {
    return path.trackKind
  }
  if (path.parentTrackId === 'cs_fundamentals') {
    return 'cs_fundamentals'
  }
  const haystack = `${path.title} ${path.technology}`.toLowerCase()
  if (haystack.includes('mern') || haystack.includes('full-stack') || haystack.includes('fullstack')) {
    return 'mern'
  }
  if (haystack.includes('dsa') || haystack.includes('c++') || haystack.includes('data structures')) {
    return 'dsa'
  }
  if (
    haystack.includes('cs fundamentals') ||
    haystack.includes('computer science fundamentals') ||
    haystack.includes('dbms') ||
    haystack.includes('operating system') ||
    haystack.includes('computer network') ||
    haystack.includes('system design') ||
    haystack.includes('object-oriented')
  ) {
    return 'cs_fundamentals'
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
      val.trackKind === 'mern' ||
      val.trackKind === 'dsa' ||
      val.trackKind === 'cs_fundamentals' ||
      val.trackKind === 'custom'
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
    if (typeof val.parentTrackId === 'string' && val.parentTrackId) {
      pathObj.parentTrackId = val.parentTrackId
    }
    if (typeof val.parentTrackTitle === 'string' && val.parentTrackTitle) {
      pathObj.parentTrackTitle = val.parentTrackTitle
    }
    if (typeof val.subjectId === 'string' && val.subjectId) pathObj.subjectId = val.subjectId
    if (typeof val.subjectName === 'string' && val.subjectName) pathObj.subjectName = val.subjectName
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
    'OOP',
    'DBMS',
    'OS',
    'Computer Networks',
    'System Design',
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
    const priority: AssignmentPriority =
      val.priority === 'High' || val.priority === 'Low' ? val.priority : 'Medium'
    const status =
      val.status === 'In Progress' || val.status === 'Completed' ? val.status : 'Pending'
    const out: LearnerAssignment = {
      id,
      title: val.title,
      track,
      kind,
      difficulty,
      priority,
      status,
      notes: String(val.notes || ''),
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
    if (typeof val.description === 'string' && val.description) out.description = val.description
    if (typeof val.subject === 'string' && val.subject) out.subject = val.subject
    if (typeof val.dueDate === 'string' && val.dueDate) out.dueDate = val.dueDate
    if (typeof val.platform === 'string' && val.platform) out.platform = val.platform
    if (typeof val.problemUrl === 'string' && val.problemUrl) out.problemUrl = val.problemUrl
    if (typeof val.linkedPathId === 'string' && val.linkedPathId) out.linkedPathId = val.linkedPathId
    if (typeof val.linkedModuleId === 'string' && val.linkedModuleId) out.linkedModuleId = val.linkedModuleId
    if (typeof val.linkedModuleTitle === 'string' && val.linkedModuleTitle) {
      out.linkedModuleTitle = val.linkedModuleTitle
    }
    if (status === 'Completed' && typeof val.completedAt === 'string' && val.completedAt) {
      out.completedAt = val.completedAt
    }
    return out
  }).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function parseLearnerPracticeRecords(raw: unknown): LearnerPracticeRecord[] {
  const validCategories: LearnerPracticeCategory[] = [
    'Coding Practice',
    'DSA Problem',
    'UI Drill',
    'System Design',
    'Debugging',
    'Quiz',
    'Revision',
  ]
  return parseRecordMap<LearnerPracticeRecord>(raw, (id, val) => {
    if (typeof val.title !== 'string' || !val.title.trim()) return null
    const category = validCategories.includes(val.category as LearnerPracticeCategory)
      ? (val.category as LearnerPracticeCategory)
      : 'Coding Practice'
    const difficulty: DifficultyLevel =
      val.difficulty === 'Easy' || val.difficulty === 'Hard' ? val.difficulty : 'Medium'
    const status =
      val.status === 'Practicing' || val.status === 'Completed' ? val.status : 'Planned'
    const out: LearnerPracticeRecord = {
      id,
      title: val.title,
      description: String(val.description || ''),
      category,
      subject: String(val.subject || 'DSA'),
      practiceDate: String(val.practiceDate || getTodayDateKey()),
      difficulty,
      status,
      notes: String(val.notes || ''),
      createdAt: String(val.createdAt || ''),
      updatedAt: String(val.updatedAt || ''),
    }
    if (typeof val.durationMinutes === 'number' && val.durationMinutes > 0) {
      out.durationMinutes = val.durationMinutes
    }
    if (typeof val.platform === 'string' && val.platform) out.platform = val.platform
    if (typeof val.problemUrl === 'string' && val.problemUrl) out.problemUrl = val.problemUrl
    if (status === 'Completed' && typeof val.completedAt === 'string' && val.completedAt) {
      out.completedAt = val.completedAt
    }
    return out
  }).sort((a, b) => b.practiceDate.localeCompare(a.practiceDate) || (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export function computePracticeStats(records: LearnerPracticeRecord[]) {
  const total = records.length
  const completed = records.filter((r) => r.status === 'Completed').length
  const practicing = records.filter((r) => r.status === 'Practicing').length
  const planned = records.filter((r) => r.status === 'Planned').length
  const totalMinutes = records.reduce((sum, r) => sum + (r.durationMinutes || 0), 0)
  const completedMinutes = records
    .filter((r) => r.status === 'Completed')
    .reduce((sum, r) => sum + (r.durationMinutes || 0), 0)
  const activeDays = new Set(
    records.filter((r) => r.practiceDate && (r.status === 'Completed' || r.status === 'Practicing')).map((r) => r.practiceDate)
  ).size
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0
  return {
    total,
    completed,
    practicing,
    planned,
    totalMinutes,
    completedMinutes,
    activeDays,
    completionPct,
  }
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
    'practice',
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

export function slugifyLearnerKey(raw: string, prefix = 'id'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return cleaned ? (prefix ? `${prefix}_${cleaned}` : cleaned) : `${prefix}_${Date.now()}`
}

export function getCsFundamentalsSubjects(paths: LearnerPath[]): Array<{
  subjectId: string
  pathId: string
  name: string
  fullName: string
  shortCode: string
  description: string
  isCustom: boolean
  path?: LearnerPath
}> {
  const csPaths = paths.filter((p) => inferTrackKind(p) === 'cs_fundamentals')
  const matchedPathIds = new Set<string>()

  const canonical = CS_FUNDAMENTALS_SUBJECTS.map((meta) => {
    const matched = csPaths.find(
      (p) =>
        p.id === meta.pathId ||
        p.subjectId?.toLowerCase() === meta.subjectId ||
        p.title.toLowerCase() === meta.name.toLowerCase() ||
        p.title.toLowerCase() === meta.fullName.toLowerCase()
    )
    if (matched) matchedPathIds.add(matched.id)
    return {
      ...meta,
      isCustom: false,
      path: matched,
    }
  })

  const customSubjects = csPaths
    .filter((p) => !matchedPathIds.has(p.id))
    .map((p) => ({
      subjectId: p.subjectId || p.id,
      pathId: p.id,
      name: p.subjectName || p.title,
      fullName: p.title,
      shortCode: (p.subjectName || p.title).slice(0, 3).toUpperCase(),
      description: p.description || 'Custom Computer Science Fundamentals subject.',
      isCustom: true,
      path: p,
    }))

  return [...canonical, ...customSubjects]
}

export function parseLearnerAttendance(raw: unknown): Record<string, LearnerAttendanceRecord> {
  if (!raw || typeof raw !== 'object') return {}
  const out: Record<string, LearnerAttendanceRecord> = {}
  const dateRe = /^\d{4}-\d{2}-\d{2}$/
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue
    const rec = val as Record<string, unknown>
    const dateKey = typeof rec.date === 'string' && dateRe.test(rec.date) ? rec.date : key
    if (!dateRe.test(dateKey)) continue
    const status =
      rec.status === 'missed' || rec.status === 'excused' ? rec.status : 'present'
    out[dateKey] = {
      date: dateKey,
      status,
      studyMinutes:
        typeof rec.studyMinutes === 'number' && rec.studyMinutes > 0
          ? rec.studyMinutes
          : undefined,
      focusTrack: typeof rec.focusTrack === 'string' && rec.focusTrack ? rec.focusTrack : undefined,
      notes: typeof rec.notes === 'string' && rec.notes ? rec.notes : undefined,
      recordedAt: String(rec.recordedAt || ''),
      updatedAt: String(rec.updatedAt || rec.recordedAt || ''),
      source: rec.source === 'correction' ? 'correction' : 'manual',
    }
  }
  return out
}

function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0))
  const yy = dt.getUTCFullYear()
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(dt.getUTCDate()).padStart(2, '0')
  return `${yy}-${mm}-${dd}`
}

export type AttendanceCellStatus =
  | 'attended'
  | 'missed'
  | 'excused'
  | 'pending_today'
  | 'future'

export interface AttendanceCalendarCell {
  dateKey: string
  dayNumber: number
  isCurrentMonth: boolean
  isToday: boolean
  isPast: boolean
  isFuture: boolean
  status: AttendanceCellStatus
  record?: LearnerAttendanceRecord
}

export interface AttendanceStatsSummary {
  year: number
  month: number // 0-11
  cells: AttendanceCalendarCell[]
  monthlyAttended: number
  monthlyMissed: number
  monthlyExcused: number
  monthlyPct: number
  overallPct: number
  totalAttended: number
  totalMissed: number
  currentStreak: number
  longestStreak: number
  todayMarked: boolean
  todayRecord?: LearnerAttendanceRecord
  dailyAttendanceActivity: Array<{
    dateKey: string
    label: string
    status: 'present' | 'absent' | 'excused' | 'pending_today'
    minutes: number
    focusTrack?: string
  }>
  weeklyAttendanceTrend: Array<{
    weekKey: string
    label: string
    presentCount: number
    absentCount: number
    pct: number
    minutes: number
  }>
  monthlyBreakdown: Array<{ monthKey: string; label: string; attended: number; missed: number; pct: number }>
}

export function computeAttendanceMonthStats(
  records: Record<string, LearnerAttendanceRecord>,
  year: number,
  monthZeroBased: number,
  todayKey = getTodayDateKey()
): AttendanceStatsSummary {
  const firstDayWeekday = new Date(year, monthZeroBased, 1).getDay()
  const daysInMonth = new Date(year, monthZeroBased + 1, 0).getDate()
  const cells: AttendanceCalendarCell[] = []

  // Leading previous-month filler cells for weekday alignment (Sun-Sat)
  if (firstDayWeekday > 0) {
    const prevDays = new Date(year, monthZeroBased, 0).getDate()
    const prevYear = monthZeroBased === 0 ? year - 1 : year
    const prevMonth = monthZeroBased === 0 ? 11 : monthZeroBased - 1
    for (let i = firstDayWeekday - 1; i >= 0; i -= 1) {
      const dayNum = prevDays - i
      const dateKey = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
      const rec = records[dateKey]
      const isFuture = dateKey > todayKey
      const isToday = dateKey === todayKey
      const isPast = dateKey < todayKey
      const status: AttendanceCellStatus =
        rec?.status === 'present'
          ? 'attended'
          : rec?.status === 'excused'
            ? 'excused'
            : isFuture
              ? 'future'
              : isToday
                ? 'pending_today'
                : 'missed'
      cells.push({
        dateKey,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday,
        isPast,
        isFuture,
        status,
        record: rec,
      })
    }
  }

  let monthlyAttended = 0
  let monthlyMissed = 0
  let monthlyExcused = 0

  for (let d = 1; d <= daysInMonth; d += 1) {
    const dateKey = `${year}-${String(monthZeroBased + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const rec = records[dateKey]
    const isToday = dateKey === todayKey
    const isFuture = dateKey > todayKey
    const isPast = dateKey < todayKey

    let status: AttendanceCellStatus
    if (rec?.status === 'present') {
      status = 'attended'
      monthlyAttended += 1
    } else if (rec?.status === 'excused') {
      status = 'excused'
      monthlyExcused += 1
    } else if (isFuture) {
      status = 'future'
    } else if (isToday) {
      status = 'pending_today'
    } else {
      status = 'missed'
      monthlyMissed += 1
    }

    cells.push({
      dateKey,
      dayNumber: d,
      isCurrentMonth: true,
      isToday,
      isPast,
      isFuture,
      status,
      record: rec,
    })
  }

  // Trailing next-month filler cells to complete the final week row
  const remainder = cells.length % 7
  if (remainder > 0) {
    const needed = 7 - remainder
    const nextYear = monthZeroBased === 11 ? year + 1 : year
    const nextMonth = monthZeroBased === 11 ? 0 : monthZeroBased + 1
    for (let d = 1; d <= needed; d += 1) {
      const dateKey = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const rec = records[dateKey]
      const isFuture = dateKey > todayKey
      const isToday = dateKey === todayKey
      const isPast = dateKey < todayKey
      const status: AttendanceCellStatus =
        rec?.status === 'present'
          ? 'attended'
          : rec?.status === 'excused'
            ? 'excused'
            : isFuture
              ? 'future'
              : isToday
                ? 'pending_today'
                : 'missed'
      cells.push({
        dateKey,
        dayNumber: d,
        isCurrentMonth: false,
        isToday,
        isPast,
        isFuture,
        status,
        record: rec,
      })
    }
  }

  const denominator = monthlyAttended + monthlyMissed
  const monthlyPct = denominator > 0 ? Math.round((monthlyAttended / denominator) * 100) : 0

  // Streaks & totals across all records
  const presentDates = Object.values(records)
    .filter((r) => r.status === 'present' && r.date <= todayKey)
    .map((r) => r.date)
    .sort()
  const presentSet = new Set(presentDates)

  let longestStreak = 0
  let running = 0
  let prevDate: string | null = null
  for (const dt of presentDates) {
    if (prevDate && addDaysToDateKey(prevDate, 1) === dt) {
      running += 1
    } else {
      running = 1
    }
    if (running > longestStreak) longestStreak = running
    prevDate = dt
  }

  let currentStreak = 0
  let cursor = presentSet.has(todayKey) ? todayKey : addDaysToDateKey(todayKey, -1)
  while (presentSet.has(cursor)) {
    currentStreak += 1
    cursor = addDaysToDateKey(cursor, -1)
  }

  const totalAttended = presentDates.length
  const explicitMissed = Object.values(records).filter(
    (r) => r.status === 'missed' && r.date < todayKey
  ).length
  const trackingStart =
    presentDates.length > 0
      ? presentDates[0]
      : `${todayKey.slice(0, 8)}01`
  let totalUnmarkedPastSinceStart = 0
  if (trackingStart < todayKey) {
    let scan = trackingStart
    let guard = 0
    while (scan < todayKey && guard < 1500) {
      const rec = records[scan]
      if (!rec) totalUnmarkedPastSinceStart += 1
      scan = addDaysToDateKey(scan, 1)
      guard += 1
    }
  }
  const totalMissed = Math.max(monthlyMissed, explicitMissed + totalUnmarkedPastSinceStart)
  const overallDenominator = totalAttended + totalMissed
  const overallPct =
    overallDenominator > 0 ? Math.round((totalAttended / overallDenominator) * 100) : 0

  // Daily attendance activity (last 14 days up to today, never counting future dates as absent)
  const dailyAttendanceActivity: AttendanceStatsSummary['dailyAttendanceActivity'] = []
  for (let i = 13; i >= 0; i -= 1) {
    const dk = addDaysToDateKey(todayKey, -i)
    const rec = records[dk]
    const status: AttendanceStatsSummary['dailyAttendanceActivity'][number]['status'] =
      rec?.status === 'present'
        ? 'present'
        : rec?.status === 'excused'
          ? 'excused'
          : dk === todayKey
            ? 'pending_today'
            : 'absent'
    dailyAttendanceActivity.push({
      dateKey: dk,
      label: dk.slice(5),
      status,
      minutes: rec?.studyMinutes ?? 0,
      focusTrack: rec?.focusTrack,
    })
  }

  // Weekly attendance trend (last 6 weeks up to today)
  const weeklyAttendanceTrend: AttendanceStatsSummary['weeklyAttendanceTrend'] = []
  for (let w = 5; w >= 0; w -= 1) {
    const weekEnd = addDaysToDateKey(todayKey, -(w * 7))
    const weekStart = addDaysToDateKey(weekEnd, -6)
    let presentCount = 0
    let absentCount = 0
    let minutes = 0
    for (let offset = 0; offset < 7; offset += 1) {
      const dk = addDaysToDateKey(weekStart, offset)
      if (dk > todayKey) continue
      const rec = records[dk]
      if (rec?.status === 'present') {
        presentCount += 1
        minutes += rec.studyMinutes ?? 0
      } else if (dk < todayKey && rec?.status !== 'excused') {
        absentCount += 1
      }
    }
    const wDen = presentCount + absentCount
    weeklyAttendanceTrend.push({
      weekKey: `${weekStart}..${weekEnd}`,
      label: weekStart.slice(5),
      presentCount,
      absentCount,
      pct: wDen > 0 ? Math.round((presentCount / wDen) * 100) : 0,
      minutes,
    })
  }

  // Last 6 months breakdown
  const monthlyBreakdown: Array<{
    monthKey: string
    label: string
    attended: number
    missed: number
    pct: number
  }> = []
  const [curY, curM] = todayKey.split('-').map(Number)
  for (let offset = 5; offset >= 0; offset -= 1) {
    const dt = new Date(curY, curM - 1 - offset, 1)
    const yy = dt.getFullYear()
    const mm = dt.getMonth()
    const mKey = `${yy}-${String(mm + 1).padStart(2, '0')}`
    const dim = new Date(yy, mm + 1, 0).getDate()
    let mAtt = 0
    let mMiss = 0
    for (let day = 1; day <= dim; day += 1) {
      const dk = `${mKey}-${String(day).padStart(2, '0')}`
      const rec = records[dk]
      if (rec?.status === 'present') mAtt += 1
      else if (dk < todayKey && rec?.status !== 'excused' && mKey >= trackingStart.slice(0, 7)) {
        mMiss += 1
      }
    }
    const mDen = mAtt + mMiss
    monthlyBreakdown.push({
      monthKey: mKey,
      label: dt.toLocaleDateString('en-US', { month: 'short' }),
      attended: mAtt,
      missed: mMiss,
      pct: mDen > 0 ? Math.round((mAtt / mDen) * 100) : 0,
    })
  }

  return {
    year,
    month: monthZeroBased,
    cells,
    monthlyAttended,
    monthlyMissed,
    monthlyExcused,
    monthlyPct,
    overallPct,
    totalAttended,
    totalMissed,
    currentStreak,
    longestStreak,
    todayMarked: records[todayKey]?.status === 'present',
    todayRecord: records[todayKey],
    dailyAttendanceActivity,
    weeklyAttendanceTrend,
    monthlyBreakdown,
  }
}

export type AnalyticsTimeRange = '7d' | '30d' | '90d' | 'all'

export interface AnalyticsTrackBar {
  id: string
  label: string
  trackKind: LearnerTrackKind
  completed: number
  pending: number
  total: number
  pct: number
  modulesCount: number
}

export interface AnalyticsSubjectBar {
  id: string
  label: string
  trackKind: LearnerTrackKind
  completed: number
  pending: number
  total: number
  pct: number
  modulesCount: number
}

export interface AnalyticsActivityBucket {
  key: string
  label: string
  eventsCount: number
  targetsCompleted: number
  topicsCompleted: number
  minutes: number
}

export interface DetailedAnalyticsResult {
  overallCompleted: number
  overallPending: number
  overallTotal: number
  overallPct: number
  topicsWithTasks: number
  topicsCompletedWithNotes: number
  trackBars: AnalyticsTrackBar[]
  subjectBars: AnalyticsSubjectBar[]
  dailyActivity: AnalyticsActivityBucket[]
  weeklyActivity: AnalyticsActivityBucket[]
  monthlyActivity: AnalyticsActivityBucket[]
  attendanceStats: AttendanceStatsSummary
  assignmentStats: {
    completed: number
    inProgress: number
    pending: number
    total: number
    pct: number
  }
}

export function computeDetailedAnalyticsData(params: {
  paths: LearnerPath[]
  dailyTargets: LearnerDailyTarget[]
  assignments: LearnerAssignment[]
  history: LearnerHistoryEntry[]
  attendance: Record<string, LearnerAttendanceRecord>
  trackFilter?: string // 'all' | LearnerTrackKind
  subjectFilter?: string // 'all' | pathId
  timeRange?: AnalyticsTimeRange
  todayKey?: string
}): DetailedAnalyticsResult {
  const todayKey = params.todayKey || getTodayDateKey()
  const trackFilter = params.trackFilter || 'all'
  const subjectFilter = params.subjectFilter || 'all'
  const timeRange = params.timeRange || '30d'

  const filteredPaths = params.paths.filter((p) => {
    const kind = inferTrackKind(p)
    if (trackFilter !== 'all' && kind !== trackFilter) return false
    if (subjectFilter !== 'all' && p.id !== subjectFilter) return false
    return true
  })

  let overallCompleted = 0
  let overallTotal = 0
  let topicsWithTasks = 0
  let topicsCompletedWithNotes = 0

  let pathAsgCompleted = 0
  let pathAsgTotal = 0

  const subjectBars: AnalyticsSubjectBar[] = []
  const trackAccumulator = new Map<
    LearnerTrackKind,
    { label: string; completed: number; total: number; modules: number }
  >()

  const trackLabelMap: Record<LearnerTrackKind, string> = {
    mern: 'MERN / Full-Stack',
    dsa: 'DSA with C++',
    cs_fundamentals: 'CS Fundamentals',
    custom: 'Custom Tracks',
  }

  // Always compute trackBars across ALL paths matching subjectFilter (unless filtered by track)
  for (const p of params.paths) {
    const kind = inferTrackKind(p)
    if (subjectFilter !== 'all' && p.id !== subjectFilter) continue
    const ps = computeLearnerPathStats(p)
    const entry = trackAccumulator.get(kind) || {
      label: trackLabelMap[kind],
      completed: 0,
      total: 0,
      modules: 0,
    }
    entry.completed += ps.completedTopics
    entry.total += ps.totalTopics
    entry.modules += ps.totalModules
    trackAccumulator.set(kind, entry)
  }

  // Include canonical CS Fundamentals empty subjects when viewing 'all' or 'cs_fundamentals'
  if ((trackFilter === 'all' || trackFilter === 'cs_fundamentals') && subjectFilter === 'all') {
    const csSubjects = getCsFundamentalsSubjects(params.paths)
    for (const sub of csSubjects) {
      if (sub.path) {
        const ps = computeLearnerPathStats(sub.path)
        subjectBars.push({
          id: sub.path.id,
          label: sub.name,
          trackKind: 'cs_fundamentals',
          completed: ps.completedTopics,
          pending: ps.pendingTopics,
          total: ps.totalTopics,
          pct: ps.progressPct,
          modulesCount: ps.totalModules,
        })
      } else {
        subjectBars.push({
          id: sub.pathId,
          label: sub.name,
          trackKind: 'cs_fundamentals',
          completed: 0,
          pending: 0,
          total: 0,
          pct: 0,
          modulesCount: 0,
        })
      }
    }
  }

  for (const p of filteredPaths) {
    const kind = inferTrackKind(p)
    const ps = computeLearnerPathStats(p)
    overallCompleted += ps.completedTopics
    overallTotal += ps.totalTopics

    for (const mod of Object.values(p.modules || {})) {
      for (const topic of Object.values(mod.topics || {})) {
        if (Object.keys(topic.tasks || {}).length > 0) topicsWithTasks += 1
        if (topic.completed && topic.notes.trim()) topicsCompletedWithNotes += 1
      }
      for (const asg of Object.values(mod.assignments || {})) {
        pathAsgTotal += 1
        if (asg.completed) pathAsgCompleted += 1
      }
    }
    for (const asg of Object.values(p.assignments || {})) {
      pathAsgTotal += 1
      if (asg.completed) pathAsgCompleted += 1
    }

    if (kind !== 'cs_fundamentals' || subjectFilter !== 'all') {
      subjectBars.push({
        id: p.id,
        label: p.subjectName || p.title,
        trackKind: kind,
        completed: ps.completedTopics,
        pending: ps.pendingTopics,
        total: ps.totalTopics,
        pct: ps.progressPct,
        modulesCount: ps.totalModules,
      })
    }
  }

  const trackBars: AnalyticsTrackBar[] = Array.from(trackAccumulator.entries()).map(([kind, acc]) => ({
    id: kind,
    label: acc.label,
    trackKind: kind,
    completed: acc.completed,
    pending: Math.max(0, acc.total - acc.completed),
    total: acc.total,
    pct: acc.total > 0 ? Math.round((acc.completed / acc.total) * 100) : 0,
    modulesCount: acc.modules,
  }))

  // Time filtering window
  const daysLimit =
    timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 3650
  const cutoffDateKey =
    timeRange === 'all' ? '0000-00-00' : addDaysToDateKey(todayKey, -(daysLimit - 1))

  // Build daily activity map from history, completed dailyTargets, and attendance minutes
  const dailyMap = new Map<
    string,
    { eventsCount: number; targetsCompleted: number; topicsCompleted: number; minutes: number }
  >()
  const ensureDay = (dk: string) => {
    let cur = dailyMap.get(dk)
    if (!cur) {
      cur = { eventsCount: 0, targetsCompleted: 0, topicsCompleted: 0, minutes: 0 }
      dailyMap.set(dk, cur)
    }
    return cur
  }

  for (const h of params.history) {
    if (!h.dateKey || h.dateKey < cutoffDateKey || h.dateKey > todayKey) continue
    if (trackFilter !== 'all') {
      const hTrack = (h.track || '').toLowerCase()
      if (trackFilter === 'mern' && !hTrack.includes('mern') && !hTrack.includes('full-stack')) continue
      if (trackFilter === 'dsa' && !hTrack.includes('dsa') && !hTrack.includes('c++')) continue
      if (
        trackFilter === 'cs_fundamentals' &&
        !hTrack.includes('cs') &&
        !hTrack.includes('oop') &&
        !hTrack.includes('dbms') &&
        !hTrack.includes('operating') &&
        !hTrack.includes('network') &&
        !hTrack.includes('system design')
      ) {
        continue
      }
    }
    const bucket = ensureDay(h.dateKey)
    bucket.eventsCount += 1
    if (h.kind === 'topic') bucket.topicsCompleted += 1
    if (h.kind === 'daily_target') bucket.targetsCompleted += 1
    if (h.durationMinutes) bucket.minutes += h.durationMinutes
  }

  for (const dt of params.dailyTargets) {
    if (!dt.date || dt.date < cutoffDateKey || dt.date > todayKey) continue
    if (!dt.completed) continue
    const bucket = ensureDay(dt.date)
    if (bucket.targetsCompleted === 0) bucket.targetsCompleted += 1
    if (dt.estimatedMinutes && bucket.minutes === 0) bucket.minutes += dt.estimatedMinutes
  }

  for (const rec of Object.values(params.attendance)) {
    if (rec.status !== 'present' || rec.date < cutoffDateKey || rec.date > todayKey) continue
    const bucket = ensureDay(rec.date)
    bucket.eventsCount += 1
    if (rec.studyMinutes && bucket.minutes === 0) bucket.minutes += rec.studyMinutes
  }

  const dailyChartDays = timeRange === '7d' ? 7 : timeRange === '30d' ? 14 : 30
  const dailyActivity: AnalyticsActivityBucket[] = []
  for (let i = dailyChartDays - 1; i >= 0; i -= 1) {
    const dk = addDaysToDateKey(todayKey, -i)
    const val = dailyMap.get(dk) || {
      eventsCount: 0,
      targetsCompleted: 0,
      topicsCompleted: 0,
      minutes: 0,
    }
    dailyActivity.push({
      key: dk,
      label: dk.slice(5),
      ...val,
    })
  }

  // Weekly activity (last 8 weeks ending with current week)
  const weeklyActivity: AnalyticsActivityBucket[] = []
  for (let w = 7; w >= 0; w -= 1) {
    const weekEnd = addDaysToDateKey(todayKey, -(w * 7))
    const weekStart = addDaysToDateKey(weekEnd, -6)
    let eventsCount = 0
    let targetsCompleted = 0
    let topicsCompleted = 0
    let minutes = 0
    for (const [dk, val] of dailyMap.entries()) {
      if (dk >= weekStart && dk <= weekEnd) {
        eventsCount += val.eventsCount
        targetsCompleted += val.targetsCompleted
        topicsCompleted += val.topicsCompleted
        minutes += val.minutes
      }
    }
    weeklyActivity.push({
      key: `${weekStart}..${weekEnd}`,
      label: weekStart.slice(5),
      eventsCount,
      targetsCompleted,
      topicsCompleted,
      minutes,
    })
  }

  // Monthly activity (last 6 months)
  const [curY, curM] = todayKey.split('-').map(Number)
  const monthlyActivity: AnalyticsActivityBucket[] = []
  for (let mOff = 5; mOff >= 0; mOff -= 1) {
    const d = new Date(curY, curM - 1 - mOff, 1)
    const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    let eventsCount = 0
    let targetsCompleted = 0
    let topicsCompleted = 0
    let minutes = 0
    for (const [dk, val] of dailyMap.entries()) {
      if (dk.startsWith(mKey)) {
        eventsCount += val.eventsCount
        targetsCompleted += val.targetsCompleted
        topicsCompleted += val.topicsCompleted
        minutes += val.minutes
      }
    }
    monthlyActivity.push({
      key: mKey,
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      eventsCount,
      targetsCompleted,
      topicsCompleted,
      minutes,
    })
  }

  const [y, m] = todayKey.split('-').map(Number)
  const attendanceStats = computeAttendanceMonthStats(params.attendance, y, m - 1, todayKey)

  const standaloneFiltered = params.assignments.filter((a) => {
    if (trackFilter === 'all') return true
    const tr = a.track.toLowerCase()
    if (trackFilter === 'mern') return tr === 'mern' || tr === 'frontend' || tr === 'backend'
    if (trackFilter === 'dsa') return tr === 'dsa'
    if (trackFilter === 'cs_fundamentals') return tr === 'cs fundamentals'
    return true
  })
  const standaloneDone = standaloneFiltered.filter((a) => a.status === 'Completed').length
  const standaloneInProg = standaloneFiltered.filter((a) => a.status === 'In Progress').length
  const standalonePending = standaloneFiltered.filter((a) => a.status === 'Pending').length

  const asgCompleted = standaloneDone + pathAsgCompleted
  const asgInProgress = standaloneInProg
  const asgPending = standalonePending + Math.max(0, pathAsgTotal - pathAsgCompleted)
  const asgTotal = asgCompleted + asgInProgress + asgPending

  return {
    overallCompleted,
    overallPending: Math.max(0, overallTotal - overallCompleted),
    overallTotal,
    overallPct: overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0,
    topicsWithTasks,
    topicsCompletedWithNotes,
    trackBars,
    subjectBars,
    dailyActivity,
    weeklyActivity,
    monthlyActivity,
    attendanceStats,
    assignmentStats: {
      completed: asgCompleted,
      inProgress: asgInProgress,
      pending: asgPending,
      total: asgTotal,
      pct: asgTotal > 0 ? Math.round((asgCompleted / asgTotal) * 100) : 0,
    },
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

export type SyllabusImportMode = 'create' | 'append' | 'update'
export type SyllabusImportOperation = 'create_track' | 'add_subject' | 'append' | 'update'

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

export interface ModuleTopicAdditionPreview {
  moduleId: string
  title: string
  addedTopicsCount: number
  addedAssignmentsCount: number
  skippedDuplicateTopicsCount: number
  sections?: ImportedSyllabusSection[]
  topics: ImportedSyllabusTopic[]
  assignments?: ImportedSyllabusAssignment[]
}

export interface ValidatedSyllabusPreview {
  mode: SyllabusImportMode
  operation: SyllabusImportOperation
  targetPathId: string
  targetTrackKind: LearnerTrackKind
  parentTrackId?: string
  parentTrackTitle?: string
  subjectId?: string
  subjectName?: string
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
  updatedModuleCount: number
  updatedTopicCount: number
  modules: ImportedSyllabusModule[]
  existingModuleAdditions: ModuleTopicAdditionPreview[]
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

function sanitizeRtdbKeyPart(raw: string, fallback: string): string {
  const cleaned = raw.trim().replace(/[.$#[\]/]+/g, '_').replace(/^_+|_+$/g, '')
  return cleaned || fallback
}

function optionalNonEmptyString(val: unknown, label: string): string | undefined {
  if (val === undefined || val === null) return undefined
  if (typeof val !== 'string') {
    throw new Error(`${label} must be a string.`)
  }
  const trimmed = val.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function normalizeArrayOrObjectMap(
  raw: unknown,
  label: string,
  keyFieldName: string
): Array<unknown> | null {
  if (raw === undefined || raw === null) return null
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'object') {
    return Object.entries(raw as Record<string, unknown>).map(([k, v]) => {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const rec = v as Record<string, unknown>
        if (rec[keyFieldName] === undefined && rec.id === undefined) {
          return { [keyFieldName]: k, ...rec }
        }
      }
      return v
    })
  }
  throw new Error(`${label} must be an array or an object map.`)
}

function validateTopicInput(
  raw: unknown,
  label: string,
  fallbackSubmodule: string,
  inheritedMeta?: { dayNumber?: number; type?: string }
): ImportedSyllabusTopic {
  if (typeof raw === 'string') {
    if (!raw.trim()) {
      throw new Error(`${label} cannot be an empty topic string.`)
    }
    const out: ImportedSyllabusTopic = {
      title: raw.trim(),
      submodule: fallbackSubmodule,
    }
    if (typeof inheritedMeta?.dayNumber === 'number') out.dayNumber = inheritedMeta.dayNumber
    if (inheritedMeta?.type) out.type = inheritedMeta.type
    return out
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${label} must be a topic string or object.`)
  }
  const t = raw as Record<string, unknown>
  const rawTitle = t.title ?? t.topic ?? t.name ?? t.label
  if (typeof rawTitle !== 'string' || !rawTitle.trim()) {
    throw new Error(`${label} is missing a non-empty "title" string.`)
  }
  if (t.dayNumber !== undefined && (typeof t.dayNumber !== 'number' || !Number.isFinite(t.dayNumber))) {
    throw new Error(`${label} ("${rawTitle.trim()}") has invalid "dayNumber": must be a finite number.`)
  }
  const rawId = t.topicId ?? t.id
  const id = rawId !== undefined ? assertSafeRtdbKey(String(rawId), `${label}.id`) : undefined
  const submodule =
    optionalNonEmptyString(t.submodule ?? t.group ?? t.category, `${label}.submodule`) ??
    fallbackSubmodule
  const type = optionalNonEmptyString(t.type, `${label}.type`) ?? inheritedMeta?.type
  const notes = optionalNonEmptyString(t.notes ?? t.description, `${label}.notes`)
  const dayNumber = typeof t.dayNumber === 'number' ? t.dayNumber : inheritedMeta?.dayNumber

  const out: ImportedSyllabusTopic = {
    title: rawTitle.trim(),
    submodule,
  }
  if (id) out.id = id
  if (typeof dayNumber === 'number') out.dayNumber = dayNumber
  if (type) out.type = type
  if (notes) out.notes = notes
  return out
}

function flattenAndValidateTopicList(
  rawList: unknown,
  label: string,
  fallbackSubmodule: string,
  inheritedMeta?: { dayNumber?: number; type?: string }
): ImportedSyllabusTopic[] {
  const entries = normalizeArrayOrObjectMap(rawList, label, 'topicId')
  if (!entries) return []
  const result: ImportedSyllabusTopic[] = []
  entries.forEach((entry, idx) => {
    const itemLabel = `${label}[${idx}]`
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>
      const nestedChildren =
        obj.subtopics ?? obj.topics ?? obj.items ?? obj.concepts ?? obj.lessons
      if (nestedChildren !== undefined) {
        const groupTitle =
          optionalNonEmptyString(
            obj.title ?? obj.submodule ?? obj.name ?? obj.group,
            `${itemLabel}.title`
          ) ?? fallbackSubmodule
        const groupDay =
          typeof obj.dayNumber === 'number' && Number.isFinite(obj.dayNumber)
            ? obj.dayNumber
            : inheritedMeta?.dayNumber
        const groupType = optionalNonEmptyString(obj.type, `${itemLabel}.type`) ?? inheritedMeta?.type
        const nested = flattenAndValidateTopicList(
          nestedChildren,
          `${itemLabel}.subtopics`,
          groupTitle,
          { dayNumber: groupDay, type: groupType }
        )
        if (nested.length > 0) {
          result.push(...nested)
          return
        }
      }
    }
    result.push(validateTopicInput(entry, itemLabel, fallbackSubmodule, inheritedMeta))
  })
  return result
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
    operation?: SyllabusImportOperation
    trackKind: LearnerTrackKind
    targetPathId?: string
    defaultTitle: string
    defaultTech: string
    subjectId?: string
    subjectName?: string
    parentTrackId?: string
    parentTrackTitle?: string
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

  let rawRootObj: Record<string, unknown> = Array.isArray(parsed)
    ? { modules: parsed }
    : (parsed as Record<string, unknown>)

  // Support optional envelope keys such as { syllabus: {...} } or { curriculum: {...} }
  if (
    rawRootObj.modules === undefined &&
    rawRootObj.subjects === undefined &&
    rawRootObj.sections === undefined &&
    rawRootObj.topics === undefined
  ) {
    const inner = rawRootObj.syllabus ?? rawRootObj.curriculum ?? rawRootObj.data
    if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
      rawRootObj = inner as Record<string, unknown>
    }
  }

  const obj = rawRootObj

  let track = optionalNonEmptyString(obj.track, 'track')
  if (!track) {
    track =
      optionalNonEmptyString(obj.subject ?? obj.subjectName ?? obj.title, 'title') ??
      options.defaultTech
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

  // Extract modules from modules/units/chapters/weeks, subjects[], or root sections/topics
  let rawModulesList: unknown[] | null = null
  const rawModCandidate = obj.modules ?? obj.units ?? obj.chapters ?? obj.weeks
  if (rawModCandidate !== undefined) {
    rawModulesList = normalizeArrayOrObjectMap(rawModCandidate, 'modules', 'moduleId')
  } else if (Array.isArray(obj.subjects) && obj.subjects.length > 0) {
    const flattenedFromSubjects: unknown[] = []
    obj.subjects.forEach((rawSub, subIdx) => {
      if (!rawSub || typeof rawSub !== 'object' || Array.isArray(rawSub)) {
        throw new Error(`subjects[${subIdx}] must be an object.`)
      }
      const subObj = rawSub as Record<string, unknown>
      const subPrefix = sanitizeRtdbKeyPart(
        String(subObj.subjectId ?? subObj.id ?? subObj.title ?? subObj.name ?? `sub_${subIdx + 1}`),
        `sub_${subIdx + 1}`
      )
      const subMods = normalizeArrayOrObjectMap(
        subObj.modules ?? subObj.units ?? subObj.chapters,
        `subjects[${subIdx}].modules`,
        'moduleId'
      )
      if (subMods && subMods.length > 0) {
        subMods.forEach((sm, mIdx) => {
          if (sm && typeof sm === 'object' && !Array.isArray(sm)) {
            const smRec = sm as Record<string, unknown>
            const existingMid = smRec.moduleId ?? smRec.id
            const resolvedMid = existingMid ? String(existingMid) : `${subPrefix}_mod_${mIdx + 1}`
            flattenedFromSubjects.push({ ...smRec, moduleId: resolvedMid })
          }
        })
      } else {
        flattenedFromSubjects.push({
          moduleId: subPrefix,
          title: subObj.title ?? subObj.subjectName ?? subObj.name ?? `Subject ${subIdx + 1}`,
          description: subObj.description,
          sections: subObj.sections ?? subObj.submodules,
          topics: subObj.topics ?? subObj.subtopics ?? subObj.items,
          assignments: subObj.assignments,
        })
      }
    })
    rawModulesList = flattenedFromSubjects
  } else if (obj.sections !== undefined || obj.submodules !== undefined || obj.topics !== undefined) {
    rawModulesList = [
      {
        moduleId: options.subjectId ? `${sanitizeRtdbKeyPart(options.subjectId, 'mod')}_01` : 'mod_01',
        title:
          optionalNonEmptyString(obj.title ?? obj.subject ?? obj.subjectName, 'title') ??
          options.defaultTitle,
        description: optionalNonEmptyString(obj.description, 'description') ?? '',
        sections: obj.sections ?? obj.submodules,
        topics: obj.topics,
        assignments: obj.moduleAssignments,
      },
    ]
  }

  if (!rawModulesList || rawModulesList.length === 0) {
    throw new Error('"modules" must be a non-empty array or object map.')
  }

  const seenModuleIds = new Set<string>()
  const validatedModules: ImportedSyllabusModule[] = []
  let sectionCount = 0
  let topicCount = 0
  let assignmentCount = 0

  rawModulesList.forEach((rawMod, mIdx) => {
    const label = `modules[${mIdx}]`
    if (!rawMod || typeof rawMod !== 'object' || Array.isArray(rawMod)) {
      throw new Error(`${label} must be an object.`)
    }
    const m = rawMod as Record<string, unknown>

    const rawModTitle = m.title ?? m.name ?? m.moduleName
    if (typeof rawModTitle !== 'string' || !rawModTitle.trim()) {
      throw new Error(`${label} is missing a non-empty "title".`)
    }
    const modTitle = rawModTitle.trim()

    const rawMidVal = m.moduleId ?? m.id
    if (
      /reinforcement\s*buffer/i.test(modTitle) ||
      (typeof rawMidVal === 'string' && /reinforcement/i.test(rawMidVal))
    ) {
      throw new Error(
        `${label} ("${modTitle}") must not place the reinforcement buffer inside "modules". Put it under top-level "reinforcementBuffer".`
      )
    }

    let moduleId: string
    if (rawMidVal !== undefined) {
      moduleId = assertSafeRtdbKey(String(rawMidVal), `${label}.moduleId`)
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

    const rawSectionSource =
      m.sections ?? m.submodules ?? m.chapters ?? m.units ?? m.days
    const rawSectionsArr = normalizeArrayOrObjectMap(
      rawSectionSource,
      `${label}.sections`,
      'sectionId'
    )

    const seenSectionIds = new Set<string>()
    const validatedSections: ImportedSyllabusSection[] = []
    if (rawSectionsArr) {
      rawSectionsArr.forEach((rawSec, sIdx) => {
        const sLabel = `${label}.sections[${sIdx}]`
        if (!rawSec || typeof rawSec !== 'object' || Array.isArray(rawSec)) {
          throw new Error(`${sLabel} must be an object.`)
        }
        const s = rawSec as Record<string, unknown>
        const rawSid = s.sectionId ?? s.submoduleId ?? s.id
        const sectionId =
          rawSid !== undefined
            ? assertSafeRtdbKey(String(rawSid), `${sLabel}.sectionId`)
            : `sec_${sIdx + 1}`
        if (seenSectionIds.has(sectionId)) {
          throw new Error(`Duplicate sectionId "${sectionId}" inside module "${moduleId}".`)
        }
        seenSectionIds.add(sectionId)

        const rawSecTitle = s.title ?? s.name ?? s.submodule
        if (typeof rawSecTitle !== 'string' || !rawSecTitle.trim()) {
          throw new Error(`${sLabel} ("${sectionId}") is missing a non-empty "title".`)
        }
        const secTitle = rawSecTitle.trim()
        const secTopicsRaw = s.topics ?? s.subtopics ?? s.items ?? s.concepts ?? s.lessons ?? s.tasks
        if (secTopicsRaw === undefined) {
          throw new Error(`${sLabel} ("${sectionId}") must contain a "topics" array.`)
        }
        const secTopics = flattenAndValidateTopicList(
          secTopicsRaw,
          `${sLabel}.topics`,
          secTitle,
          {
            dayNumber:
              typeof s.dayNumber === 'number' && Number.isFinite(s.dayNumber)
                ? s.dayNumber
                : undefined,
            type: optionalNonEmptyString(s.type, `${sLabel}.type`),
          }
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

    const rawModTopicSource = m.topics ?? m.subtopics ?? m.items ?? m.concepts ?? m.lessons
    const validatedModTopics: ImportedSyllabusTopic[] =
      rawModTopicSource !== undefined
        ? flattenAndValidateTopicList(rawModTopicSource, `${label}.topics`, modTitle)
        : []
    topicCount += validatedModTopics.length

    const rawModAssignments = normalizeArrayOrObjectMap(
      m.assignments,
      `${label}.assignments`,
      'id'
    )
    const validatedAssignments: ImportedSyllabusAssignment[] = rawModAssignments
      ? rawModAssignments.map((rawAsg, aIdx) =>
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

  const rawTopAssignments = normalizeArrayOrObjectMap(obj.assignments, 'assignments', 'id')
  const topLevelAssignments: ImportedSyllabusAssignment[] = rawTopAssignments
    ? rawTopAssignments.map((rawAsg, idx) => validateAssignmentInput(rawAsg, `assignments[${idx}]`))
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

  const resolvedSubjectName =
    options.subjectName?.trim() ||
    optionalNonEmptyString(obj.subject ?? obj.subjectName, 'subject') ||
    undefined
  const resolvedSubjectId =
    options.subjectId?.trim() ||
    (resolvedSubjectName ? slugifyLearnerKey(resolvedSubjectName, '') : undefined)

  const title =
    optionalNonEmptyString(obj.title, 'title') ??
    resolvedSubjectName ??
    options.defaultTitle
  const technology =
    optionalNonEmptyString(obj.technology, 'technology') ?? track ?? options.defaultTech
  const description =
    optionalNonEmptyString(obj.description, 'description') ??
    (options.trackKind === 'mern'
      ? 'Imported MERN / Full-Stack syllabus preserving original module IDs, nested sections, assignments, and reinforcement buffer.'
      : options.trackKind === 'cs_fundamentals'
        ? `Imported Computer Science Fundamentals syllabus for ${resolvedSubjectName || title}.`
        : options.trackKind === 'dsa'
          ? 'Imported 90-day, 21-module DSA with C++ syllabus.'
          : `Imported custom syllabus for ${title}.`)
  const duration = optionalNonEmptyString(obj.duration, 'duration')
  const dateRange = optionalNonEmptyString(obj.dateRange, 'dateRange')
  const difficulty: DifficultyLevel =
    obj.difficulty === 'Easy' || obj.difficulty === 'Medium' || obj.difficulty === 'Hard'
      ? obj.difficulty
      : 'Hard'

  const existingPaths = options.existingPaths || []

  // Resolve target path & operation cleanly
  const explicitTargetPath = options.targetPathId
    ? existingPaths.find((p) => p.id === options.targetPathId)
    : undefined
  const autoSubjectPath =
    resolvedSubjectId && options.trackKind === 'cs_fundamentals'
      ? existingPaths.find(
          (p) =>
            inferTrackKind(p) === 'cs_fundamentals' &&
            (p.subjectId?.toLowerCase() === resolvedSubjectId.toLowerCase() ||
              p.id === `cs_${resolvedSubjectId.toLowerCase()}`)
        )
      : undefined
  const autoTrackPath =
    options.trackKind === 'mern' || options.trackKind === 'dsa'
      ? existingPaths.find((p) => inferTrackKind(p) === options.trackKind)
      : undefined

  const existingTarget = explicitTargetPath ?? autoSubjectPath ?? autoTrackPath
  const existingTargetStats = existingTarget ? computeLearnerPathStats(existingTarget) : null

  const operation: SyllabusImportOperation =
    options.operation ??
    (existingTarget && existingTargetStats && existingTargetStats.totalTopics > 0
      ? 'append'
      : options.subjectId || options.trackKind === 'cs_fundamentals'
        ? 'add_subject'
        : 'create_track')

  const checksum = computeDeterministicChecksum(
    JSON.stringify({
      trackKind: options.trackKind,
      track,
      subjectId: resolvedSubjectId ?? null,
      modules: validatedModules,
      topLevelAssignments,
      reinforcementBuffer: reinforcementBuffer ?? null,
    })
  )

  if (operation === 'create_track' || operation === 'add_subject') {
    const duplicateExactElsewhere = existingPaths.find(
      (p) =>
        (p.importChecksum === checksum || (p.importedChecksums || []).includes(checksum)) &&
        computeLearnerPathStats(p).totalTopics > 0
    )
    if (duplicateExactElsewhere) {
      throw new Error(
        `Duplicate import blocked: this exact syllabus JSON is already imported under "${duplicateExactElsewhere.title}" (${duplicateExactElsewhere.id}).`
      )
    }

    let targetPathId: string
    if (operation === 'add_subject') {
      const canonical = resolvedSubjectId
        ? CS_FUNDAMENTALS_SUBJECTS.find((s) => s.subjectId === resolvedSubjectId.toLowerCase())
        : undefined
      targetPathId =
        options.targetPathId ||
        canonical?.pathId ||
        (resolvedSubjectId
          ? `cs_${sanitizeRtdbKeyPart(resolvedSubjectId, 'subject')}`
          : slugifyLearnerKey(title, 'cs'))
      const occupiedSubject = existingPaths.find(
        (p) => p.id === targetPathId && computeLearnerPathStats(p).totalTopics > 0
      )
      if (occupiedSubject) {
        throw new Error(
          `Subject "${occupiedSubject.title}" already has imported syllabus topics. Switch import mode to "Append Syllabus" or "Update Existing Content" to preserve progress.`
        )
      }
    } else {
      if (options.targetPathId) {
        targetPathId = options.targetPathId
      } else if (options.trackKind === 'mern' && (!existingTarget || existingTargetStats?.totalTopics === 0)) {
        targetPathId = 'lp_mern_fullstack'
      } else if (options.trackKind === 'dsa' && (!existingTarget || existingTargetStats?.totalTopics === 0)) {
        targetPathId = 'lp_dsa_cpp_90d'
      } else {
        const baseSlug = slugifyLearnerKey(title, 'lp')
        const collision = existingPaths.some((p) => p.id === baseSlug)
        targetPathId = collision ? `${baseSlug}_${checksum.slice(0, 6)}` : baseSlug
      }
    }

    return {
      mode: 'create',
      operation,
      targetPathId,
      targetTrackKind:
        operation === 'add_subject' && !options.parentTrackId
          ? options.trackKind === 'custom'
            ? 'cs_fundamentals'
            : options.trackKind
          : options.trackKind,
      parentTrackId:
        operation === 'add_subject'
          ? options.parentTrackId || 'cs_fundamentals'
          : options.parentTrackId,
      parentTrackTitle:
        operation === 'add_subject'
          ? options.parentTrackTitle || 'Computer Science Fundamentals'
          : options.parentTrackTitle,
      subjectId: resolvedSubjectId,
      subjectName: resolvedSubjectName || (operation === 'add_subject' ? title : undefined),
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
      updatedModuleCount: 0,
      updatedTopicCount: 0,
      modules: validatedModules,
      existingModuleAdditions: [],
      skippedDuplicateModules: [],
      duplicateModuleIds: [],
      duplicateTopicIds: [],
      duplicateAssignmentIds: [],
      topLevelAssignments,
      reinforcementBuffer,
      hasNewItemsToAppend: true,
    }
  }

  // SAFE APPEND OR EXPLICIT UPDATE MODE
  const basePath = existingTarget
  if (!basePath) {
    throw new Error(
      `No existing target track/subject was found for ${operation}. Choose "Create New Track" or "Add New Subject" instead.`
    )
  }

  const baseStats = computeLearnerPathStats(basePath)
  const knownChecksums = new Set<string>(
    [basePath.importChecksum, ...(basePath.importedChecksums || [])].filter(
      (c): c is string => Boolean(c)
    )
  )
  const isExactChecksumAlreadyImported = knownChecksums.has(checksum)

  const existingModulesMap = new Map<string, LearnerModule>()
  let existingModAssignmentsTotal = 0
  let existingModAssignmentsDone = 0

  for (const mod of Object.values(basePath.modules || {})) {
    existingModulesMap.set(mod.id, mod)
    if (mod.moduleId) existingModulesMap.set(mod.moduleId, mod)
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
    existingModuleCount: baseStats.totalModules,
    existingTopicCount: baseStats.totalTopics,
    completedTopics: baseStats.completedTopics,
    completedAssignments:
      existingModAssignmentsDone + existingTopAssignments.filter((a) => a.completed).length,
    totalAssignments: existingModAssignmentsTotal + existingTopAssignments.length,
    completedReinforcementTasks: existingRbTasks.filter((t) => t.completed).length,
    totalReinforcementTasks: existingRbTasks.length,
    progressPct: baseStats.progressPct,
  }

  const duplicateModuleIds: string[] = []
  const duplicateTopicIds: string[] = []
  const duplicateAssignmentIds: string[] = []
  const skippedDuplicateModules: ImportedSyllabusModule[] = []
  const appendModules: ImportedSyllabusModule[] = []
  const existingModuleAdditions: ModuleTopicAdditionPreview[] = []

  let newSectionCount = 0
  let newTopicCount = 0
  let newAssignmentCount = 0
  let updatedModuleCount = 0
  let updatedTopicCount = 0

  for (let mIdx = 0; mIdx < validatedModules.length; mIdx += 1) {
    const m = validatedModules[mIdx]
    const modKey = m.moduleId || `mod_${mIdx + 1}`
    const matchedExistingMod = existingModulesMap.get(modKey)

    if (!matchedExistingMod) {
      // Brand new module: scope topic uniqueness cleanly within this module (never reject across sibling modules!)
      const seenModTopicIds = new Set<string>()
      let topicSeq = 0

      const buildUniqueTopicInNewMod = (
        t: ImportedSyllabusTopic,
        sectionId?: string
      ): ImportedSyllabusTopic => {
        topicSeq += 1
        let tid =
          t.id || (sectionId ? `${modKey}__${sectionId}__t_${topicSeq}` : `${modKey}__t_${topicSeq}`)
        if (seenModTopicIds.has(tid)) {
          tid = `${tid}_${topicSeq}`
        }
        seenModTopicIds.add(tid)
        return { ...t, id: tid }
      }

      const builtSections: ImportedSyllabusSection[] = []
      for (const sec of m.sections || []) {
        const secTopics = sec.topics.map((t) => buildUniqueTopicInNewMod(t, sec.sectionId))
        builtSections.push({ ...sec, topics: secTopics })
        newSectionCount += 1
        newTopicCount += secTopics.length
      }

      const builtModTopics = (m.topics || []).map((t) => buildUniqueTopicInNewMod(t))
      newTopicCount += builtModTopics.length

      const builtModAssignments = (m.assignments || []).map((a, aIdx) => ({
        ...a,
        id: a.id || `${modKey}_asg_${aIdx + 1}`,
      }))
      newAssignmentCount += builtModAssignments.length

      const modCopy: ImportedSyllabusModule = {
        ...m,
        moduleId: modKey,
        topics: builtModTopics,
      }
      if (builtSections.length > 0) modCopy.sections = builtSections
      else delete modCopy.sections
      if (builtModAssignments.length > 0) modCopy.assignments = builtModAssignments
      else delete modCopy.assignments

      appendModules.push(modCopy)
      continue
    }

    // Incoming module matches an existing module (`matchedExistingMod`)!
    const existingModTopicIds = new Set<string>(Object.keys(matchedExistingMod.topics || {}))
    const existingModTopicFingerprints = new Set<string>()
    const existingModTopicTitles = new Set<string>()
    for (const [tk, tv] of Object.entries(matchedExistingMod.topics || {})) {
      if (tv.id) existingModTopicIds.add(tv.id)
      existingModTopicIds.add(tk)
      existingModTopicFingerprints.add(
        `${tv.title.trim().toLowerCase()}::${(tv.submodule || '').trim().toLowerCase()}`
      )
      existingModTopicTitles.add(tv.title.trim().toLowerCase())
    }

    const existingModAsgIds = new Set<string>(Object.keys(matchedExistingMod.assignments || {}))
    const existingModAsgFingerprints = new Set<string>(
      Object.values(matchedExistingMod.assignments || {}).map(
        (a) => `${a.title.trim().toLowerCase()}::${a.dayNumber ?? ''}`
      )
    )

    if (operation === 'update') {
      updatedModuleCount += 1
    }

    let topicSeq = existingModTopicIds.size
    const seenIncomingModTopicIds = new Set<string>()
    const addedModSections: ImportedSyllabusSection[] = []
    const addedDirectTopics: ImportedSyllabusTopic[] = []
    let addedTopicsInMod = 0
    let skippedDupTopicsInMod = 0

    const classifyTopicInExistingMod = (
      t: ImportedSyllabusTopic,
      sectionId?: string
    ): ImportedSyllabusTopic | null => {
      topicSeq += 1
      const fp = `${t.title.trim().toLowerCase()}::${(t.submodule || '').trim().toLowerCase()}`
      const titleLower = t.title.trim().toLowerCase()
      const explicitTid = t.id
      const isDuplicate =
        (explicitTid !== undefined &&
          (existingModTopicIds.has(explicitTid) || seenIncomingModTopicIds.has(explicitTid))) ||
        existingModTopicFingerprints.has(fp) ||
        existingModTopicTitles.has(titleLower)

      if (isDuplicate) {
        if (operation === 'update') {
          updatedTopicCount += 1
        } else {
          duplicateTopicIds.push(explicitTid || `${modKey}::${t.title.trim()}`)
          skippedDupTopicsInMod += 1
        }
        return null
      }

      let safeNewTid =
        explicitTid ||
        (sectionId ? `${modKey}__${sectionId}__t_${topicSeq}` : `${modKey}__t_${topicSeq}`)
      let disambig = 1
      while (existingModTopicIds.has(safeNewTid) || seenIncomingModTopicIds.has(safeNewTid)) {
        disambig += 1
        safeNewTid = sectionId
          ? `${modKey}__${sectionId}__t_${topicSeq}_${disambig}`
          : `${modKey}__t_${topicSeq}_${disambig}`
      }
      seenIncomingModTopicIds.add(safeNewTid)
      existingModTopicIds.add(safeNewTid)
      existingModTopicFingerprints.add(fp)
      existingModTopicTitles.add(titleLower)
      addedTopicsInMod += 1
      return { ...t, id: safeNewTid }
    }

    for (const sec of m.sections || []) {
      const keptSecTopics = sec.topics
        .map((t) => classifyTopicInExistingMod(t, sec.sectionId))
        .filter((t): t is ImportedSyllabusTopic => Boolean(t))
      if (keptSecTopics.length > 0) {
        addedModSections.push({ ...sec, topics: keptSecTopics })
        if (!matchedExistingMod.sections?.[sec.sectionId]) {
          newSectionCount += 1
        }
        newTopicCount += keptSecTopics.length
      }
    }

    for (const t of m.topics || []) {
      const res = classifyTopicInExistingMod(t)
      if (res) {
        addedDirectTopics.push(res)
        newTopicCount += 1
      }
    }

    const addedModAsgs: ImportedSyllabusAssignment[] = []
    let asgSeq = existingModAsgIds.size
    for (let aIdx = 0; aIdx < (m.assignments || []).length; aIdx += 1) {
      const a = m.assignments![aIdx]
      const fp = `${a.title.trim().toLowerCase()}::${a.dayNumber ?? ''}`
      if (
        (a.id && existingModAsgIds.has(a.id)) ||
        existingModAsgFingerprints.has(fp)
      ) {
        if (operation === 'append') {
          duplicateAssignmentIds.push(a.id || a.title)
        }
        continue
      }
      asgSeq += 1
      let safeAid = a.id || `${modKey}_asg_${asgSeq}`
      while (existingModAsgIds.has(safeAid)) {
        asgSeq += 1
        safeAid = `${modKey}_asg_${asgSeq}`
      }
      existingModAsgIds.add(safeAid)
      existingModAsgFingerprints.add(fp)
      addedModAsgs.push({ ...a, id: safeAid })
      newAssignmentCount += 1
    }

    if (operation === 'update') {
      existingModuleAdditions.push({
        moduleId: modKey,
        title: m.title,
        addedTopicsCount: addedTopicsInMod,
        addedAssignmentsCount: addedModAsgs.length,
        skippedDuplicateTopicsCount: skippedDupTopicsInMod,
        ...(addedModSections.length > 0 ? { sections: addedModSections } : {}),
        topics: addedDirectTopics,
        ...(addedModAsgs.length > 0 ? { assignments: addedModAsgs } : {}),
      })
      // Preserve incoming module metadata on `appendModules`? No, update patch inspects `existingModuleAdditions` + full `m` via separate map below.
    } else if (addedTopicsInMod > 0 || addedModAsgs.length > 0) {
      existingModuleAdditions.push({
        moduleId: modKey,
        title: m.title,
        addedTopicsCount: addedTopicsInMod,
        addedAssignmentsCount: addedModAsgs.length,
        skippedDuplicateTopicsCount: skippedDupTopicsInMod,
        ...(addedModSections.length > 0 ? { sections: addedModSections } : {}),
        topics: addedDirectTopics,
        ...(addedModAsgs.length > 0 ? { assignments: addedModAsgs } : {}),
      })
    } else {
      duplicateModuleIds.push(modKey)
      skippedDuplicateModules.push(m)
    }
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
      if (operation === 'append') duplicateAssignmentIds.push(a.id || a.title)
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
    operation === 'update'
      ? updatedModuleCount > 0 ||
        appendModules.length > 0 ||
        existingModuleAdditions.some((a) => a.addedTopicsCount > 0 || a.addedAssignmentsCount > 0) ||
        appendTopAssignments.length > 0 ||
        newReinforcementTaskCount > 0
      : !isExactChecksumAlreadyImported &&
        (appendModules.length > 0 ||
          existingModuleAdditions.some((a) => a.addedTopicsCount > 0 || a.addedAssignmentsCount > 0) ||
          appendTopAssignments.length > 0 ||
          newReinforcementTaskCount > 0)

  return {
    mode: operation === 'update' ? 'update' : 'append',
    operation,
    targetPathId: basePath.id,
    targetTrackKind: inferTrackKind(basePath),
    parentTrackId: basePath.parentTrackId,
    parentTrackTitle: basePath.parentTrackTitle,
    subjectId: basePath.subjectId,
    subjectName: basePath.subjectName,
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
    updatedModuleCount: operation === 'update' ? updatedModuleCount : 0,
    updatedTopicCount: operation === 'update' ? updatedTopicCount : 0,
    modules:
      operation === 'update'
        ? validatedModules
        : hasNewItemsToAppend
          ? appendModules
          : [],
    existingModuleAdditions: hasNewItemsToAppend ? existingModuleAdditions : [],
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
  trackKind?: LearnerTrackKind
): LearnerPath {
  const now = new Date().toISOString()
  const resolvedKind = trackKind ?? preview.targetTrackKind
  const pathId =
    preview.targetPathId ||
    (resolvedKind === 'mern'
      ? 'lp_mern_fullstack'
      : resolvedKind === 'dsa'
        ? 'lp_dsa_cpp_90d'
        : slugifyLearnerKey(preview.title, 'lp'))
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
    trackKind: resolvedKind,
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
  if (preview.parentTrackId) pathObj.parentTrackId = preview.parentTrackId
  if (preview.parentTrackTitle) pathObj.parentTrackTitle = preview.parentTrackTitle
  if (preview.subjectId) pathObj.subjectId = preview.subjectId
  if (preview.subjectName) pathObj.subjectName = preview.subjectName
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
  const existingModulesByKey = new Map<string, LearnerModule>()
  let maxModuleOrder = 0
  for (const mod of Object.values(existingModules)) {
    maxModuleOrder = Math.max(maxModuleOrder, Number(mod.order || 0))
    existingModulesByKey.set(mod.id, mod)
    if (mod.moduleId) existingModulesByKey.set(mod.moduleId, mod)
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

  // 1. Append brand-new modules
  preview.modules.forEach((m, idx) => {
    const modKey = m.moduleId || `mod_${maxModuleOrder + idx + 1}`
    if (existingModulesByKey.has(modKey)) {
      return // handled safely by existingModuleAdditions in append mode
    }
    const builtMod = buildLearnerModuleFromImported(m, maxModuleOrder + appendedModulesCount + 1)
    appendedModulesCount += 1
    appendedTopicsCount += Object.keys(builtMod.topics || {}).length
    appendedAssignmentsCount += Object.keys(builtMod.assignments || {}).length
    patch[`modules/${builtMod.id}`] = stripUndefinedDeep(builtMod)
  })

  // 2. Append new topics / sections / assignments into existing modules without touching existing topics
  for (const modAdd of preview.existingModuleAdditions || []) {
    const targetMod = existingModulesByKey.get(modAdd.moduleId)
    if (!targetMod) continue
    const targetModKey = targetMod.id
    let maxTopicOrder = Math.max(
      0,
      ...Object.values(targetMod.topics || {}).map((t) => Number(t.order || 0))
    )
    let maxSecOrder = Math.max(
      0,
      ...Object.values(targetMod.sections || {}).map((s) => Number(s.order || 0))
    )
    let maxModAsgOrder = Math.max(
      0,
      ...Object.values(targetMod.assignments || {}).map((a) => Number(a.order || 0))
    )

    for (const sec of modAdd.sections || []) {
      const existingSec = targetMod.sections?.[sec.sectionId]
      const addedTopicIds: string[] = []
      for (const t of sec.topics) {
        const tid = t.id || `${targetModKey}__${sec.sectionId}__t_${maxTopicOrder + 1}`
        if (targetMod.topics?.[tid]) continue
        maxTopicOrder += 1
        const topicObj: LearnerTopic = {
          id: tid,
          submodule: t.submodule?.trim() || sec.title,
          title: t.title.trim(),
          order: maxTopicOrder,
          completed: false,
          notes: t.notes?.trim() || '',
          tasks: {},
          resources: [],
          sectionId: sec.sectionId,
          sectionTitle: sec.title,
        }
        if (typeof t.dayNumber === 'number') topicObj.dayNumber = t.dayNumber
        if (t.type) topicObj.type = t.type
        patch[`modules/${targetModKey}/topics/${tid}`] = stripUndefinedDeep(topicObj)
        addedTopicIds.push(tid)
        appendedTopicsCount += 1
      }
      if (addedTopicIds.length > 0) {
        if (existingSec) {
          const mergedTopicIds = Array.from(new Set([...(existingSec.topicIds || []), ...addedTopicIds]))
          patch[`modules/${targetModKey}/sections/${sec.sectionId}/topicIds`] = mergedTopicIds
        } else {
          maxSecOrder += 1
          const newSec: LearnerSection = {
            id: sec.sectionId,
            sectionId: sec.sectionId,
            title: sec.title,
            order: maxSecOrder,
            topicIds: addedTopicIds,
          }
          if (sec.duration) newSec.duration = sec.duration
          if (sec.dateRange) newSec.dateRange = sec.dateRange
          if (sec.dayRange) newSec.dayRange = sec.dayRange
          patch[`modules/${targetModKey}/sections/${sec.sectionId}`] = stripUndefinedDeep(newSec)
        }
      }
    }

    for (const t of modAdd.topics || []) {
      const tid = t.id || `${targetModKey}__t_${maxTopicOrder + 1}`
      if (targetMod.topics?.[tid]) continue
      maxTopicOrder += 1
      const topicObj: LearnerTopic = {
        id: tid,
        submodule: t.submodule?.trim() || targetMod.title,
        title: t.title.trim(),
        order: maxTopicOrder,
        completed: false,
        notes: t.notes?.trim() || '',
        tasks: {},
        resources: [],
      }
      if (typeof t.dayNumber === 'number') topicObj.dayNumber = t.dayNumber
      if (t.type) topicObj.type = t.type
      patch[`modules/${targetModKey}/topics/${tid}`] = stripUndefinedDeep(topicObj)
      appendedTopicsCount += 1
    }

    if (modAdd.assignments && modAdd.assignments.length > 0) {
      const asgRec = buildSafeAssignmentsRecord(modAdd.assignments, targetModKey, maxModAsgOrder + 1)
      for (const [aid, aObj] of Object.entries(asgRec)) {
        if (!targetMod.assignments?.[aid]) {
          maxModAsgOrder += 1
          patch[`modules/${targetModKey}/assignments/${aid}`] = stripUndefinedDeep(aObj)
          appendedAssignmentsCount += 1
        }
      }
    }
  }

  // 3. Append new top-level assignments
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

  // 4. Append new reinforcement buffer tasks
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

export function buildSafeUpdatePatchForPath(
  existingPath: LearnerPath,
  preview: ValidatedSyllabusPreview
): {
  patch: Record<string, unknown>
  updatedModulesCount: number
  updatedTopicsCount: number
  addedModulesCount: number
  addedTopicsCount: number
} {
  const existingModulesByKey = new Map<string, LearnerModule>()
  let maxModuleOrder = 0
  for (const mod of Object.values(existingPath.modules || {})) {
    maxModuleOrder = Math.max(maxModuleOrder, Number(mod.order || 0))
    existingModulesByKey.set(mod.id, mod)
    if (mod.moduleId) existingModulesByKey.set(mod.moduleId, mod)
  }

  const patch: Record<string, unknown> = {}
  let updatedModulesCount = 0
  let updatedTopicsCount = 0
  let addedModulesCount = 0
  let addedTopicsCount = 0

  preview.modules.forEach((m) => {
    const modKey = m.moduleId || `mod_${maxModuleOrder + addedModulesCount + 1}`
    const existingMod = existingModulesByKey.get(modKey)

    if (!existingMod) {
      addedModulesCount += 1
      const builtMod = buildLearnerModuleFromImported(m, maxModuleOrder + addedModulesCount)
      addedTopicsCount += Object.keys(builtMod.topics || {}).length
      patch[`modules/${builtMod.id}`] = stripUndefinedDeep(builtMod)
      return
    }

    const targetModKey = existingMod.id
    updatedModulesCount += 1
    patch[`modules/${targetModKey}/title`] = m.title.trim()
    if (m.description) patch[`modules/${targetModKey}/description`] = m.description.trim()
    if (m.duration) patch[`modules/${targetModKey}/duration`] = m.duration
    if (m.dateRange) patch[`modules/${targetModKey}/dateRange`] = m.dateRange
    if (m.dayRange) patch[`modules/${targetModKey}/dayRange`] = m.dayRange

    // Build lookup by topic ID and normalized title inside existingMod
    const existingTopicsById = new Map<string, LearnerTopic>()
    const existingTopicsByTitle = new Map<string, LearnerTopic>()
    let maxTopicOrder = 0
    for (const [tk, tv] of Object.entries(existingMod.topics || {})) {
      maxTopicOrder = Math.max(maxTopicOrder, Number(tv.order || 0))
      existingTopicsById.set(tk, tv)
      if (tv.id) existingTopicsById.set(tv.id, tv)
      existingTopicsByTitle.set(tv.title.trim().toLowerCase(), tv)
    }

    const syncTopic = (t: ImportedSyllabusTopic, fallbackSub: string, sectionMeta?: { sectionId: string; sectionTitle: string }) => {
      const existingTopic =
        (t.id ? existingTopicsById.get(t.id) : undefined) ||
        existingTopicsByTitle.get(t.title.trim().toLowerCase())

      if (existingTopic) {
        updatedTopicsCount += 1
        // Update ONLY metadata fields — NEVER touch completed, completedAt, tasks, resources, or user notes
        patch[`modules/${targetModKey}/topics/${existingTopic.id}/title`] = t.title.trim()
        patch[`modules/${targetModKey}/topics/${existingTopic.id}/submodule`] =
          t.submodule?.trim() || fallbackSub
        if (typeof t.dayNumber === 'number') {
          patch[`modules/${targetModKey}/topics/${existingTopic.id}/dayNumber`] = t.dayNumber
        }
        if (t.type) {
          patch[`modules/${targetModKey}/topics/${existingTopic.id}/type`] = t.type
        }
        if (!existingTopic.notes && t.notes?.trim()) {
          patch[`modules/${targetModKey}/topics/${existingTopic.id}/notes`] = t.notes.trim()
        }
        return existingTopic.id
      }

      maxTopicOrder += 1
      let newId =
        t.id ||
        (sectionMeta
          ? `${targetModKey}__${sectionMeta.sectionId}__t_${maxTopicOrder}`
          : `${targetModKey}__t_${maxTopicOrder}`)
      while (existingTopicsById.has(newId)) {
        maxTopicOrder += 1
        newId = sectionMeta
          ? `${targetModKey}__${sectionMeta.sectionId}__t_${maxTopicOrder}`
          : `${targetModKey}__t_${maxTopicOrder}`
      }
      addedTopicsCount += 1
      const newTopic: LearnerTopic = {
        id: newId,
        submodule: t.submodule?.trim() || fallbackSub,
        title: t.title.trim(),
        order: maxTopicOrder,
        completed: false,
        notes: t.notes?.trim() || '',
        tasks: {},
        resources: [],
      }
      if (typeof t.dayNumber === 'number') newTopic.dayNumber = t.dayNumber
      if (t.type) newTopic.type = t.type
      if (sectionMeta) {
        newTopic.sectionId = sectionMeta.sectionId
        newTopic.sectionTitle = sectionMeta.sectionTitle
      }
      existingTopicsById.set(newId, newTopic)
      patch[`modules/${targetModKey}/topics/${newId}`] = stripUndefinedDeep(newTopic)
      return newId
    }

    let maxSecOrder = Math.max(
      0,
      ...Object.values(existingMod.sections || {}).map((s) => Number(s.order || 0))
    )
    for (const sec of m.sections || []) {
      const topicIds = sec.topics.map((t) =>
        syncTopic(t, sec.title, { sectionId: sec.sectionId, sectionTitle: sec.title })
      )
      const existingSec = existingMod.sections?.[sec.sectionId]
      if (existingSec) {
        patch[`modules/${targetModKey}/sections/${sec.sectionId}/title`] = sec.title
        patch[`modules/${targetModKey}/sections/${sec.sectionId}/topicIds`] = Array.from(
          new Set([...(existingSec.topicIds || []), ...topicIds])
        )
      } else {
        maxSecOrder += 1
        const secObj: LearnerSection = {
          id: sec.sectionId,
          sectionId: sec.sectionId,
          title: sec.title,
          order: maxSecOrder,
          topicIds,
        }
        if (sec.duration) secObj.duration = sec.duration
        if (sec.dateRange) secObj.dateRange = sec.dateRange
        if (sec.dayRange) secObj.dayRange = sec.dayRange
        patch[`modules/${targetModKey}/sections/${sec.sectionId}`] = stripUndefinedDeep(secObj)
      }
    }

    for (const t of m.topics || []) {
      syncTopic(t, m.title)
    }
  })

  if (preview.duration) patch.duration = preview.duration
  if (preview.dateRange) patch.dateRange = preview.dateRange
  patch.importedChecksums = Array.from(
    new Set(
      [
        existingPath.importChecksum,
        ...(existingPath.importedChecksums || []),
        preview.checksum,
      ].filter((c): c is string => Boolean(c))
    )
  )
  patch.updatedAt = new Date().toISOString()

  return {
    patch,
    updatedModulesCount,
    updatedTopicsCount,
    addedModulesCount,
    addedTopicsCount,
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
