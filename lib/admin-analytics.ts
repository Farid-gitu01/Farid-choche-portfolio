import type { AdminOverviewDataset } from '@/lib/admin-demo-data'
import { computeLearningPathProgress } from '@/lib/growth-data'
import {
  computeDailyTargetStats,
  computeLearnerPathStats,
  getTodayDateKey,
  inferTrackKind,
  type LearnerMilestone,
} from '@/lib/learner-data'

export type AdminAnalyticsRange = '7d' | '30d' | '90d' | 'all'

export type PivotDimension =
  | 'projects_status'
  | 'inquiries_status'
  | 'goals_status'
  | 'milestones_completion'
  | 'learning_track'
  | 'daily_targets_completion'

export interface GoalCountdownResult {
  state: 'completed' | 'active' | 'expired' | 'no_deadline'
  targetDate: string
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMsDiff: number
  label: string
}

export interface PivotRow {
  id: string
  group: string
  category: string
  status: string
  count: number
  completedCount?: number
  pctOfTotal: number
  alertTone?: boolean
  detail: string
}

export function isIsoWithinRange(
  isoOrDate: string,
  range: AdminAnalyticsRange,
  nowMs = Date.now()
): boolean {
  if (range === 'all' || !isoOrDate) return true
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)
    ? Date.parse(`${isoOrDate}T12:00:00`)
    : Date.parse(isoOrDate)
  if (Number.isNaN(parsed)) return false
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90
  return parsed >= nowMs - days * 24 * 60 * 60 * 1000
}

/**
 * Computes real deadline countdown in the user's local timezone.
 * - Completed goals return `completed` cleanly.
 * - Missing/invalid deadlines return `no_deadline` (never invents a deadline).
 * - Past deadlines return `expired` with positive elapsed overdue duration.
 */
export function computeGoalCountdown(
  targetDate: string | undefined,
  completed: boolean,
  nowMs = Date.now()
): GoalCountdownResult {
  const cleanDate = (targetDate || '').trim()
  if (completed) {
    return {
      state: 'completed',
      targetDate: cleanDate,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMsDiff: 0,
      label: 'Completed',
    }
  }

  const m = cleanDate.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) {
    return {
      state: 'no_deadline',
      targetDate: '',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMsDiff: 0,
      label: 'No Deadline Set',
    }
  }

  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  const deadlineEndLocal = new Date(year, month - 1, day, 23, 59, 59, 999).getTime()
  const diff = deadlineEndLocal - nowMs

  const absSeconds = Math.floor(Math.abs(diff) / 1000)
  const days = Math.floor(absSeconds / 86400)
  const hours = Math.floor((absSeconds % 86400) / 3600)
  const minutes = Math.floor((absSeconds % 3600) / 60)
  const seconds = absSeconds % 60

  if (diff < 0) {
    return {
      state: 'expired',
      targetDate: cleanDate,
      days,
      hours,
      minutes,
      seconds,
      totalMsDiff: diff,
      label: `Overdue by ${days}d ${hours}h`,
    }
  }

  return {
    state: 'active',
    targetDate: cleanDate,
    days,
    hours,
    minutes,
    seconds,
    totalMsDiff: diff,
    label: `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`,
  }
}

