'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  Layers,
  Mail,
  Mic,
  Share2,
  Sparkles,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import { computeLearningPathProgress } from '@/lib/growth-data'
import {
  buildRealActivityFeed,
  type AdminActivityEvent,
  type AdminOverviewDataset,
} from '@/lib/admin-demo-data'
import type { ContactMessageRecord } from '@/components/admin/AnalyticsCharts'

type OverviewRange = '7d' | '30d' | 'all'
type TrendMetricMode = 'visits' | 'messages'

interface AdminOverviewProps {
  dataset: AdminOverviewDataset
  demoMode: boolean
  onToggleDemoMode: () => void
  onSelectTab: (tabId: string) => void
}

function parseVisitSeries(raw: unknown): { date: string; visits: number }[] {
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

function isWithinRange(isoDate: string, range: OverviewRange): boolean {
  if (range === 'all' || !isoDate) return true
  const ts = Date.parse(isoDate)
  if (Number.isNaN(ts)) return false
  const days = range === '7d' ? 7 : 30
  return ts >= Date.now() - days * 24 * 60 * 60 * 1000
}

function formatShortDate(iso: string): string {
  if (!iso) return 'Recent'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const prefersReducedMotion = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const latestRef = useRef(value)

  useEffect(() => {
    if (prefersReducedMotion) {
      latestRef.current = value
      return
    }
    const start = latestRef.current
    const diff = value - start
    if (diff === 0) return

    const duration = 420
    const startTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - elapsed, 3)
      const next = Math.round(start + diff * eased)
      latestRef.current = next
      setDisplay(next)
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value, prefersReducedMotion])

  const shown = prefersReducedMotion ? value : display
  return (
    <span className="tabular-nums">
      {shown.toLocaleString()}
      {suffix}
    </span>
  )
}

