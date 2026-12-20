'use client'

import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ADMIN_CARD_CLASS } from '@/components/admin/AdminUI'
import {
  computeLearningPathProgress,
  type LearningPathEntry,
  type ProgressEntry,
  type SocialAccountEntry,
  type SocialPostEntry,
  type TechStackEntry,
  type WorkingProjectItem,
} from '@/lib/growth-data'
import type { ProjectItem, SkillItem } from '@/lib/portfolio-data'
import { Activity, FolderKanban, Mail, TrendingUp } from 'lucide-react'

export interface ContactMessageRecord {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
  status: 'unread' | 'read'
}

interface AnalyticsChartsProps {
  projects: ProjectItem[]
  skills: SkillItem[]
  workingProjects: WorkingProjectItem[]
  progressItems: ProgressEntry[]
  learningPaths: LearningPathEntry[]
  techStackItems: TechStackEntry[]
  socialAccounts: SocialAccountEntry[]
  socialPosts: SocialPostEntry[]
  messages: ContactMessageRecord[]
  analyticsRaw: unknown
  demoMode?: boolean
}

type DateRange = '7d' | '30d' | '90d' | 'all'

function parseVisitSeries(raw: unknown): { date: string; visits: number }[] {
  if (!raw || typeof raw !== 'object') return []
  const obj = raw as Record<string, unknown>
  const daily = obj.daily && typeof obj.daily === 'object' ? (obj.daily as Record<string, unknown>) : obj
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

function isWithinRange(isoDate: string, range: DateRange): boolean {
  if (range === 'all' || !isoDate) return true
  const ts = Date.parse(isoDate)
  if (Number.isNaN(ts)) return false
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  return ts >= cutoff
}

function EmptyAnalyticsState({ message = 'No analytics data available yet.' }: { message?: string }) {
  return (
    <div className="h-44 rounded-xl border border-dashed border-white/10 bg-[#0A0B0F]/60 flex items-center justify-center px-4 text-center">
      <p className="text-sm text-[#9CA3AF]">{message}</p>
    </div>
  )
}

export default function AnalyticsCharts({
  projects,
  skills,
  workingProjects,
  progressItems,
  learningPaths,
  techStackItems,
  socialAccounts,
  socialPosts,
  messages,
  analyticsRaw,
  demoMode = false,
}: AnalyticsChartsProps) {
  const prefersReducedMotion = useReducedMotion()
  const [dateRange, setDateRange] = useState<DateRange>('30d')

  const visitSeries = useMemo(
    () => parseVisitSeries(analyticsRaw).filter((d) => isWithinRange(d.date, dateRange)),
    [analyticsRaw, dateRange]
  )

  const totalVisits = useMemo(
    () => visitSeries.reduce((sum, item) => sum + item.visits, 0),
    [visitSeries]
  )

  const filteredMessages = useMemo(
    () => messages.filter((m) => isWithinRange(m.createdAt, dateRange)),
    [messages, dateRange]
  )

  const messagesByDay = useMemo(() => {
    const counts = new Map<string, number>()
    for (const msg of filteredMessages) {
      const day = (msg.createdAt || '').slice(0, 10)
      if (!day) continue
      counts.set(day, (counts.get(day) || 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [filteredMessages])

  const learningStats = useMemo(() => {
    let completed = 0
    let inProgress = 0
    let notStarted = 0

    for (const p of progressItems) {
      if (p.status === 'Completed') completed += 1
      else if (p.status === 'Not Started') notStarted += 1
      else inProgress += 1
    }

    for (const path of learningPaths) {
      const s = computeLearningPathProgress(path)
      completed += s.completedTopics
      inProgress += Math.max(0, s.totalTopics - s.completedTopics)
    }

    const total = completed + inProgress + notStarted
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : null
    return { completed, inProgress, notStarted, total, completionPct }
  }, [progressItems, learningPaths])

  const categoryBars = useMemo(() => {
    const entries: { label: string; count: number }[] = [
      { label: 'Projects', count: projects.length },
      { label: 'Working', count: workingProjects.length },
      { label: 'Skills', count: skills.length },
      { label: 'Tech Stack', count: techStackItems.length },
      { label: 'Goals', count: progressItems.length },
      { label: 'Roadmaps', count: learningPaths.length },
    ]
    const total = entries.reduce((sum, e) => sum + e.count, 0)
    return { entries, total, max: Math.max(1, ...entries.map((e) => e.count)) }
  }, [
    projects.length,
    workingProjects.length,
    skills.length,
    techStackItems.length,
    progressItems.length,
    learningPaths.length,
  ])

  // Line chart source: real visit series if present, otherwise real message trend if present
  const linePoints = useMemo(() => {
    if (visitSeries.length > 0) {
      return {
        mode: 'visits' as const,
        data: visitSeries.map((d) => ({ label: d.date.slice(5), value: d.visits })),
      }
    }
    if (messagesByDay.length > 0) {
      return {
        mode: 'messages' as const,
        data: messagesByDay.map((d) => ({ label: d.date.slice(5), value: d.count })),
      }
    }
    return { mode: 'empty' as const, data: [] as { label: string; value: number }[] }
  }, [visitSeries, messagesByDay])

  return (
    <div className="space-y-6">
      {/* Header + Date Range Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Analytics &amp; Telemetry
          </h2>
          <p className="text-sm text-[#9CA3AF]">
            {demoMode
              ? 'Previewing isolated temporary demo data. Real Firebase records are untouched.'
              : 'Live metrics derived strictly from stored Firebase records. Zero fabricated stats.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-[#12141C] p-1">
          {(
            [
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: '90d', label: '90D' },
              { id: 'all', label: 'All' },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setDateRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                dateRange === r.id
                  ? 'bg-[#B4FF39] text-[#0A0B0F]'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={ADMIN_CARD_CLASS}>
          <div className="flex items-center justify-between text-[#B4FF39] mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Portfolio Visits</span>
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white">
            {visitSeries.length > 0 ? totalVisits.toLocaleString() : '—'}
          </p>
          <p className="text-xs text-[#9CA3AF] mt-1">
            {visitSeries.length > 0
              ? `${visitSeries.length} recorded days`
              : 'No visit data recorded'}
          </p>
        </div>

        <div className={ADMIN_CARD_CLASS}>
          <div className="flex items-center justify-between text-[#B4FF39] mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Contact Messages</span>
            <Mail className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white">{filteredMessages.length}</p>
          <p className="text-xs text-[#9CA3AF] mt-1">
            {messages.filter((m) => m.status === 'unread').length} unread total
          </p>
        </div>

        <div className={ADMIN_CARD_CLASS}>
          <div className="flex items-center justify-between text-[#B4FF39] mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Published Projects</span>
            <FolderKanban className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white">
            {projects.length + workingProjects.length}
          </p>
          <p className="text-xs text-[#9CA3AF] mt-1">
            {projects.length} portfolio · {workingProjects.length} working
          </p>
        </div>

        <div className={ADMIN_CARD_CLASS}>
          <div className="flex items-center justify-between text-[#B4FF39] mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Learning Completion</span>
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white">
            {learningStats.completionPct !== null ? `${learningStats.completionPct}%` : '—'}
          </p>
          <p className="text-xs text-[#9CA3AF] mt-1">
            {learningStats.total > 0
              ? `${learningStats.completed}/${learningStats.total} tracked units`
              : 'No learning items yet'}
          </p>
        </div>
      </div>

      {/* Charts Row: Line Chart & Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className={ADMIN_CARD_CLASS}>
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">
              {linePoints.mode === 'messages'
                ? 'Contact Message Activity'
                : 'Visitor & Traffic Trends'}
            </h3>
            <p className="text-xs text-[#9CA3AF]">
              {linePoints.mode === 'empty'
                ? 'Waiting for real visit or inquiry records'
                : `Showing ${linePoints.data.length} active date buckets`}
            </p>
          </div>

          {linePoints.mode === 'empty' ? (
            <EmptyAnalyticsState />
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 420 175"
                className="w-full h-44"
                role="img"
                aria-label="Trend line chart"
              >
                <line x1="28" y1="145" x2="405" y2="145" stroke="rgba(255,255,255,0.12)" />
                <line x1="28" y1="20" x2="28" y2="145" stroke="rgba(255,255,255,0.12)" />
                {(() => {
                  const maxVal = Math.max(1, ...linePoints.data.map((d) => d.value))
                  const step =
                    linePoints.data.length > 1 ? 360 / (linePoints.data.length - 1) : 0
                  const coords = linePoints.data.map((d, i) => {
                    const x = linePoints.data.length > 1 ? 36 + i * step : 210
                    const y = 140 - (d.value / maxVal) * 110
                    return { ...d, x, y }
                  })
                  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ')
                  return (
                    <>
                      {coords.length > 1 && (
                        <motion.polyline
                          key={`ac-line-${dateRange}-${demoMode ? 'd' : 'r'}`}
                          fill="none"
                          stroke="#B4FF39"
                          strokeWidth="2.5"
                          points={polyline}
                          initial={prefersReducedMotion ? false : { pathLength: 0.15, opacity: 0.4 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.5 }}
                        />
                      )}
                      {coords.map((c, idx) => (
                        <g key={`${c.label}-${idx}`}>
                          <circle cx={c.x} cy={c.y} r="4.5" fill="#B4FF39">
                            <title>{`${c.label}: ${c.value}`}</title>
                          </circle>
                          <text
                            x={c.x}
                            y="163"
                            textAnchor="middle"
                            fontSize="9"
                            fill="#9CA3AF"
                          >
                            {c.label}
                          </text>
                        </g>
                      ))}
                    </>
                  )
                })()}
              </svg>
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div className={ADMIN_CARD_CLASS}>
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Content &amp; Portfolio Inventory</h3>
            <p className="text-xs text-[#9CA3AF]">Real record counts by CMS module</p>
          </div>

          {categoryBars.total === 0 ? (
            <EmptyAnalyticsState />
          ) : (
            <svg
              viewBox="0 0 420 175"
              className="w-full h-44"
              role="img"
              aria-label="Inventory bar chart"
            >
              <line x1="20" y1="140" x2="405" y2="140" stroke="rgba(255,255,255,0.12)" />
              {categoryBars.entries.map((bar, idx) => {
                const barWidth = 34
                const x = 32 + idx * 62
                const barHeight = (bar.count / categoryBars.max) * 105
                const y = 140 - barHeight
                return (
                  <g key={bar.label}>
                    <motion.rect
                      key={`${bar.label}-${bar.count}-${demoMode ? 'd' : 'r'}`}
                      x={x}
                      width={barWidth}
                      rx="6"
                      fill={bar.count > 0 ? '#B4FF39' : 'rgba(255,255,255,0.12)'}
                      initial={prefersReducedMotion ? { y, height: Math.max(2, barHeight) } : { y: 140, height: 2 }}
                      animate={{ y, height: Math.max(2, barHeight) }}
                      transition={{ duration: 0.4, delay: idx * 0.04 }}
                    >
                      <title>{`${bar.label}: ${bar.count}`}</title>
                    </motion.rect>
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#F5F7FA"
                    >
                      {bar.count}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="158"
                      textAnchor="middle"
                      fontSize="9"
                      fill="#9CA3AF"
                    >
                      {bar.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Donut Chart & Progress / Social Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div className={ADMIN_CARD_CLASS}>
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Learning &amp; Task Completion</h3>
            <p className="text-xs text-[#9CA3AF]">
              Distribution across milestones and learning path topics
            </p>
          </div>

          {learningStats.total === 0 ? (
            <EmptyAnalyticsState />
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
              <svg viewBox="0 0 120 120" className="w-36 h-36 shrink-0" role="img" aria-label="Completion donut chart">
                {(() => {
                  const r = 44
                  const c = 2 * Math.PI * r
                  const compLen = (learningStats.completed / learningStats.total) * c
                  const progLen = (learningStats.inProgress / learningStats.total) * c
                  return (
                    <>
                      <circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="12"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="12"
                        strokeDasharray={`${progLen} ${c}`}
                        strokeDashoffset={-compLen}
                        transform="rotate(-90 60 60)"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="none"
                        stroke="#B4FF39"
                        strokeWidth="12"
                        strokeDasharray={`${compLen} ${c}`}
                        transform="rotate(-90 60 60)"
                      />
                      <text
                        x="60"
                        y="64"
                        textAnchor="middle"
                        fontSize="16"
                        fontWeight="bold"
                        fill="#FFFFFF"
                      >
                        {learningStats.completionPct}%
                      </text>
                    </>
                  )
                })()}
              </svg>

              <div className="space-y-2.5 text-sm w-full">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[#D1D5DB]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#B4FF39]" />
                    Completed
                  </span>
                  <span className="font-mono font-bold text-white">{learningStats.completed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[#D1D5DB]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                    In Progress
                  </span>
                  <span className="font-mono font-bold text-white">{learningStats.inProgress}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[#D1D5DB]">
                    <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
                    Not Started
                  </span>
                  <span className="font-mono font-bold text-white">{learningStats.notStarted}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Social & Roadmap Progress Bars */}
        <div className={ADMIN_CARD_CLASS}>
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">
              Social Media &amp; Roadmap Summary
            </h3>
            <p className="text-xs text-[#9CA3AF]">
              Recorded social accounts, planned posts, and roadmap bars
            </p>
          </div>

          {socialAccounts.length === 0 && socialPosts.length === 0 && learningPaths.length === 0 ? (
            <EmptyAnalyticsState />
          ) : (
            <div className="space-y-4">
              {socialAccounts.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3">
                    <p className="text-xs text-[#9CA3AF]">Social Accounts</p>
                    <p className="text-lg font-bold text-white">{socialAccounts.length}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3">
                    <p className="text-xs text-[#9CA3AF]">Content Items</p>
                    <p className="text-lg font-bold text-[#B4FF39]">{socialPosts.length}</p>
                  </div>
                </div>
              )}

              {learningPaths.slice(0, 3).map((path) => {
                const s = computeLearningPathProgress(path)
                return (
                  <div key={path.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-white font-medium truncate">{path.subject}</span>
                      <span className="font-mono text-[#B4FF39]">{s.progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#B4FF39]"
                        style={{ width: `${s.progressPct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