export function selectWatchPrimaryGoal(
  learnerGoals: LearnerMilestone[],
  nowMs = Date.now()
): {
  activeGoal: LearnerMilestone | null
  nextUpcoming: LearnerMilestone | null
  overdueCount: number
  completedCount: number
  pendingCount: number
  completionPct: number
  orderedGoals: LearnerMilestone[]
} {
  const total = learnerGoals.length
  const completedList = learnerGoals.filter((g) => g.completed)
  const pendingList = learnerGoals.filter((g) => !g.completed)

  const withCountdown = pendingList.map((g) => ({
    goal: g,
    cd: computeGoalCountdown(g.targetDate, g.completed, nowMs),
  }))

  const upcomingDated = withCountdown
    .filter((item) => item.cd.state === 'active')
    .sort((a, b) => a.cd.totalMsDiff - b.cd.totalMsDiff)

  const overdueDated = withCountdown
    .filter((item) => item.cd.state === 'expired')
    .sort((a, b) => b.cd.totalMsDiff - a.cd.totalMsDiff)

  const undated = withCountdown.filter((item) => item.cd.state === 'no_deadline')

  const orderedPending = [
    ...upcomingDated.map((x) => x.goal),
    ...overdueDated.map((x) => x.goal),
    ...undated.map((x) => x.goal),
  ]

  const orderedGoals = [...orderedPending, ...completedList]
  const activeGoal = orderedPending[0] ?? completedList[0] ?? null
  const nextUpcoming = upcomingDated[0]?.goal ?? orderedPending[0] ?? null

  return {
    activeGoal,
    nextUpcoming,
    overdueCount: overdueDated.length,
    completedCount: completedList.length,
    pendingCount: pendingList.length,
    completionPct: total > 0 ? Math.round((completedList.length / total) * 100) : 0,
    orderedGoals,
  }
}

