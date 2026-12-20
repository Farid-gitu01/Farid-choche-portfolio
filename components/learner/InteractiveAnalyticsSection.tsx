'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  computeDetailedAnalyticsData,
  computeLearnerModuleStats,
  computeLearnerPathStats,
  getCsFundamentalsSubjects,
  inferTrackKind,
  type AnalyticsTimeRange,
  type LearnerAssignment,
  type LearnerAttendanceRecord,
  type LearnerDailyTarget,
  type LearnerHistoryEntry,
  type LearnerMilestone,
  type LearnerPath,
  type LearnerProject,
  type LearnerTechnology,
} from '@/lib/learner-data'
import {
  EmptyGuide,
  LEARNER_BTN_SECONDARY,
  LEARNER_CARD_CLASS,
  LEARNER_INPUT_CLASS,
  ProgressBar,
  SectionHeader,
  StatCard,
} from '@/components/learner/LearnerUI'
import type { LearnerTab } from '@/components/learner/LearnerSidebar'
import { BarChart3, CalendarCheck, Filter, RotateCcw } from 'lucide-react'

function SvgDonutChart({
  completed,
  total,
  centerLabel,
  subLabel,
  color = '#B4FF39',
}: {
  completed: number
  total: number
  centerLabel: string
  subLabel: string
  color?: string
}) {
  const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (pct / 100) * circumference

  return (
    <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
      <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90" role="img" aria-label={centerLabel}>
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="10"
        />
        <motion.circle
          cx="56"
          cy="56"
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold text-white">{centerLabel}</span>
        <span className="text-[10px] font-mono text-[#9CA3AF]">{subLabel}</span>
      </div>
    </div>
  )
}