function ActivityKindBadge({ kind }: { kind: AdminActivityEvent['kind'] }) {
  const styles: Record<AdminActivityEvent['kind'], { label: string; cls: string }> = {
    inquiry: {
      label: 'Inquiry',
      cls: 'bg-[#B4FF39]/15 text-[#B4FF39] border-[#B4FF39]/30',
    },
    project: {
      label: 'Project',
      cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    },
    learning: {
      label: 'Learning',
      cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    },
    social: {
      label: 'Social',
      cls: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    },
    skill: {
      label: 'Skill',
      cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
  }
  const cfg = styles[kind]
  return (
    <span
      className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  )
}

export default function AdminOverview({
  dataset,
  demoMode,
  onToggleDemoMode,
  onSelectTab,
}: AdminOverviewProps) {
  const prefersReducedMotion = useReducedMotion()
  const [range, setRange] = useState<OverviewRange>('30d')
  const [trendMode, setTrendMode] = useState<TrendMetricMode>('visits')
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null)
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null)
  const [expandedMsgId, setExpandedMsgId] = useState<string | null>(null)

  const {
    projects,
    workingProjects,
    skills,
    techStackItems,
    progressItems,
    learningPaths,
    englishRecordings,
    socialAccounts,
    socialPosts,
    messages,
    analyticsRaw,
    activityFeed,
  } = dataset

  const visitSeries = useMemo(
    () => parseVisitSeries(analyticsRaw).filter((d) => isWithinRange(d.date, range)),
    [analyticsRaw, range]
  )

  const totalVisits = useMemo(
    () => visitSeries.reduce((sum, item) => sum + item.visits, 0),
    [visitSeries]
  )

  const filteredMessages = useMemo(
    () => messages.filter((m) => isWithinRange(m.createdAt, range)),
    [messages, range]
  )

  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => m.status === 'unread').length,
    [messages]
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

  const activeTrendSeries = useMemo(() => {
    if (trendMode === 'visits') {
      return visitSeries.map((d) => ({
        date: d.date,
        label: d.date.slice(5),
        value: d.visits,
      }))
    }
    return messagesByDay.map((d) => ({
      date: d.date,
      label: d.date.slice(5),
      value: d.count,
    }))
  }, [trendMode, visitSeries, messagesByDay])

  const learningSummary = useMemo(() => {
    let completed = 0
    let total = 0

    for (const item of progressItems) {
      total += 1
      if (item.status === 'Completed') completed += 1
    }

    const pathSummaries = learningPaths.map((p) => {
      const calc = computeLearningPathProgress(p)
      return { id: p.id, subject: p.subject, difficulty: p.difficulty, ...calc }
    })

    for (const s of pathSummaries) {
      completed += s.completedTopics
      total += s.totalTopics
    }

    const pct = total > 0 ? Math.round((completed / total) * 100) : 0
    return { completed, total, pct, pathSummaries }
  }, [progressItems, learningPaths])

  const inventoryBars = useMemo(() => {
    const items = [
      { label: 'Projects', count: projects.length, tab: 'projects' },
      { label: 'Working', count: workingProjects.length, tab: 'working-projects' },
      { label: 'Skills', count: skills.length, tab: 'skills' },
      { label: 'Tech', count: techStackItems.length, tab: 'tech-stack' },
      { label: 'Goals', count: progressItems.length, tab: 'learning-management' },
      { label: 'Paths', count: learningPaths.length, tab: 'learning-management' },
      { label: 'Social', count: socialPosts.length + socialAccounts.length, tab: 'social-media' },
    ]
    const total = items.reduce((sum, item) => sum + item.count, 0)
    const max = Math.max(1, ...items.map((item) => item.count))
    return { items, total, max }
  }, [
    projects.length,
    workingProjects.length,
    skills.length,
    techStackItems.length,
    progressItems.length,
    learningPaths.length,
    socialPosts.length,
    socialAccounts.length,
  ])

  const resolvedActivity = useMemo(() => {
    if (demoMode && activityFeed.length > 0) return activityFeed
    return buildRealActivityFeed({
      messages,
      progressItems,
      workingProjects,
      socialPosts,
      techStackItems,
    })
  }, [demoMode, activityFeed, messages, progressItems, workingProjects, socialPosts, techStackItems])

  const totalPortfolioRecords =
    projects.length +
    workingProjects.length +
    skills.length +
    techStackItems.length +
    messages.length +
    progressItems.length +
    learningPaths.length

  const cardMotionProps = (index: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.25, delay: index * 0.04 },
          whileHover: { y: -2 },
        }

  const featuredSpotlight = useMemo(() => {
    const showcaseCards = projects.slice(0, 3).map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.featured ? 'Featured Showcase' : 'Portfolio Project',
      technologies: p.technologies.slice(0, 3),
      tab: 'projects',
    }))
    const workingCards = workingProjects.slice(0, 2).map((w) => ({
      id: w.id,
      title: w.title,
      subtitle: w.status,
      technologies: w.technologies.slice(0, 3),
      tab: 'working-projects',
    }))
    return [...showcaseCards, ...workingCards].slice(0, 4)
  }, [projects, workingProjects])

  const quickActions = [
    { label: 'Profile CMS', tab: 'profile', icon: User },
    { label: 'Add Project', tab: 'projects', icon: FolderKanban },
    { label: 'Working Builds', tab: 'working-projects', icon: Layers },
    { label: 'Tech Stack', tab: 'tech-stack', icon: Cpu },
    { label: 'Learning Hub', tab: 'learning-management', icon: BookOpen },
    { label: 'English Practice', tab: 'english-practice', icon: Mic },
    { label: 'Social Media', tab: 'social-media', icon: Share2 },
  ]

  return (
    <div className="space-y-6">
      {/* Header & Interactive Mode Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-bold text-white tracking-tight">Command Overview</h2>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border transition-colors ${
                demoMode
                  ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                  : 'bg-[#B4FF39]/10 border-[#B4FF39]/30 text-[#B4FF39]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  demoMode ? 'bg-amber-300 animate-pulse' : 'bg-[#B4FF39]'
                }`}
              />
              {demoMode ? 'Demo Preview Active' : 'Live Firebase Sync'}
            </span>
          </div>
          <p className="text-sm text-[#9CA3AF] mt-1">
            {demoMode
              ? 'Previewing isolated mock statistics and charts. Real Firebase records are untouched.'
              : 'Interactive telemetry and live CMS summary across your portfolio, inquiries, and growth modules.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date range selector */}
          <div
            role="group"
            aria-label="Overview date range"
            className="inline-flex rounded-xl border border-white/10 bg-[#12141C] p-1"
          >
            {(
              [
                { id: '7d', label: '7D' },
                { id: '30d', label: '30D' },
                { id: 'all', label: 'All' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  range === opt.id
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Demo Mode Toggle Button (Admin Dashboard only) */}
          <button
            type="button"
            onClick={onToggleDemoMode}
            data-testid="admin-demo-mode-btn"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              demoMode
                ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/50 text-amber-200'
                : 'bg-[#B4FF39]/12 hover:bg-[#B4FF39] border-[#B4FF39]/40 text-[#B4FF39] hover:text-[#0A0B0F]'
            }`}
          >
            {demoMode ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Exit Demo Mode
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Load Demo Data
              </>
            )}
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 bg-[#12141C] hover:border-[#B4FF39]/40 text-xs font-semibold text-white hover:text-[#B4FF39] transition-colors"
          >
            Open Live Portfolio
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.button
          type="button"
          onClick={() => onSelectTab('projects')}
          {...cardMotionProps(0)}
          className="text-left bg-[#12141C] border border-white/10 hover:border-[#B4FF39]/45 hover:bg-[#161923] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#9CA3AF] group-hover:text-[#B4FF39] transition-colors">
            <span className="text-xs font-mono uppercase tracking-wider">Portfolio Projects</span>
            <FolderKanban className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            <AnimatedCounter value={projects.length + workingProjects.length} />
          </p>
          <div className="flex items-center justify-between mt-1.5 text-xs text-[#9CA3AF]">
            <span>
              {projects.length} showcase · {workingProjects.length} working
            </span>
            <ArrowUpRight
              className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#B4FF39] transition-opacity"
              aria-hidden="true"
            />
          </div>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onSelectTab('analytics')}
          {...cardMotionProps(1)}
          className="text-left bg-[#12141C] border border-white/10 hover:border-[#B4FF39]/45 hover:bg-[#161923] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#9CA3AF] group-hover:text-[#B4FF39] transition-colors">
            <span className="text-xs font-mono uppercase tracking-wider">
              Visitor Traffic ({range.toUpperCase()})
            </span>
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {visitSeries.length > 0 ? <AnimatedCounter value={totalVisits} /> : '—'}
          </p>
          <div className="flex items-center justify-between mt-1.5 text-xs text-[#9CA3AF]">
            <span>
              {visitSeries.length > 0
                ? `${visitSeries.length} tracked days`
                : 'No visit telemetry recorded'}
            </span>
            <ArrowUpRight
              className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#B4FF39] transition-opacity"
              aria-hidden="true"
            />
          </div>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onSelectTab('messages')}
          {...cardMotionProps(2)}
          className="text-left bg-[#12141C] border border-white/10 hover:border-[#B4FF39]/45 hover:bg-[#161923] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#9CA3AF] group-hover:text-[#B4FF39] transition-colors">
            <span className="text-xs font-mono uppercase tracking-wider">Contact Inquiries</span>
            <Mail className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-[#B4FF39] mt-2">
            <AnimatedCounter value={messages.length} />
          </p>
          <div className="flex items-center justify-between mt-1.5 text-xs text-[#9CA3AF]">
            <span>
              {unreadMessagesCount > 0 ? (
                <span className="text-white font-medium">{unreadMessagesCount} unread awaiting reply</span>
              ) : (
                'All messages reviewed'
              )}
            </span>
            <ArrowUpRight
              className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#B4FF39] transition-opacity"
              aria-hidden="true"
            />
          </div>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onSelectTab('learning-management')}
          {...cardMotionProps(3)}
          className="text-left bg-[#12141C] border border-white/10 hover:border-[#B4FF39]/45 hover:bg-[#161923] rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#9CA3AF] group-hover:text-[#B4FF39] transition-colors">
            <span className="text-xs font-mono uppercase tracking-wider">
              Skills &amp; Learning Velocity
            </span>
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {learningSummary.total > 0 ? (
              <AnimatedCounter value={learningSummary.pct} suffix="%" />
            ) : (
              <AnimatedCounter value={skills.length + techStackItems.length} />
            )}
          </p>
          <div className="flex items-center justify-between mt-1.5 text-xs text-[#9CA3AF]">
            <span>
              {skills.length + techStackItems.length} skills · {englishRecordings.length} audio logs
            </span>
            <ArrowUpRight
              className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#B4FF39] transition-opacity"
              aria-hidden="true"
            />
          </div>
        </motion.button>
      </div>

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interactive Trend Chart */}
        <div className="bg-[#12141C] border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">
                {trendMode === 'visits' ? 'Portfolio Traffic Trend' : 'Incoming Inquiry Trend'}
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                {activeTrendSeries.length > 0
                  ? `${activeTrendSeries.length} active days in selected ${range.toUpperCase()} window`
                  : 'No recorded activity for the selected window'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-white/10 bg-[#0A0B0F] p-1">
              <button
                type="button"
                onClick={() => {
                  setTrendMode('visits')
                  setHoveredPointIdx(null)
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                  trendMode === 'visits'
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                Visits
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrendMode('messages')
                  setHoveredPointIdx(null)
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                  trendMode === 'messages'
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                Inquiries
              </button>
            </div>
          </div>

          {activeTrendSeries.length === 0 ? (
            <div className="flex-1 min-h-[190px] rounded-xl border border-dashed border-white/10 bg-[#0A0B0F]/60 flex flex-col items-center justify-center p-5 text-center gap-2">
              <p className="text-sm font-medium text-[#D1D5DB]">
                No {trendMode === 'visits' ? 'visit metrics' : 'inquiry activity'} recorded yet
              </p>
              <p className="text-xs text-[#9CA3AF] max-w-xs">
                {demoMode
                  ? 'Try switching the range filter to see sample metrics.'
                  : 'Click "Load Demo Data" above to preview interactive charts without touching real records.'}
              </p>
            </div>
          ) : (
            <div className="relative">
              {/* Hover Readout Bar */}
              <div className="h-6 mb-1 flex items-center justify-between text-xs font-mono">
                <span className="text-[#9CA3AF]">
                  {hoveredPointIdx !== null && activeTrendSeries[hoveredPointIdx]
                    ? `${activeTrendSeries[hoveredPointIdx].date}: `
                    : 'Hover points for exact breakdown'}
                  {hoveredPointIdx !== null && activeTrendSeries[hoveredPointIdx] && (
                    <strong className="text-[#B4FF39]">
                      {activeTrendSeries[hoveredPointIdx].value}{' '}
                      {trendMode === 'visits' ? 'visits' : 'inquiries'}
                    </strong>
                  )}
                </span>
                <span className="text-[#9CA3AF]">
                  Peak: {Math.max(...activeTrendSeries.map((p) => p.value))}
                </span>
              </div>

              <svg
                viewBox="0 0 420 175"
                className="w-full h-44 select-none"
                role="img"
                aria-label="Overview interactive trend chart"
                onMouseLeave={() => setHoveredPointIdx(null)}
              >
                <defs>
                  <linearGradient id="overviewTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B4FF39" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#B4FF39" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <line x1="26" y1="142" x2="404" y2="142" stroke="rgba(255,255,255,0.12)" />
                <line x1="26" y1="78" x2="404" y2="78" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
                <line x1="26" y1="18" x2="404" y2="18" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />

                {(() => {
                  const maxVal = Math.max(1, ...activeTrendSeries.map((d) => d.value))
                  const step =
                    activeTrendSeries.length > 1 ? 356 / (activeTrendSeries.length - 1) : 0
                  const coords = activeTrendSeries.map((d, i) => {
                    const x = activeTrendSeries.length > 1 ? 36 + i * step : 210
                    const y = 136 - (d.value / maxVal) * 108
                    return { ...d, x, y }
                  })
                  const linePath = coords
                    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`)
                    .join(' ')
                  const areaPath =
                    coords.length > 1
                      ? `${linePath} L ${coords[coords.length - 1].x} 142 L ${coords[0].x} 142 Z`
                      : ''
                  const labelStride = Math.max(1, Math.ceil(coords.length / 6))

                  return (
                    <>
                      {areaPath && (
                        <motion.path
                          key={`area-${trendMode}-${range}-${demoMode ? 'd' : 'r'}`}
                          d={areaPath}
                          fill="url(#overviewTrendFill)"
                          initial={prefersReducedMotion ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.35 }}
                        />
                      )}

                      {coords.length > 1 && (
                        <motion.path
                          key={`line-${trendMode}-${range}-${demoMode ? 'd' : 'r'}`}
                          d={linePath}
                          fill="none"
                          stroke="#B4FF39"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={prefersReducedMotion ? false : { pathLength: 0.15, opacity: 0.5 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                        />
                      )}

                      {hoveredPointIdx !== null && coords[hoveredPointIdx] && (
                        <line
                          x1={coords[hoveredPointIdx].x}
                          y1="16"
                          x2={coords[hoveredPointIdx].x}
                          y2="142"
                          stroke="rgba(180,255,57,0.35)"
                          strokeDasharray="3 3"
                        />
                      )}

                      {coords.map((c, idx) => {
                        const isHovered = hoveredPointIdx === idx
                        const showLabel = idx % labelStride === 0 || idx === coords.length - 1
                        return (
                          <g
                            key={`${c.date}-${idx}`}
                            onMouseEnter={() => setHoveredPointIdx(idx)}
                            className="cursor-pointer"
                          >
                            <circle cx={c.x} cy={c.y} r="12" fill="transparent" />
                            <motion.circle
                              cx={c.x}
                              cy={c.y}
                              r={isHovered ? 6 : 4}
                              fill={isHovered ? '#FFFFFF' : '#B4FF39'}
                              stroke="#0A0B0F"
                              strokeWidth="1.5"
                              initial={prefersReducedMotion ? false : { scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.25, delay: Math.min(0.3, idx * 0.02) }}
                            >
                              <title>{`${c.date}: ${c.value}`}</title>
                            </motion.circle>
                            {showLabel && (
                              <text
                                x={c.x}
                                y="160"
                                textAnchor="middle"
                                fontSize="9"
                                fill={isHovered ? '#B4FF39' : '#9CA3AF'}
                              >
                                {c.label}
                              </text>
                            )}
                          </g>
                        )
                      })}
                    </>
                  )
                })()}
              </svg>
            </div>
          )}
        </div>

        {/* Interactive Inventory Distribution Chart */}
        <div className="bg-[#12141C] border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-6 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">CMS &amp; Growth Inventory</h3>
              <p className="text-xs text-[#9CA3AF]">
                Click any category bar to manage those records directly
              </p>
            </div>
            <span className="text-xs font-mono text-[#B4FF39]">
              {hoveredBarIdx !== null && inventoryBars.items[hoveredBarIdx]
                ? `${inventoryBars.items[hoveredBarIdx].label}: ${inventoryBars.items[hoveredBarIdx].count}`
                : `${inventoryBars.total} total items`}
            </span>
          </div>

          {inventoryBars.total === 0 ? (
            <div className="flex-1 min-h-[190px] rounded-xl border border-dashed border-white/10 bg-[#0A0B0F]/60 flex flex-col items-center justify-center p-5 text-center gap-2">
              <p className="text-sm font-medium text-[#D1D5DB]">Portfolio CMS inventory is empty</p>
              <p className="text-xs text-[#9CA3AF] max-w-xs">
                Add projects, skills, or learning goals from the sidebar, or click &ldquo;Load Demo Data&rdquo; to preview charts.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-end">
              <div
                className="grid grid-cols-7 gap-2 items-end h-44 pt-6 pb-2 px-1"
                onMouseLeave={() => setHoveredBarIdx(null)}
              >
                {inventoryBars.items.map((bar, idx) => {
                  const pct = Math.max(8, Math.round((bar.count / inventoryBars.max) * 100))
                  const isHovered = hoveredBarIdx === idx
                  return (
                    <button
                      key={bar.label}
                      type="button"
                      onClick={() => onSelectTab(bar.tab)}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onFocus={() => setHoveredBarIdx(idx)}
                      className="h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`text-[11px] font-mono font-bold transition-colors ${
                          isHovered || bar.count > 0 ? 'text-white' : 'text-[#6B7280]'
                        }`}
                      >
                        {bar.count}
                      </span>
                      <div className="w-full max-w-[38px] flex-1 flex items-end bg-white/[0.04] rounded-lg p-0.5 overflow-hidden">
                        <motion.div
                          key={`${bar.label}-${bar.count}-${demoMode ? 'd' : 'r'}`}
                          initial={prefersReducedMotion ? false : { height: '6%' }}
                          animate={{ height: `${bar.count > 0 ? pct : 6}%` }}
                          transition={{ duration: 0.45, delay: idx * 0.04, ease: 'easeOut' }}
                          className={`w-full rounded-md transition-colors ${
                            bar.count === 0
                              ? 'bg-white/10'
                              : isHovered
                                ? 'bg-[#C7FF66]'
                                : 'bg-[#B4FF39]/85'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-medium truncate max-w-full transition-colors ${
                          isHovered ? 'text-[#B4FF39]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {bar.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle Row: Recent Inquiries & Learning / Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Contact Inquiries */}
        <div className="bg-[#12141C] border border-white/10 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Recent Contact Inquiries</h3>
              <p className="text-xs text-[#9CA3AF]">
                Click an inquiry to preview the message right here
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('messages')}
              className="text-xs font-semibold text-[#B4FF39] hover:underline cursor-pointer"
            >
              Manage All →
            </button>
          </div>

          {messages.length === 0 ? (
            <div className="flex-1 min-h-[180px] rounded-xl border border-dashed border-white/10 bg-[#0A0B0F]/60 flex flex-col items-center justify-center p-5 text-center gap-2">
              <Mail className="w-5 h-5 text-[#6B7280]" aria-hidden="true" />
              <p className="text-sm font-medium text-[#D1D5DB]">No contact inquiries yet</p>
              <p className="text-xs text-[#9CA3AF]">
                Messages sent from your portfolio contact form appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.slice(0, 4).map((msg: ContactMessageRecord) => {
                const isOpen = expandedMsgId === msg.id
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] overflow-hidden transition-colors hover:border-white/20"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedMsgId(isOpen ? null : msg.id)}
                      className="w-full px-4 py-3 flex items-start justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {msg.status === 'unread' && (
                            <span
                              className="w-2 h-2 rounded-full bg-[#B4FF39] shrink-0"
                              aria-label="Unread message"
                            />
                          )}
                          <p className="text-sm font-semibold text-white truncate">
                            {msg.subject || 'General Inquiry'}
                          </p>
                        </div>
                        <p className="text-xs text-[#9CA3AF] truncate mt-0.5">
                          {msg.name} · {msg.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[#9CA3AF]">
                        <span className="text-[11px] font-mono">
                          {formatShortDate(msg.createdAt)}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#B4FF39]" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden border-t border-white/10"
                        >
                          <div className="px-4 py-3 text-xs text-[#D1D5DB] leading-relaxed bg-[#12141C]/60">
                            {msg.message}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent Activity & Learning Progress */}
        <div className="bg-[#12141C] border border-white/10 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Recent Activity &amp; Milestones</h3>
              <p className="text-xs text-[#9CA3AF]">
                Latest updates across learning, working projects, and inquiries
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('learning-management')}
              className="text-xs font-semibold text-[#B4FF39] hover:underline cursor-pointer"
            >
              Learning Hub →
            </button>
          </div>

          {learningSummary.pathSummaries.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {learningSummary.pathSummaries.slice(0, 2).map((path) => (
                <div
                  key={path.id}
                  className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white truncate">{path.subject}</span>
                    <span className="font-mono font-bold text-[#B4FF39] shrink-0">
                      {path.progressPct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={prefersReducedMotion ? false : { width: 0 }}
                      animate={{ width: `${path.progressPct}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="h-full bg-[#B4FF39]"
                    />
                  </div>
                  <p className="text-[11px] text-[#9CA3AF]">
                    {path.completedTopics}/{path.totalTopics} topics completed
                  </p>
                </div>
              ))}
            </div>
          )}

          {resolvedActivity.length === 0 ? (
            <div className="flex-1 min-h-[150px] rounded-xl border border-dashed border-white/10 bg-[#0A0B0F]/60 flex flex-col items-center justify-center p-5 text-center gap-2">
              <p className="text-sm font-medium text-[#D1D5DB]">No activity timeline yet</p>
              <p className="text-xs text-[#9CA3AF] max-w-xs">
                Real records from projects, tech stack, learning goals, and messages will populate here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {resolvedActivity.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.targetTab)}
                  className="w-full flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0A0B0F] px-3.5 py-2.5 text-left hover:border-[#B4FF39]/40 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <ActivityKindBadge kind={item.kind} />
                      <span className="text-xs font-semibold text-white truncate">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#9CA3AF] truncate mt-1">{item.detail}</p>
                  </div>
                  <span className="text-[11px] font-mono text-[#6B7280] shrink-0">
                    {formatShortDate(item.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Active Projects Spotlight + Quick Actions */}
      <div className="bg-[#12141C] border border-white/10 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Active Portfolio &amp; Build Spotlight</h3>
            <p className="text-xs text-[#9CA3AF]">
              {featuredSpotlight.length > 0
                ? 'Quick access to showcased projects and active working builds'
                : 'Workspace connected cleanly — ready for your first real records'}
            </p>
          </div>
          <Link
            href="/resume"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B4FF39] hover:underline"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Open Resume Builder ↗
          </Link>
        </div>

        {featuredSpotlight.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredSpotlight.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectTab(card.tab)}
                className="text-left rounded-xl border border-white/10 bg-[#0A0B0F] hover:border-[#B4FF39]/40 p-4 transition-colors cursor-pointer group flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#B4FF39]">
                    {card.subtitle}
                  </span>
                  <h4 className="text-sm font-bold text-white mt-1 line-clamp-1 group-hover:text-[#B4FF39] transition-colors">
                    {card.title}
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {card.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[#D1D5DB]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        ) : (
          totalPortfolioRecords === 0 && (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#0A0B0F]/60 p-6 text-center space-y-2">
              <p className="text-sm font-semibold text-white">
                Workspace Connected — Ready for Real Records
              </p>
              <p className="text-xs text-[#9CA3AF] max-w-lg mx-auto">
                No sample records are stored. Use the quick actions below to add real records, or click &ldquo;Load Demo Data&rdquo; to preview the dashboard interface.
              </p>
            </div>
          )
        )}

        {/* Quick Navigation Shortcuts */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
          {quickActions.map((act) => {
            const Icon = act.icon
            return (
              <button
                key={act.tab}
                type="button"
                onClick={() => onSelectTab(act.tab)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A0B0F] border border-white/10 hover:border-[#B4FF39]/40 hover:text-[#B4FF39] text-xs font-medium text-[#D1D5DB] transition-colors cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {act.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