export function parseVisitSeries(raw: unknown): { date: string; visits: number }[] {
  if (!raw || typeof raw !== 'object') return []
  const obj = raw as Record<string, unknown>
  const daily =
    obj.daily && typeof obj.daily === 'object' ? (obj.daily as Record<string, unknown>) : obj
  const out: { date: string; visits: number }[] = []
  for (const [k, v] of Object.entries(daily)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue
    const num = typeof v === 'number' ? v : Number((v as { count?: unknown })?.count ?? 0)
    if (Number.isFinite(num) && num >= 0) {
      out.push({ date: k, visits: num })
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

export function computeAdminOverviewAnalytics(
  dataset: AdminOverviewDataset,
  range: AdminAnalyticsRange,
  nowMs = Date.now()
) {
  const todayKey = getTodayDateKey(new Date(nowMs))
  const visitSeries = parseVisitSeries(dataset.analyticsRaw).filter((d) =>
    isIsoWithinRange(d.date, range, nowMs)
  )
  const totalVisits = visitSeries.reduce((s, d) => s + d.visits, 0)

  const filteredMessages = dataset.messages.filter((m) =>
    isIsoWithinRange(m.createdAt, range, nowMs)
  )
  const unreadMessages = dataset.messages.filter((m) => m.status === 'unread').length

  const inquiryMap = new Map<string, { total: number; unread: number; read: number }>()
  for (const m of filteredMessages) {
    const dk = (m.createdAt || '').slice(0, 10)
    if (!dk) continue
    const cur = inquiryMap.get(dk) || { total: 0, unread: 0, read: 0 }
    cur.total += 1
    if (m.status === 'unread') cur.unread += 1
    else cur.read += 1
    inquiryMap.set(dk, cur)
  }
  const inquiryDailySeries = Array.from(inquiryMap.entries())
    .map(([date, vals]) => ({ date, label: date.slice(5), ...vals }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const showcaseFeatured = dataset.projects.filter((p) => p.featured).length
  const showcaseStandard = dataset.projects.length - showcaseFeatured
  const workingCompleted = dataset.workingProjects.filter((w) => w.status === 'Completed').length
  const workingInProgress = dataset.workingProjects.filter((w) => w.status === 'In Progress').length
  const workingMaintained = dataset.workingProjects.filter((w) => w.status === 'Maintained').length
  const publishedProjectsCount =
    dataset.projects.length + dataset.workingProjects.filter((w) => w.isPublic).length

  const projectStatusSlices = [
    { label: 'Showcase Featured', count: showcaseFeatured, tone: '#FFD600' },
    { label: 'Showcase Standard', count: showcaseStandard, tone: '#EAB308' },
    { label: 'Working Completed', count: workingCompleted, tone: '#D4D4D4' },
    { label: 'Working In Progress', count: workingInProgress, tone: '#737373' },
    { label: 'Working Maintained', count: workingMaintained, tone: '#FF3333' },
  ].filter((s) => s.count > 0)

  // Learning Progress Bars (Learner tracks + Admin roadmaps)
  const learningTrackBars: Array<{
    id: string
    label: string
    source: 'Learner' | 'Admin'
    completed: number
    total: number
    pct: number
  }> = []

  let learnerCompletedTopics = 0
  let learnerTotalTopics = 0
  for (const p of dataset.learnerPaths) {
    const s = computeLearnerPathStats(p)
    learnerCompletedTopics += s.completedTopics
    learnerTotalTopics += s.totalTopics
    learningTrackBars.push({
      id: p.id,
      label: p.title,
      source: 'Learner',
      completed: s.completedTopics,
      total: s.totalTopics,
      pct: s.progressPct,
    })
  }
  for (const rp of dataset.learningPaths) {
    const s = computeLearningPathProgress(rp)
    learningTrackBars.push({
      id: rp.id,
      label: rp.subject,
      source: 'Admin',
      completed: s.completedTopics,
      total: s.totalTopics,
      pct: s.progressPct,
    })
  }

  const overallLearningPct =
    learnerTotalTopics > 0
      ? Math.round((learnerCompletedTopics / learnerTotalTopics) * 100)
      : (() => {
          let c = 0
          let t = 0
          for (const rp of dataset.learningPaths) {
            const s = computeLearningPathProgress(rp)
            c += s.completedTopics
            t += s.totalTopics
          }
          for (const pr of dataset.progressItems) {
            t += 1
            if (pr.status === 'Completed') c += 1
          }
          return t > 0 ? Math.round((c / t) * 100) : null
        })()

  // Goal & Milestone Summary + Historical Trend (strictly from real dates!)
  const watchSummary = selectWatchPrimaryGoal(dataset.learnerGoals, nowMs)
  const milestoneBucketCompleted = watchSummary.completedCount
  const milestoneBucketOverdue = watchSummary.overdueCount
  const milestoneBucketPending = Math.max(
    0,
    watchSummary.pendingCount - watchSummary.overdueCount
  )

  const goalTrendMap = new Map<string, { completed: number; updated: number }>()
  for (const g of dataset.learnerGoals) {
    const dk = (g.updatedAt || g.targetDate || '').slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dk)) continue
    if (!isIsoWithinRange(dk, range, nowMs)) continue
    const cur = goalTrendMap.get(dk) || { completed: 0, updated: 0 }
    cur.updated += 1
    if (g.completed) cur.completed += 1
    goalTrendMap.set(dk, cur)
  }
  const goalHistorySeries = Array.from(goalTrendMap.entries())
    .map(([date, v]) => ({ date, label: date.slice(5), ...v }))
    .sort((a, b) => a.date.localeCompare(b.date))

  // Daily Learning Targets Trend (strictly from real records!)
  const filteredDailyTargets = dataset.learnerDailyTargets.filter((t) =>
    isIsoWithinRange(t.date, range, nowMs)
  )
  const dailyMap = new Map<string, { date: string; completed: number; pending: number }>()
  for (const t of filteredDailyTargets) {
    if (!t.date) continue
    const cur = dailyMap.get(t.date) || { date: t.date, completed: 0, pending: 0 }
    if (t.completed) cur.completed += 1
    else cur.pending += 1
    dailyMap.set(t.date, cur)
  }
  const dailyTargetSeries = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      ...d,
      label: d.date.slice(5),
      total: d.completed + d.pending,
      pct:
        d.completed + d.pending > 0
          ? Math.round((d.completed / (d.completed + d.pending)) * 100)
          : 0,
    }))

  const dailyTargetStats = computeDailyTargetStats(dataset.learnerDailyTargets, todayKey)

  return {
    visitSeries,
    totalVisits,
    filteredMessages,
    unreadMessages,
    inquiryDailySeries,
    totalProjectsCount: dataset.projects.length + dataset.workingProjects.length,
    publishedProjectsCount,
    projectStatusSlices,
    learningTrackBars,
    learnerCompletedTopics,
    learnerTotalTopics,
    overallLearningPct,
    watchSummary,
    milestoneStacked: {
      completed: milestoneBucketCompleted,
      pending: milestoneBucketPending,
      overdue: milestoneBucketOverdue,
      total: dataset.learnerGoals.length,
    },
    goalHistorySeries,
    dailyTargetSeries,
    dailyTargetStats,
  }
}