function InteractiveActivitySvgChart({
  buckets,
  metricMode,
  emptyText,
}: {
  buckets: Array<{
    key: string
    label: string
    eventsCount: number
    targetsCompleted: number
    topicsCompleted: number
    minutes: number
  }>
  metricMode: 'events' | 'minutes'
  emptyText: string
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const values = buckets.map((b) => (metricMode === 'minutes' ? b.minutes : b.eventsCount))
  const maxVal = Math.max(1, ...values)
  const hasAny = values.some((v) => v > 0)
  const hoveredBucket = buckets.find((b) => b.key === hoveredKey) ?? null

  if (!hasAny) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-[#9CA3AF]">
        {emptyText}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="h-6 text-xs text-[#D1D5DB] flex items-center justify-between">
        {hoveredBucket ? (
          <span className="font-mono text-[#B4FF39]">
            {hoveredBucket.key}: {hoveredBucket.eventsCount} activity · {hoveredBucket.topicsCompleted}{' '}
            topics · {hoveredBucket.targetsCompleted} targets · {hoveredBucket.minutes}m
          </span>
        ) : (
          <span className="text-[#9CA3AF]">Hover any bar to inspect exact breakdown</span>
        )}
      </div>

      <div className="flex items-end gap-1.5 sm:gap-2 h-36 pt-2 px-1">
        {buckets.map((b) => {
          const val = metricMode === 'minutes' ? b.minutes : b.eventsCount
          const heightPct = val > 0 ? Math.max(8, Math.round((val / maxVal) * 100)) : 0
          const isHovered = hoveredKey === b.key
          return (
            <div
              key={b.key}
              onMouseEnter={() => setHoveredKey(b.key)}
              onMouseLeave={() => setHoveredKey((prev) => (prev === b.key ? null : prev))}
              className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer"
            >
              <span className="text-[10px] font-mono text-[#9CA3AF] truncate">
                {val > 0 ? val : ''}
              </span>
              <div className="w-full max-w-[34px] h-24 rounded-lg bg-[#0A0B0F] border border-white/10 flex items-end overflow-hidden p-0.5">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`w-full rounded-md transition-colors ${
                    isHovered ? 'bg-[#D6FF7D]' : 'bg-[#B4FF39]'
                  }`}
                />
              </div>
              <span className="text-[9px] sm:text-[10px] font-mono text-[#9CA3AF] truncate max-w-full">
                {b.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function InteractiveAnalyticsSection({
  paths,
  dailyTargets,
  assignments,
  projects,
  milestones,
  history,
  attendance,
  onNavigate,
}: {
  paths: LearnerPath[]
  technologies: LearnerTechnology[]
  dailyTargets: LearnerDailyTarget[]
  assignments: LearnerAssignment[]
  projects: LearnerProject[]
  milestones: LearnerMilestone[]
  history: LearnerHistoryEntry[]
  attendance: Record<string, LearnerAttendanceRecord>
  onNavigate: (tab: LearnerTab) => void
}) {
  const [trackFilter, setTrackFilter] = useState<string>('all')
  const [subjectFilter, setSubjectFilter] = useState<string>('all')
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>('30d')
  const [activityMetric, setActivityMetric] = useState<'events' | 'minutes'>('events')
  const [hoveredTrackId, setHoveredTrackId] = useState<string | null>(null)
  const [hoveredSubjectId, setHoveredSubjectId] = useState<string | null>(null)

  const csSubjects = useMemo(() => getCsFundamentalsSubjects(paths), [paths])

  const analytics = useMemo(
    () =>
      computeDetailedAnalyticsData({
        paths,
        dailyTargets,
        assignments,
        history,
        attendance,
        trackFilter,
        subjectFilter,
        timeRange,
      }),
    [paths, dailyTargets, assignments, history, attendance, trackFilter, subjectFilter, timeRange]
  )

  const subjectFilterOptions = useMemo(() => {
    const filteredByTrack =
      trackFilter === 'all' ? paths : paths.filter((p) => inferTrackKind(p) === trackFilter)
    const items = filteredByTrack.map((p) => ({
      id: p.id,
      label: p.subjectName || p.title,
    }))
    if (trackFilter === 'cs_fundamentals' || trackFilter === 'all') {
      for (const s of csSubjects) {
        if (!items.some((i) => i.id === s.pathId)) {
          items.push({ id: s.pathId, label: `CS · ${s.name}` })
        }
      }
    }
    return items
  }, [paths, trackFilter, csSubjects])

  const visiblePathsForModules = useMemo(
    () =>
      paths.filter((p) => {
        if (trackFilter !== 'all' && inferTrackKind(p) !== trackFilter) return false
        if (subjectFilter !== 'all' && p.id !== subjectFilter) return false
        return true
      }),
    [paths, trackFilter, subjectFilter]
  )

  const completedProjects = projects.filter((p) => p.status === 'Completed').length
  const completedMilestones = milestones.filter((m) => m.completed).length

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Interactive Performance Analytics"
        title="Progress & Activity Charts"
        description="Real-time visualizations driven directly by your Firebase topics, attendance calendar, assignments, and study history."
      />

      {/* Interactive Filter Controls */}
      <div className={`${LEARNER_CARD_CLASS} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#B4FF39]" />
            Dynamic Chart Filters
          </span>
          <button
            type="button"
            onClick={() => {
              setTrackFilter('all')
              setSubjectFilter('all')
              setTimeRange('30d')
            }}
            className={LEARNER_BTN_SECONDARY}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-[#9CA3AF] mb-1">Track</label>
            <select
              aria-label="Filter analytics by track"
              value={trackFilter}
              onChange={(e) => {
                setTrackFilter(e.target.value)
                setSubjectFilter('all')
              }}
              className={LEARNER_INPUT_CLASS}
            >
              <option value="all">All Learning Tracks</option>
              <option value="mern">MERN / Full-Stack</option>
              <option value="dsa">DSA with C++</option>
              <option value="cs_fundamentals">Computer Science Fundamentals</option>
              <option value="custom">Custom Tracks</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#9CA3AF] mb-1">
              Subject / Path
            </label>
            <select
              aria-label="Filter analytics by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className={LEARNER_INPUT_CLASS}
            >
              <option value="all">All Subjects &amp; Paths</option>
              {subjectFilterOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#9CA3AF] mb-1">
              Time Window
            </label>
            <select
              aria-label="Filter analytics time window"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as AnalyticsTimeRange)}
              className={LEARNER_INPUT_CLASS}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="all">All Recorded History</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#9CA3AF] mb-1">
              Activity Metric
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-[#0A0B0F] p-1 rounded-xl border border-white/15">
              <button
                type="button"
                onClick={() => setActivityMetric('events')}
                className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activityMetric === 'events'
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                Events
              </button>
              <button
                type="button"
                onClick={() => setActivityMetric('minutes')}
                className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activityMetric === 'minutes'
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                Minutes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Filtered Completion"
          value={`${analytics.overallPct}%`}
          sublabel={`${analytics.overallCompleted}/${analytics.overallTotal} topics completed`}
          accent
          progressPct={analytics.overallPct}
        />
        <StatCard
          label="Attendance Rate"
          value={`${analytics.attendanceStats.monthlyPct}%`}
          sublabel={`${analytics.attendanceStats.currentStreak}d streak · ${analytics.attendanceStats.totalAttended} days total`}
        />
        <StatCard
          label="Assignments Rate"
          value={`${analytics.assignmentStats.pct}%`}
          sublabel={`${analytics.assignmentStats.completed}/${analytics.assignmentStats.total} done`}
        />
        <StatCard
          label="Projects & Milestones"
          value={`${completedProjects}/${projects.length}`}
          sublabel={`${completedMilestones}/${milestones.length} goals achieved`}
        />
      </div>

      {/* Row 1: Overall Learning Progress Donut + Topic Completion Statistics + Assignment Completion Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart 1: Overall Learning Progress */}
        <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
          <div>
            <h3 className="text-base font-bold text-white">1. Overall Learning Progress</h3>
            <p className="text-xs text-[#9CA3AF]">
              Completed vs pending topics in active filter
            </p>
          </div>
          {analytics.overallTotal === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-[#9CA3AF]">
              No topics imported for this selection yet.
            </div>
          ) : (
            <>
              <SvgDonutChart
                completed={analytics.overallCompleted}
                total={analytics.overallTotal}
                centerLabel={`${analytics.overallPct}%`}
                subLabel={`${analytics.overallCompleted}/${analytics.overallTotal}`}
              />
              <div className="grid grid-cols-2 gap-2 text-xs text-center">
                <div className="rounded-lg bg-[#0A0B0F] border border-white/10 p-2">
                  <p className="text-[#9CA3AF]">Completed</p>
                  <p className="font-bold text-[#B4FF39]">{analytics.overallCompleted}</p>
                </div>
                <div className="rounded-lg bg-[#0A0B0F] border border-white/10 p-2">
                  <p className="text-[#9CA3AF]">Pending</p>
                  <p className="font-bold text-white">{analytics.overallPending}</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Chart 7: Topic Completion Statistics */}
        <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
          <div>
            <h3 className="text-base font-bold text-white">7. Topic Completion Statistics</h3>
            <p className="text-xs text-[#9CA3AF]">Completion, task depth, and study notes</p>
          </div>
          {analytics.overallTotal === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-[#9CA3AF]">
              Complete or annotate topics to view topic statistics.
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              {[
                {
                  label: 'Completed Topics',
                  count: analytics.overallCompleted,
                  total: analytics.overallTotal,
                  color: 'bg-[#B4FF39]',
                },
                {
                  label: 'Pending Topics',
                  count: analytics.overallPending,
                  total: analytics.overallTotal,
                  color: 'bg-white/35',
                },
                {
                  label: 'Topics with Sub-Tasks',
                  count: analytics.topicsWithTasks,
                  total: analytics.overallTotal,
                  color: 'bg-sky-400',
                },
                {
                  label: 'Completed with Notes',
                  count: analytics.topicsCompletedWithNotes,
                  total: Math.max(1, analytics.overallCompleted),
                  color: 'bg-emerald-400',
                },
              ].map((row) => {
                const pct = row.total > 0 ? Math.round((row.count / row.total) * 100) : 0
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#D1D5DB]">{row.label}</span>
                      <span className="font-mono text-white">
                        {row.count}/{row.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0A0B0F] border border-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5 }}
                        className={`h-full ${row.color}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Chart 9: Assignment Completion Statistics */}
        <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">9. Assignment Statistics</h3>
              <p className="text-xs text-[#9CA3AF]">
                Track assignments + coding practice status
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="text-xs text-[#B4FF39] hover:underline cursor-pointer"
            >
              Open →
            </button>
          </div>
          {analytics.assignmentStats.total === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-[#9CA3AF]">
              No assignments recorded for this filter yet.
            </div>
          ) : (
            <>
              <SvgDonutChart
                completed={analytics.assignmentStats.completed}
                total={analytics.assignmentStats.total}
                centerLabel={`${analytics.assignmentStats.pct}%`}
                subLabel={`${analytics.assignmentStats.completed}/${analytics.assignmentStats.total}`}
                color="#FBBF24"
              />
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-lg bg-[#0A0B0F] border border-white/10 p-2">
                  <p className="text-[#9CA3AF]">Done</p>
                  <p className="font-bold text-amber-300">
                    {analytics.assignmentStats.completed}
                  </p>
                </div>
                <div className="rounded-lg bg-[#0A0B0F] border border-white/10 p-2">
                  <p className="text-[#9CA3AF]">Active</p>
                  <p className="font-bold text-sky-300">
                    {analytics.assignmentStats.inProgress}
                  </p>
                </div>
                <div className="rounded-lg bg-[#0A0B0F] border border-white/10 p-2">
                  <p className="text-[#9CA3AF]">Pending</p>
                  <p className="font-bold text-white">{analytics.assignmentStats.pending}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Row 2: Track-wise Completion + Subject-wise Completion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 2: Track-wise Completion */}
        <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">2. Track-wise Completion</h3>
              <p className="text-xs text-[#9CA3AF]">
                Click any track bar to filter analytics by that track
              </p>
            </div>
            {hoveredTrackId && (
              <span className="text-[11px] font-mono text-[#B4FF39]">
                {analytics.trackBars.find((t) => t.id === hoveredTrackId)?.completed}/
                {analytics.trackBars.find((t) => t.id === hoveredTrackId)?.total} topics
              </span>
            )}
          </div>
          {analytics.trackBars.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-[#9CA3AF]">
              No tracks imported yet.
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.trackBars.map((t) => {
                const isSelected = trackFilter === t.trackKind
                return (
                  <button
                    key={t.id}
                    type="button"
                    onMouseEnter={() => setHoveredTrackId(t.id)}
                    onMouseLeave={() => setHoveredTrackId(null)}
                    onClick={() =>
                      setTrackFilter((prev) => (prev === t.trackKind ? 'all' : t.trackKind))
                    }
                    className={`w-full text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#B4FF39] bg-[#B4FF39]/10'
                        : 'border-white/10 bg-[#0A0B0F] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-white">
                        {t.label}{' '}
                        <span className="text-[#9CA3AF] font-normal">
                          ({t.modulesCount} modules)
                        </span>
                      </span>
                      <span className="font-mono text-[#B4FF39]">
                        {t.completed}/{t.total} ({t.pct}%)
                      </span>
                    </div>
                    <ProgressBar pct={t.pct} height="h-2" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Chart 3: Subject-wise Completion */}
        <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">3. Subject-wise Completion</h3>
              <p className="text-xs text-[#9CA3AF]">
                Click a subject or path bar to focus charts on it
              </p>
            </div>
            {hoveredSubjectId && (
              <span className="text-[11px] font-mono text-[#B4FF39]">
                {analytics.subjectBars.find((s) => s.id === hoveredSubjectId)?.modulesCount} modules
              </span>
            )}
          </div>
          {analytics.subjectBars.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-[#9CA3AF]">
              No subjects found for this filter.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {analytics.subjectBars.map((sub) => {
                const isSelected = subjectFilter === sub.id
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onMouseEnter={() => setHoveredSubjectId(sub.id)}
                    onMouseLeave={() => setHoveredSubjectId(null)}
                    onClick={() =>
                      setSubjectFilter((prev) => (prev === sub.id ? 'all' : sub.id))
                    }
                    className={`w-full text-left rounded-xl border p-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#B4FF39] bg-[#B4FF39]/10'
                        : 'border-white/10 bg-[#0A0B0F] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className="font-semibold text-white truncate">{sub.label}</span>
                      <span className="font-mono text-[#B4FF39] shrink-0">
                        {sub.total > 0
                          ? `${sub.completed}/${sub.total} (${sub.pct}%)`
                          : 'Not imported'}
                      </span>
                    </div>
                    <ProgressBar pct={sub.pct} height="h-1.5" />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Daily, Weekly & Monthly Study Activity Charts (4, 5, 6) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={LEARNER_CARD_CLASS}>
          <h3 className="text-base font-bold text-white">4. Daily Study Activity</h3>
          <p className="text-xs text-[#9CA3AF] mb-2">
            Recent days ({timeRange === '7d' ? '7d' : timeRange === '30d' ? '14d' : '30d'})
          </p>
          <InteractiveActivitySvgChart
            buckets={analytics.dailyActivity}
            metricMode={activityMetric}
            emptyText="No study sessions, topic completions, or attendance logged in this daily window yet."
          />
        </div>

        <div className={LEARNER_CARD_CLASS}>
          <h3 className="text-base font-bold text-white">5. Weekly Study Activity</h3>
          <p className="text-xs text-[#9CA3AF] mb-2">Past 8 weeks rollup</p>
          <InteractiveActivitySvgChart
            buckets={analytics.weeklyActivity}
            metricMode={activityMetric}
            emptyText="No weekly study activity recorded yet."
          />
        </div>

        <div className={LEARNER_CARD_CLASS}>
          <h3 className="text-base font-bold text-white">6. Monthly Study Activity</h3>
          <p className="text-xs text-[#9CA3AF] mb-2">Past 6 months trend</p>
          <InteractiveActivitySvgChart
            buckets={analytics.monthlyActivity}
            metricMode={activityMetric}
            emptyText="No monthly study activity recorded yet."
          />
        </div>
      </div>

      {/* Row 4: Chart 8 — Attendance Statistics */}
      <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[#B4FF39]" />
              8. Attendance Statistics
            </h3>
            <p className="text-xs text-[#9CA3AF]">
              6-month attendance breakdown (attended vs missed days, excluding future dates)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className={LEARNER_BTN_SECONDARY}
          >
            Manage Attendance on Overview →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl bg-[#0A0B0F] border border-white/10 p-3">
            <p className="text-[#9CA3AF]">This Month</p>
            <p className="text-lg font-bold text-[#B4FF39]">
              {analytics.attendanceStats.monthlyPct}%
            </p>
          </div>
          <div className="rounded-xl bg-[#0A0B0F] border border-white/10 p-3">
            <p className="text-[#9CA3AF]">Total Attended</p>
            <p className="text-lg font-bold text-white">
              {analytics.attendanceStats.totalAttended}d
            </p>
          </div>
          <div className="rounded-xl bg-[#0A0B0F] border border-white/10 p-3">
            <p className="text-[#9CA3AF]">Current Streak</p>
            <p className="text-lg font-bold text-white">
              {analytics.attendanceStats.currentStreak}d
            </p>
          </div>
          <div className="rounded-xl bg-[#0A0B0F] border border-white/10 p-3">
            <p className="text-[#9CA3AF]">Longest Streak</p>
            <p className="text-lg font-bold text-white">
              {analytics.attendanceStats.longestStreak}d
            </p>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
          {analytics.attendanceStats.monthlyBreakdown.map((m) => (
            <div key={m.monthKey} className="flex flex-col items-center gap-1 h-full justify-end">
              <span className="text-[10px] font-mono text-[#9CA3AF]">
                {m.attended > 0 ? `${m.pct}%` : '0%'}
              </span>
              <div className="w-full max-w-[42px] h-16 rounded-lg bg-[#0A0B0F] border border-white/10 flex items-end overflow-hidden">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${m.pct}%` }}
                  transition={{ duration: 0.45 }}
                  className="w-full bg-[#B4FF39]"
                />
              </div>
              <span className="text-[10px] font-mono text-[#9CA3AF]">{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filtered Module Progress Cards */}
      {visiblePathsForModules.length === 0 ? (
        <EmptyGuide
          title="No matching curriculum paths for current filter"
          instruction="Reset filters above or import a syllabus JSON into MERN, DSA, or Computer Science Fundamentals."
        />
      ) : (
        <div className="space-y-4">
          {visiblePathsForModules.map((p) => {
            const pStats = computeLearnerPathStats(p)
            const mods = Object.values(p.modules || {}).sort((a, b) => a.order - b.order)
            return (
              <div key={p.id} className={`${LEARNER_CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#B4FF39]" />
                      {p.subjectName ? `${p.parentTrackTitle || 'Track'} — ${p.subjectName}` : p.title}
                    </h3>
                    <p className="text-xs text-[#9CA3AF]">
                      {pStats.completedTopics} completed · {pStats.pendingTopics} pending ·{' '}
                      {pStats.totalModules} modules
                    </p>
                  </div>
                  <span className="text-lg font-mono font-bold text-[#B4FF39]">
                    {pStats.progressPct}%
                  </span>
                </div>
                <ProgressBar pct={pStats.progressPct} height="h-2" />

                {mods.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {mods.map((m) => {
                      const ms = computeLearnerModuleStats(m)
                      return (
                        <div
                          key={m.id}
                          className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3 space-y-1.5"
                        >
                          <div className="flex justify-between gap-2 text-xs">
                            <span className="font-semibold text-white truncate">{m.title}</span>
                            <span className="font-mono text-[#B4FF39] shrink-0">
                              {ms.progressPct}%
                            </span>
                          </div>
                          <ProgressBar pct={ms.progressPct} height="h-1.5" />
                          <p className="text-[11px] text-[#9CA3AF]">
                            {ms.completedTopics}/{ms.totalTopics} topics
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