export function computePivotTableRows(
  dataset: AdminOverviewDataset,
  dimension: PivotDimension,
  options: {
    range: AdminAnalyticsRange
    statusFilter?: string
    trackFilter?: string
    search?: string
  },
  nowMs = Date.now()
): PivotRow[] {
  const { range, statusFilter = 'ALL', trackFilter = 'ALL', search = '' } = options
  const rows: Omit<PivotRow, 'pctOfTotal'>[] = []

  if (dimension === 'projects_status') {
    const counts = [
      {
        id: 'ps_feat',
        group: 'Showcase Featured',
        category: 'Showcase',
        status: 'Featured',
        count: dataset.projects.filter((p) => p.featured).length,
        detail: 'Highlighted portfolio showcase builds',
      },
      {
        id: 'ps_std',
        group: 'Showcase Standard',
        category: 'Showcase',
        status: 'Standard',
        count: dataset.projects.filter((p) => !p.featured).length,
        detail: 'Regular showcase catalog entries',
      },
      {
        id: 'ps_w_comp',
        group: 'Working Completed',
        category: 'Working Projects',
        status: 'Completed',
        count: dataset.workingProjects.filter((w) => w.status === 'Completed').length,
        detail: 'Completed landing & product projects',
      },
      {
        id: 'ps_w_prog',
        group: 'Working In Progress',
        category: 'Working Projects',
        status: 'In Progress',
        count: dataset.workingProjects.filter((w) => w.status === 'In Progress').length,
        detail: 'Active engineering builds',
      },
      {
        id: 'ps_w_maint',
        group: 'Working Maintained',
        category: 'Working Projects',
        status: 'Maintained',
        count: dataset.workingProjects.filter((w) => w.status === 'Maintained').length,
        alertTone: false,
        detail: 'Live maintained client/personal products',
      },
    ]
    rows.push(...counts)
  } else if (dimension === 'inquiries_status') {
    const inRange = dataset.messages.filter((m) => isIsoWithinRange(m.createdAt, range, nowMs))
    const unread = inRange.filter((m) => m.status === 'unread').length
    const read = inRange.filter((m) => m.status === 'read').length
    rows.push(
      {
        id: 'inq_unread',
        group: 'Unread Inquiries',
        category: 'Inbox',
        status: 'Unread',
        count: unread,
        alertTone: unread > 0,
        detail: 'Visitor messages awaiting reply',
      },
      {
        id: 'inq_read',
        group: 'Reviewed Inquiries',
        category: 'Inbox',
        status: 'Read',
        count: read,
        detail: 'Previously opened/handled messages',
      }
    )
  } else if (dimension === 'goals_status' || dimension === 'milestones_completion') {
    let completed = 0
    let overdue = 0
    let active = 0
    let noDeadline = 0
    for (const g of dataset.learnerGoals) {
      if (g.updatedAt && !isIsoWithinRange(g.updatedAt, range, nowMs) && !g.targetDate) continue
      const cd = computeGoalCountdown(g.targetDate, g.completed, nowMs)
      if (cd.state === 'completed') completed += 1
      else if (cd.state === 'expired') overdue += 1
      else if (cd.state === 'active') active += 1
      else noDeadline += 1
    }
    rows.push(
      {
        id: 'gm_comp',
        group: 'Completed Milestones',
        category: 'Learner Goals',
        status: 'Completed',
        count: completed,
        detail: 'Achieved learner milestones',
      },
      {
        id: 'gm_act',
        group: 'Active On-Track',
        category: 'Learner Goals',
        status: 'Active',
        count: active,
        detail: 'Milestones with upcoming saved deadlines',
      },
      {
        id: 'gm_over',
        group: 'Overdue Deadlines',
        category: 'Learner Goals',
        status: 'Overdue',
        count: overdue,
        alertTone: overdue > 0,
        detail: 'Pending milestones past saved deadline',
      },
      {
        id: 'gm_none',
        group: 'Open (No Deadline)',
        category: 'Learner Goals',
        status: 'Unscheduled',
        count: noDeadline,
        detail: 'Goals saved without a target date',
      }
    )
  } else if (dimension === 'learning_track') {
    for (const p of dataset.learnerPaths) {
      const kind = inferTrackKind(p)
      if (trackFilter !== 'ALL' && kind !== trackFilter) continue
      const s = computeLearnerPathStats(p)
      rows.push({
        id: `lt_${p.id}`,
        group: p.title,
        category: kind.toUpperCase(),
        status: p.status,
        count: s.totalTopics,
        completedCount: s.completedTopics,
        detail: `${s.completedTopics}/${s.totalTopics} topics (${s.progressPct}%) · ${s.totalModules} modules`,
      })
    }
    for (const rp of dataset.learningPaths) {
      if (trackFilter !== 'ALL' && trackFilter !== 'admin') continue
      const s = computeLearningPathProgress(rp)
      rows.push({
        id: `adm_lt_${rp.id}`,
        group: `${rp.subject} (Admin Roadmap)`,
        category: 'ADMIN',
        status: rp.started ? 'In Progress' : 'Not Started',
        count: s.totalTopics,
        completedCount: s.completedTopics,
        detail: `${s.completedTopics}/${s.totalTopics} topics (${s.progressPct}%)`,
      })
    }
  } else if (dimension === 'daily_targets_completion') {
    const filtered = dataset.learnerDailyTargets.filter((t) => {
      if (!isIsoWithinRange(t.date, range, nowMs)) return false
      if (trackFilter !== 'ALL' && t.track !== trackFilter) return false
      return true
    })
    const todayKey = getTodayDateKey(new Date(nowMs))
    const done = filtered.filter((t) => t.completed).length
    const pendingToday = filtered.filter((t) => !t.completed && t.date >= todayKey).length
    const overduePending = filtered.filter((t) => !t.completed && t.date < todayKey).length
    rows.push(
      {
        id: 'dt_done',
        group: 'Completed Daily Targets',
        category: 'Daily Execution',
        status: 'Completed',
        count: done,
        detail: 'Finished targets in selected window',
      },
      {
        id: 'dt_today',
        group: 'Pending (Today / Upcoming)',
        category: 'Daily Execution',
        status: 'Pending',
        count: pendingToday,
        detail: 'Scheduled open daily targets',
      },
      {
        id: 'dt_over',
        group: 'Overdue Pending Targets',
        category: 'Daily Execution',
        status: 'Overdue',
        count: overduePending,
        alertTone: overduePending > 0,
        detail: 'Previous-day incomplete targets',
      }
    )
  }

  const q = search.trim().toLowerCase()
  const filteredRows = rows.filter((r) => {
    if (statusFilter !== 'ALL' && r.status.toLowerCase() !== statusFilter.toLowerCase()) {
      return false
    }
    if (q) {
      const hit =
        r.group.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q)
      if (!hit) return false
    }
    return true
  })

  const grandTotal = filteredRows.reduce((s, r) => s + r.count, 0)
  return filteredRows.map((r) => ({
    ...r,
    pctOfTotal: grandTotal > 0 ? Math.round((r.count / grandTotal) * 100) : 0,
  }))
}
