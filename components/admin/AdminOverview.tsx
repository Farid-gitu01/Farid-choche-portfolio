'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  Layers,
  Lock,
  Mail,
  Mic,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import {
  computeAdminOverviewAnalytics,
  computeGoalCountdown,
  type AdminAnalyticsRange,
} from '@/lib/admin-analytics'
import {
  buildRealActivityFeed,
  type AdminActivityEvent,
  type AdminOverviewDataset,
} from '@/lib/admin-demo-data'
import type { ContactMessageRecord } from '@/components/admin/AnalyticsCharts'
import DigitalGoalWatch from '@/components/admin/DigitalGoalWatch'
import PivotAnalyticsSection from '@/components/admin/PivotAnalyticsSection'
import { ADMIN_CARD_CLASS } from '@/components/admin/AdminUI'

interface AdminOverviewProps {
  dataset: AdminOverviewDataset
  demoMode: boolean
  onToggleDemoMode: () => void
  onSelectTab: (tabId: string) => void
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

    const duration = 380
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

function ChartEmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex-1 min-h-[180px] rounded-xl border border-dashed border-[#303030] bg-[#090909] flex flex-col items-center justify-center p-5 text-center gap-1.5">
      <p className="text-xs font-semibold text-[#FFFFFF]">{title}</p>
      <p className="text-[11px] text-[#A3A3A3] max-w-xs leading-relaxed">{subtitle}</p>
    </div>
  )
}

function ActivityKindBadge({ kind }: { kind: AdminActivityEvent['kind'] }) {
  const styles: Record<AdminActivityEvent['kind'], { label: string; cls: string }> = {
    inquiry: {
      label: 'Inquiry',
      cls: 'bg-[#FFD600]/15 text-[#FFD600] border-[#FFD600]/35',
    },
    project: {
      label: 'Project',
      cls: 'bg-[#242424] text-[#FFFFFF] border-[#303030]',
    },
    learning: {
      label: 'Learning',
      cls: 'bg-[#FFD600]/10 text-[#FFD600] border-[#303030]',
    },
    social: {
      label: 'Social',
      cls: 'bg-[#242424] text-[#A3A3A3] border-[#303030]',
    },
    skill: {
      label: 'Skill',
      cls: 'bg-[#242424] text-[#FFFFFF] border-[#303030]',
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
  const [range, setRange] = useState<AdminAnalyticsRange>('30d')
  const [hoveredTrafficIdx, setHoveredTrafficIdx] = useState<number | null>(null)
  const [hoveredGoalTrendIdx, setHoveredGoalTrendIdx] = useState<number | null>(null)
  const [hoveredInquiryIdx, setHoveredInquiryIdx] = useState<number | null>(null)
  const [hoveredDailyIdx, setHoveredDailyIdx] = useState<number | null>(null)
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null)
  const [expandedMsgId, setExpandedMsgId] = useState<string | null>(null)

  const metrics = useMemo(
    () => computeAdminOverviewAnalytics(dataset, range),
    [dataset, range]
  )

  const resolvedActivity = useMemo(() => {
    if (demoMode && dataset.activityFeed.length > 0) return dataset.activityFeed
    return buildRealActivityFeed({
      messages: dataset.messages,
      progressItems: dataset.progressItems,
      workingProjects: dataset.workingProjects,
      socialPosts: dataset.socialPosts,
      techStackItems: dataset.techStackItems,
    })
  }, [demoMode, dataset])

  const quickActions = [
    { label: 'Portfolio Profile', tab: 'profile', icon: User },
    { label: 'Projects Showcase', tab: 'projects', icon: FolderKanban },
    { label: 'Working Builds', tab: 'working-projects', icon: Layers },
    { label: 'Tech Stack', tab: 'tech-stack', icon: Cpu },
    { label: 'Learning CMS', tab: 'learning-management', icon: BookOpen },
    { label: 'English Practice', tab: 'english-practice', icon: Mic },
    { label: 'Social Media', tab: 'social-media', icon: Share2 },
  ]

  const featuredSpotlight = useMemo(() => {
    const showcaseCards = dataset.projects.slice(0, 2).map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.featured ? 'Featured Showcase' : 'Portfolio Showcase',
      technologies: p.technologies.slice(0, 3),
      tab: 'projects',
    }))
    const workingCards = dataset.workingProjects.slice(0, 2).map((w) => ({
      id: w.id,
      title: w.title,
      subtitle: w.status,
      technologies: w.technologies.slice(0, 3),
      tab: 'working-projects',
    }))
    return [...showcaseCards, ...workingCards].slice(0, 4)
  }, [dataset.projects, dataset.workingProjects])

  const activeGoal = metrics.watchSummary.activeGoal
  const nextMilestone = metrics.watchSummary.nextUpcoming

  const kpiCards = [
    {
      label: 'Total Portfolio Projects',
      value: metrics.totalProjectsCount,
      sub: `${dataset.projects.length} showcase · ${dataset.workingProjects.length} working`,
      icon: FolderKanban,
      tab: 'projects',
      alert: false,
      highlight: false,
    },
    {
      label: 'Published Projects',
      value: metrics.publishedProjectsCount,
      sub: 'Live on public portfolio',
      icon: Layers,
      tab: 'working-projects',
      alert: false,
      highlight: true,
    },
    {
      label: 'Total Inquiries',
      value: dataset.messages.length,
      sub:
        metrics.unreadMessages > 0
          ? `${metrics.unreadMessages} unread awaiting review`
          : 'All inquiries reviewed',
      icon: Mail,
      tab: 'messages',
      alert: metrics.unreadMessages > 0,
      highlight: false,
    },
    {
      label: `Portfolio Traffic (${range.toUpperCase()})`,
      value: metrics.visitSeries.length > 0 ? metrics.totalVisits : null,
      sub:
        metrics.visitSeries.length > 0
          ? `${metrics.visitSeries.length} recorded days`
          : 'No telemetry recorded',
      icon: Activity,
      tab: 'overview',
      alert: false,
      highlight: false,
    },
    {
      label: 'Learner Goals',
      value: dataset.learnerGoals.length,
      sub:
        dataset.learnerReadStatus === 'rules_pending'
          ? 'Deploy DB rules for live sync'
          : `${metrics.watchSummary.completionPct}% milestone completion`,
      icon: Target,
      tab: 'overview',
      alert: false,
      highlight: true,
    },
    {
      label: 'Completed Milestones',
      value: metrics.watchSummary.completedCount,
      sub: `Out of ${dataset.learnerGoals.length} saved milestones`,
      icon: CheckCircle2,
      tab: 'overview',
      alert: false,
      highlight: false,
    },
    {
      label: 'Pending Milestones',
      value: metrics.watchSummary.pendingCount,
      sub:
        metrics.watchSummary.overdueCount > 0
          ? `${metrics.watchSummary.overdueCount} past target deadline`
          : 'All upcoming on schedule',
      icon: AlertCircle,
      tab: 'overview',
      alert: metrics.watchSummary.overdueCount > 0,
      highlight: false,
    },
    {
      label: 'Overall Learning Progress',
      value: metrics.overallLearningPct,
      suffix: '%',
      sub:
        metrics.learnerTotalTopics > 0
          ? `${metrics.learnerCompletedTopics}/${metrics.learnerTotalTopics} learner topics`
          : `${dataset.learningPaths.length} admin roadmaps`,
      icon: TrendingUp,
      tab: 'learning-management',
      alert: false,
      highlight: true,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header & Top Action Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] tracking-tight">
              Overview &amp; Analytics
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${
                demoMode
                  ? 'bg-[#FFD600]/15 border-[#FFD600]/50 text-[#FFD600]'
                  : 'bg-[#1B1B1B] border-[#303030] text-[#A3A3A3]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  demoMode ? 'bg-[#FFD600] animate-pulse' : 'bg-[#FFD600]'
                }`}
              />
              {demoMode ? 'Demo Preview Active' : 'Live Firebase Sync'}
            </span>
          </div>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Unified telemetry, pivot analytics, portfolio inventory, and read-only learner goal tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Analytics time range"
            className="inline-flex rounded-xl border border-[#303030] bg-[#111111] p-1"
          >
            {(
              [
                { id: '7d', label: '7D' },
                { id: '30d', label: '30D' },
                { id: '90d', label: '90D' },
                { id: 'all', label: 'All' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  range === opt.id
                    ? 'bg-[#FFD600] text-[#090909]'
                    : 'text-[#A3A3A3] hover:text-[#FFFFFF]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleDemoMode}
            data-testid="admin-demo-mode-btn"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              demoMode
                ? 'bg-[#FF3333]/15 hover:bg-[#FF3333]/25 border-[#FF3333]/50 text-[#FFFFFF]'
                : 'bg-[#FFD600] hover:bg-[#FFE033] border-[#FFD600] text-[#090909]'
            }`}
          >
            {demoMode ? (
              <>
                <X className="w-3.5 h-3.5 text-[#FF3333]" aria-hidden="true" />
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#303030] bg-[#1B1B1B] hover:border-[#FFD600]/60 text-xs font-semibold text-[#FFFFFF] hover:text-[#FFD600] transition-colors"
          >
            Open Live Portfolio
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* A. Welcome & Active Goal Reminder Banner */}
      <section
        className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        aria-label="Goal reminder banner"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded bg-[#FFD600]/15 border border-[#FFD600]/35 text-[#FFD600] font-bold">
              Goal Focus Reminder
            </span>
            {dataset.learnerReadStatus === 'rules_pending' && !demoMode && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#242424] border border-[#303030] text-[#A3A3A3]">
                Deploy updated database.rules.json to sync live Learner goals
              </span>
            )}
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#FFFFFF]">
            Your goals define your direction. Your progress defines your results.
          </h3>
          <p className="text-xs sm:text-sm text-[#A3A3A3]">
            {activeGoal ? (
              <>
                Active Focus: <strong className="text-[#FFFFFF]">{activeGoal.title}</strong>
                {activeGoal.targetDate ? ` · Target ${activeGoal.targetDate}` : ' · No deadline set'}
                {nextMilestone && nextMilestone.id !== activeGoal.id
                  ? ` · Next Milestone: ${nextMilestone.title}`
                  : ''}
              </>
            ) : dataset.learnerReadStatus === 'rules_pending' ? (
              'Live learner goal sync is waiting on RTDB rules deployment. Click Load Demo Data above to preview full goal tracking and countdowns.'
            ) : (
              'No learner goals saved yet. Goals and milestones created in Learner Studio surface here automatically in read-only mode.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="rounded-xl bg-[#090909] border border-[#303030] px-3.5 py-2.5 text-center">
            <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">Completion</p>
            <p className="text-lg font-bold text-[#FFD600] tabular-nums">
              {metrics.watchSummary.completionPct}%
            </p>
          </div>
          <div className="rounded-xl bg-[#090909] border border-[#303030] px-3.5 py-2.5 text-center">
            <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">Pending</p>
            <p className="text-lg font-bold text-[#FFFFFF] tabular-nums">
              {metrics.watchSummary.pendingCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#090909] border border-[#303030] px-3.5 py-2.5 text-center">
            <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">Deadline</p>
            <p className="text-xs font-mono font-bold text-[#FFFFFF] mt-1">
              {activeGoal?.targetDate || '—'}
            </p>
          </div>
        </div>
      </section>

      {/* B. Hero Split: 8 KPI Cards + Digital Goal Watch */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card, idx) => {
            const Icon = card.icon
            return (
              <motion.button
                key={card.label}
                type="button"
                onClick={() => onSelectTab(card.tab)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.025 }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                className={`text-left bg-[#1B1B1B] border rounded-2xl p-4 flex flex-col justify-between transition-colors cursor-pointer group ${
                  card.alert
                    ? 'border-[#FF3333]/50 hover:border-[#FF3333]'
                    : 'border-[#303030] hover:border-[#FFD600]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[#A3A3A3] group-hover:text-[#FFD600] transition-colors">
                  <span className="text-[11px] font-mono uppercase tracking-wider leading-tight">
                    {card.label}
                  </span>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      card.alert ? 'text-[#FF3333]' : card.highlight ? 'text-[#FFD600]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-3">
                  <p
                    className={`text-2xl font-bold tracking-tight ${
                      card.alert
                        ? 'text-[#FF3333]'
                        : card.highlight
                          ? 'text-[#FFD600]'
                          : 'text-[#FFFFFF]'
                    }`}
                  >
                    {card.value !== null && card.value !== undefined ? (
                      <AnimatedCounter value={card.value} suffix={card.suffix || ''} />
                    ) : (
                      '—'
                    )}
                  </p>
                  <div className="flex items-center justify-between gap-1 mt-1">
                    <span className="text-[11px] text-[#A3A3A3] truncate">{card.sub}</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#FFD600] shrink-0 transition-opacity"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>

        <div className="xl:col-span-4 flex flex-col">
          <div className="flex-1">
            <DigitalGoalWatch
              learnerGoals={dataset.learnerGoals}
              learnerReadStatus={dataset.learnerReadStatus}
              demoMode={demoMode}
            />
          </div>
        </div>
      </div>

      {/* C. Advanced Charts & Graphs (All 7 charts integrated cleanly) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Portfolio Traffic Trend — Line Chart */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col`}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF]">Portfolio Traffic Trend</h3>
              <p className="text-xs text-[#A3A3A3]">
                {metrics.visitSeries.length > 0
                  ? `${metrics.visitSeries.length} tracked days · ${metrics.totalVisits.toLocaleString()} visits`
                  : 'Waiting for recorded portfolio visit telemetry'}
              </p>
            </div>
            {metrics.visitSeries.length > 0 && (
              <span className="text-xs font-mono text-[#FFD600]">
                {hoveredTrafficIdx !== null && metrics.visitSeries[hoveredTrafficIdx]
                  ? `${metrics.visitSeries[hoveredTrafficIdx].date}: ${metrics.visitSeries[hoveredTrafficIdx].visits} visits`
                  : `Peak ${Math.max(...metrics.visitSeries.map((v) => v.visits))}`}
              </span>
            )}
          </div>

          {metrics.visitSeries.length === 0 ? (
            <ChartEmptyState
              title="No visit telemetry recorded"
              subtitle={
                demoMode
                  ? 'No sample traffic points in selected range.'
                  : 'Click "Load Demo Data" above to preview the traffic line chart without modifying Firebase.'
              }
            />
          ) : (
            <svg
              viewBox="0 0 420 170"
              className="w-full h-44 select-none"
              role="img"
              aria-label="Portfolio traffic trend line chart"
              onMouseLeave={() => setHoveredTrafficIdx(null)}
            >
              <defs>
                <linearGradient id="obsidianTrafficFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFD600" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#FFD600" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="26" y1="140" x2="404" y2="140" stroke="#303030" />
              <line x1="26" y1="78" x2="404" y2="78" stroke="#303030" strokeDasharray="3 4" />
              {(() => {
                const data = metrics.visitSeries
                const maxVal = Math.max(1, ...data.map((d) => d.visits))
                const step = data.length > 1 ? 356 / (data.length - 1) : 0
                const coords = data.map((d, i) => ({
                  ...d,
                  x: data.length > 1 ? 36 + i * step : 210,
                  y: 134 - (d.visits / maxVal) * 106,
                }))
                const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
                const areaPath =
                  coords.length > 1
                    ? `${linePath} L ${coords[coords.length - 1].x} 140 L ${coords[0].x} 140 Z`
                    : ''
                const stride = Math.max(1, Math.ceil(coords.length / 6))
                return (
                  <>
                    {areaPath && <path d={areaPath} fill="url(#obsidianTrafficFill)" />}
                    {coords.length > 1 && (
                      <motion.path
                        key={`traf-${range}-${demoMode ? 'd' : 'r'}`}
                        d={linePath}
                        fill="none"
                        stroke="#FFD600"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0.15, opacity: 0.5 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.45 }}
                      />
                    )}
                    {coords.map((c, idx) => {
                      const hovered = hoveredTrafficIdx === idx
                      return (
                        <g
                          key={c.date}
                          onMouseEnter={() => setHoveredTrafficIdx(idx)}
                          className="cursor-pointer"
                        >
                          <circle cx={c.x} cy={c.y} r="11" fill="transparent" />
                          <circle
                            cx={c.x}
                            cy={c.y}
                            r={hovered ? 5.5 : 3.5}
                            fill={hovered ? '#FFFFFF' : '#FFD600'}
                            stroke="#090909"
                            strokeWidth="1.5"
                          >
                            <title>{`${c.date}: ${c.visits} visits`}</title>
                          </circle>
                          {(idx % stride === 0 || idx === coords.length - 1) && (
                            <text
                              x={c.x}
                              y="158"
                              textAnchor="middle"
                              fontSize="9"
                              fill={hovered ? '#FFD600' : '#A3A3A3'}
                            >
                              {c.date.slice(5)}
                            </text>
                          )}
                        </g>
                      )
                    })}
                  </>
                )
              })()}
            </svg>
          )}
        </div>

        {/* Chart 2: Inquiry Statistics — Bar Chart */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col`}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF]">Inquiry Statistics</h3>
              <p className="text-xs text-[#A3A3A3]">
                {metrics.filteredMessages.length > 0
                  ? `${metrics.filteredMessages.length} inquiries (${metrics.unreadMessages} unread total)`
                  : 'No visitor messages in selected range'}
              </p>
            </div>
            {hoveredInquiryIdx !== null && metrics.inquiryDailySeries[hoveredInquiryIdx] && (
              <span className="text-xs font-mono text-[#FFD600]">
                {metrics.inquiryDailySeries[hoveredInquiryIdx].date}:{' '}
                {metrics.inquiryDailySeries[hoveredInquiryIdx].total}{' '}
                {metrics.inquiryDailySeries[hoveredInquiryIdx].total === 1 ? 'inquiry' : 'inquiries'}
              </span>
            )}
          </div>

          {metrics.inquiryDailySeries.length === 0 ? (
            <ChartEmptyState
              title="No contact inquiries yet"
              subtitle="Submissions from the public portfolio contact form populate this bar chart automatically."
            />
          ) : (
            <div
              className="flex-1 flex flex-col justify-end"
              onMouseLeave={() => setHoveredInquiryIdx(null)}
            >
              <div className="flex items-end gap-2 h-40 pt-4 px-1">
                {(() => {
                  const maxVal = Math.max(1, ...metrics.inquiryDailySeries.map((d) => d.total))
                  return metrics.inquiryDailySeries.map((bar, idx) => {
                    const hPct = Math.max(12, Math.round((bar.total / maxVal) * 100))
                    const hasUnread = bar.unread > 0
                    const hovered = hoveredInquiryIdx === idx
                    return (
                      <div
                        key={bar.date}
                        onMouseEnter={() => setHoveredInquiryIdx(idx)}
                        className="flex-1 min-w-[26px] h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer"
                      >
                        <span className="text-[11px] font-mono font-bold text-[#FFFFFF]">
                          {bar.total}
                        </span>
                        <div className="w-full max-w-[40px] flex-1 bg-[#090909] border border-[#303030] rounded-lg p-0.5 flex items-end overflow-hidden">
                          <div
                            title={`${bar.date}: ${bar.total} total (${bar.unread} unread)`}
                            className={`w-full rounded transition-colors ${
                              hasUnread
                                ? hovered
                                  ? 'bg-[#FF3333]'
                                  : 'bg-[#FF3333]/85'
                                : hovered
                                  ? 'bg-[#FFE033]'
                                  : 'bg-[#FFD600]'
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-[#A3A3A3] truncate">
                          {bar.label}
                        </span>
                      </div>
                    )
                  })
                })()}
              </div>
              <div className="flex items-center gap-4 pt-3 mt-2 border-t border-[#303030] text-[11px] text-[#A3A3A3]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#FF3333]" />
                  Contains Unread
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#FFD600]" />
                  Reviewed
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Chart 3: Project Status Distribution — Donut Chart */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col`}>
          <div className="mb-3">
            <h3 className="text-base font-bold text-[#FFFFFF]">Project Status Distribution</h3>
            <p className="text-xs text-[#A3A3A3]">
              Showcase featured/standard vs active working builds
            </p>
          </div>

          {metrics.projectStatusSlices.length === 0 ? (
            <ChartEmptyState
              title="No portfolio or working projects yet"
              subtitle="Add projects under Projects Showcase or Working Projects to inspect distribution."
            />
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6 py-2 flex-1">
              <svg
                viewBox="0 0 124 124"
                className="w-36 h-36 shrink-0"
                role="img"
                aria-label="Project status distribution donut chart"
              >
                <circle
                  cx="62"
                  cy="62"
                  r="44"
                  fill="none"
                  stroke="#242424"
                  strokeWidth="14"
                />
                {(() => {
                  const r = 44
                  const c = 2 * Math.PI * r
                  const total = Math.max(1, metrics.totalProjectsCount)
                  let offsetAccum = 0
                  return metrics.projectStatusSlices.map((sl) => {
                    const segLen = (sl.count / total) * c
                    const dashOffset = -offsetAccum
                    offsetAccum += segLen
                    const active = hoveredSlice === sl.label
                    return (
                      <circle
                        key={sl.label}
                        cx="62"
                        cy="62"
                        r={r}
                        fill="none"
                        stroke={sl.tone}
                        strokeWidth={active ? '17' : '14'}
                        strokeDasharray={`${segLen} ${c}`}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 62 62)"
                        onMouseEnter={() => setHoveredSlice(sl.label)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        className="cursor-pointer transition-all"
                      >
                        <title>{`${sl.label}: ${sl.count}`}</title>
                      </circle>
                    )
                  })
                })()}
                <text
                  x="62"
                  y="60"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="bold"
                  fill="#FFFFFF"
                >
                  {metrics.totalProjectsCount}
                </text>
                <text x="62" y="74" textAnchor="middle" fontSize="9" fill="#A3A3A3">
                  TOTAL
                </text>
              </svg>

              <div className="space-y-2 w-full text-xs">
                {metrics.projectStatusSlices.map((sl) => (
                  <div
                    key={sl.label}
                    onMouseEnter={() => setHoveredSlice(sl.label)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors cursor-default ${
                      hoveredSlice === sl.label ? 'bg-[#242424]' : ''
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-[#FFFFFF]">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sl.tone }}
                      />
                      {sl.label}
                    </span>
                    <span className="font-mono font-bold text-[#FFD600] tabular-nums">
                      {sl.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chart 4: Learning Progress — Horizontal Bar Chart */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col`}>
          <div className="mb-3">
            <h3 className="text-base font-bold text-[#FFFFFF]">Learning Progress by Track</h3>
            <p className="text-xs text-[#A3A3A3]">
              Topic completion across Learner tracks &amp; Admin roadmaps
            </p>
          </div>

          {metrics.learningTrackBars.length === 0 ? (
            <ChartEmptyState
              title={
                dataset.learnerReadStatus === 'rules_pending'
                  ? 'Learner tracks awaiting DB rules'
                  : 'No learning tracks loaded'
              }
              subtitle="Add learning paths in Learning Management or sync Learner Studio tracks."
            />
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-56 pr-1">
              {metrics.learningTrackBars.map((bar) => (
                <div key={bar.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#FFFFFF] font-medium truncate">
                      {bar.label}{' '}
                      <span className="text-[10px] font-mono text-[#A3A3A3]">({bar.source})</span>
                    </span>
                    <span className="font-mono font-bold text-[#FFD600] shrink-0 tabular-nums">
                      {bar.pct}% ({bar.completed}/{bar.total})
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#242424] overflow-hidden">
                    <motion.div
                      key={`${bar.id}-${bar.pct}-${demoMode ? 'd' : 'r'}`}
                      initial={prefersReducedMotion ? false : { width: 0 }}
                      animate={{ width: `${bar.pct}%` }}
                      transition={{ duration: 0.45 }}
                      className="h-full bg-[#FFD600]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chart 5: Goal Completion Trend — Line/Area Chart */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col`}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF]">Goal &amp; Milestone Activity</h3>
              <p className="text-xs text-[#A3A3A3]">
                Derived strictly from saved goal update &amp; completion dates
              </p>
            </div>
            {hoveredGoalTrendIdx !== null && metrics.goalHistorySeries[hoveredGoalTrendIdx] && (
              <span className="text-xs font-mono text-[#FFD600]">
                {metrics.goalHistorySeries[hoveredGoalTrendIdx].date}:{' '}
                {metrics.goalHistorySeries[hoveredGoalTrendIdx].completed}/
                {metrics.goalHistorySeries[hoveredGoalTrendIdx].updated} done
              </span>
            )}
          </div>

          {metrics.goalHistorySeries.length < 2 ? (
            <ChartEmptyState
              title="Insufficient goal timeline history"
              subtitle="At least two distinct dated goal records are required before plotting a historical goal curve (no synthetic history is generated)."
            />
          ) : (
            <svg
              viewBox="0 0 420 165"
              className="w-full h-40 select-none"
              role="img"
              aria-label="Goal completion history chart"
              onMouseLeave={() => setHoveredGoalTrendIdx(null)}
            >
              <line x1="26" y1="136" x2="404" y2="136" stroke="#303030" />
              {(() => {
                const data = metrics.goalHistorySeries
                const maxVal = Math.max(1, ...data.map((d) => d.updated))
                const step = 356 / (data.length - 1)
                const coords = data.map((d, i) => ({
                  ...d,
                  x: 36 + i * step,
                  y: 130 - (d.updated / maxVal) * 98,
                }))
                const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
                return (
                  <>
                    <path d={linePath} fill="none" stroke="#FFD600" strokeWidth="2.5" />
                    {coords.map((c, idx) => (
                      <g
                        key={c.date}
                        onMouseEnter={() => setHoveredGoalTrendIdx(idx)}
                        className="cursor-pointer"
                      >
                        <circle cx={c.x} cy={c.y} r="11" fill="transparent" />
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={hoveredGoalTrendIdx === idx ? 5.5 : 4}
                          fill={c.completed > 0 ? '#FFD600' : '#FFFFFF'}
                          stroke="#090909"
                          strokeWidth="1.5"
                        >
                          <title>{`${c.date}: ${c.updated} goal updates (${c.completed} completed)`}</title>
                        </circle>
                        <text x={c.x} y="154" textAnchor="middle" fontSize="9" fill="#A3A3A3">
                          {c.label}
                        </text>
                      </g>
                    ))}
                  </>
                )
              })()}
            </svg>
          )}
        </div>

        {/* Chart 6: Milestone Status — Stacked Bar Chart */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col justify-between`}>
          <div>
            <h3 className="text-base font-bold text-[#FFFFFF]">Milestone Status Breakdown</h3>
            <p className="text-xs text-[#A3A3A3]">
              Stacked ratio of Completed vs Pending vs Overdue learner milestones
            </p>
          </div>

          {metrics.milestoneStacked.total === 0 ? (
            <div className="mt-4">
              <ChartEmptyState
                title="No milestones available"
                subtitle="Milestones saved in Learner Studio populate this stacked distribution."
              />
            </div>
          ) : (
            <div className="space-y-4 my-auto py-3">
              <div className="w-full h-7 rounded-xl bg-[#090909] border border-[#303030] p-1 flex gap-1 overflow-hidden">
                {metrics.milestoneStacked.completed > 0 && (
                  <div
                    title={`Completed: ${metrics.milestoneStacked.completed}`}
                    className="h-full rounded-lg bg-[#FFD600] transition-all"
                    style={{
                      width: `${Math.round(
                        (metrics.milestoneStacked.completed / metrics.milestoneStacked.total) * 100
                      )}%`,
                    }}
                  />
                )}
                {metrics.milestoneStacked.pending > 0 && (
                  <div
                    title={`On-Track Pending: ${metrics.milestoneStacked.pending}`}
                    className="h-full rounded-lg bg-[#737373] transition-all"
                    style={{
                      width: `${Math.round(
                        (metrics.milestoneStacked.pending / metrics.milestoneStacked.total) * 100
                      )}%`,
                    }}
                  />
                )}
                {metrics.milestoneStacked.overdue > 0 && (
                  <div
                    title={`Overdue: ${metrics.milestoneStacked.overdue}`}
                    className="h-full rounded-lg bg-[#FF3333] transition-all"
                    style={{
                      width: `${Math.round(
                        (metrics.milestoneStacked.overdue / metrics.milestoneStacked.total) * 100
                      )}%`,
                    }}
                  />
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-[#090909] border border-[#303030] p-3">
                  <span className="inline-flex items-center gap-1.5 text-[#A3A3A3]">
                    <span className="w-2 h-2 rounded-full bg-[#FFD600]" />
                    Completed
                  </span>
                  <p className="text-lg font-bold text-[#FFD600] mt-1 tabular-nums">
                    {metrics.milestoneStacked.completed}
                  </p>
                </div>
                <div className="rounded-xl bg-[#090909] border border-[#303030] p-3">
                  <span className="inline-flex items-center gap-1.5 text-[#A3A3A3]">
                    <span className="w-2 h-2 rounded-full bg-[#737373]" />
                    Active
                  </span>
                  <p className="text-lg font-bold text-[#FFFFFF] mt-1 tabular-nums">
                    {metrics.milestoneStacked.pending}
                  </p>
                </div>
                <div className="rounded-xl bg-[#090909] border border-[#303030] p-3">
                  <span className="inline-flex items-center gap-1.5 text-[#A3A3A3]">
                    <span className="w-2 h-2 rounded-full bg-[#FF3333]" />
                    Overdue
                  </span>
                  <p
                    className={`text-lg font-bold mt-1 tabular-nums ${
                      metrics.milestoneStacked.overdue > 0 ? 'text-[#FF3333]' : 'text-[#FFFFFF]'
                    }`}
                  >
                    {metrics.milestoneStacked.overdue}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chart 7: Daily Learning Targets Completion Trend (Full-Width Bar Card) */}
      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#FFFFFF]">
              Daily Learning Targets — Completion Trend
            </h3>
            <p className="text-xs text-[#A3A3A3]">
              Completed vs pending daily study targets from real learner records ({metrics.dailyTargetStats.streak}d target streak)
            </p>
          </div>
          {hoveredDailyIdx !== null && metrics.dailyTargetSeries[hoveredDailyIdx] && (
            <span className="text-xs font-mono text-[#FFD600]">
              {metrics.dailyTargetSeries[hoveredDailyIdx].date}:{' '}
              {metrics.dailyTargetSeries[hoveredDailyIdx].completed}/
              {metrics.dailyTargetSeries[hoveredDailyIdx].total} completed (
              {metrics.dailyTargetSeries[hoveredDailyIdx].pct}%)
            </span>
          )}
        </div>

        {metrics.dailyTargetSeries.length === 0 ? (
          <ChartEmptyState
            title="No Daily Learning Targets recorded"
            subtitle="Daily study targets added in Learner Studio appear here once saved."
          />
        ) : (
          <div
            className="flex items-end gap-2 sm:gap-3 h-36 pt-2 px-1 overflow-x-auto"
            onMouseLeave={() => setHoveredDailyIdx(null)}
          >
            {(() => {
              const maxDay = Math.max(1, ...metrics.dailyTargetSeries.map((d) => d.total))
              return metrics.dailyTargetSeries.map((d, idx) => {
                const totalH = Math.max(14, Math.round((d.total / maxDay) * 100))
                const compShare = d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0
                return (
                  <div
                    key={d.date}
                    onMouseEnter={() => setHoveredDailyIdx(idx)}
                    className="flex-1 min-w-[36px] h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer"
                  >
                    <span className="text-[10px] font-mono text-[#A3A3A3]">
                      {d.completed}/{d.total}
                    </span>
                    <div className="w-full max-w-[44px] flex-1 bg-[#090909] border border-[#303030] rounded-lg p-0.5 flex items-end overflow-hidden">
                      <div
                        title={`${d.date}: ${d.completed} completed, ${d.pending} pending`}
                        className="w-full rounded bg-[#242424] flex flex-col justify-end overflow-hidden"
                        style={{ height: `${totalH}%` }}
                      >
                        <div
                          className="w-full bg-[#FFD600]"
                          style={{ height: `${compShare}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#A3A3A3]">{d.label}</span>
                  </div>
                )
              })
            })()}
          </div>
        )}
      </div>

      {/* D. Pivot-Style Analytics */}
      <PivotAnalyticsSection dataset={dataset} range={range} />

      {/* E. Read-Only Learner Goals & Milestones Panel + Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Read-Only Learner Goals & Milestones Panel */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                Learner Goals &amp; Milestones
              </h3>
              <p className="text-xs text-[#A3A3A3]">
                Synchronized read-only view from Learner Studio
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase px-2.5 py-1 rounded bg-[#242424] border border-[#303030] text-[#A3A3A3]">
              <Lock className="w-3 h-3 text-[#FFD600]" aria-hidden="true" />
              Read-Only
            </span>
          </div>

          {dataset.learnerGoals.length === 0 ? (
            <ChartEmptyState
              title={
                dataset.learnerReadStatus === 'rules_pending'
                  ? 'Awaiting Firebase Rules Deployment'
                  : 'No learner milestones created yet'
              }
              subtitle={
                dataset.learnerReadStatus === 'rules_pending'
                  ? 'Run "node scripts/setup-firebase-roles.mjs --deploy-rules" so verified Admin accounts can read /learnerData/<uid>/goals cleanly.'
                  : 'Milestones saved by the Learner account appear here automatically.'
              }
            />
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {dataset.learnerGoals.map((goal) => {
                const cd = computeGoalCountdown(goal.targetDate, goal.completed)
                const isOverdue = cd.state === 'expired'
                return (
                  <div
                    key={goal.id}
                    className={`rounded-xl border bg-[#090909] p-3.5 space-y-1.5 ${
                      isOverdue ? 'border-[#FF3333]/50' : 'border-[#303030]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase text-[#FFD600]">
                        {goal.category || 'Milestone'}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                          goal.completed
                            ? 'bg-[#FFD600]/15 border-[#FFD600]/40 text-[#FFD600]'
                            : isOverdue
                              ? 'bg-[#FF3333]/15 border-[#FF3333]/40 text-[#FF3333]'
                              : 'bg-[#242424] border-[#303030] text-[#FFFFFF]'
                        }`}
                      >
                        {goal.completed ? 'Completed' : isOverdue ? 'Overdue' : 'Active'}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        goal.completed ? 'line-through text-[#A3A3A3]' : 'text-[#FFFFFF]'
                      }`}
                    >
                      {goal.title}
                    </p>
                    {goal.notes && (
                      <p className="text-xs text-[#A3A3A3] leading-relaxed">{goal.notes}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#A3A3A3] pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#FFD600]" aria-hidden="true" />
                        {goal.targetDate ? `Target ${goal.targetDate}` : 'No deadline'}
                      </span>
                      <span>· {cd.label}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent Contact Inquiries + Activity Timeline */}
        <div className={`${ADMIN_CARD_CLASS} flex flex-col space-y-5`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF]">Recent Contact Inquiries</h3>
              <p className="text-xs text-[#A3A3A3]">
                Click an inquiry to preview its message inline
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('messages')}
              className="text-xs font-semibold text-[#FFD600] hover:underline cursor-pointer"
            >
              Manage All →
            </button>
          </div>

          {dataset.messages.length === 0 ? (
            <ChartEmptyState
              title="No contact inquiries yet"
              subtitle="Visitor inquiries sent via your portfolio Contact section appear here."
            />
          ) : (
            <div className="space-y-2">
              {dataset.messages.slice(0, 4).map((msg: ContactMessageRecord) => {
                const isOpen = expandedMsgId === msg.id
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-[#303030] bg-[#090909] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedMsgId(isOpen ? null : msg.id)}
                      className="w-full px-3.5 py-2.5 flex items-start justify-between gap-3 text-left cursor-pointer hover:bg-[#1B1B1B] transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {msg.status === 'unread' && (
                            <span
                              className="w-2 h-2 rounded-full bg-[#FF3333] shrink-0"
                              aria-label="Unread message"
                            />
                          )}
                          <p className="text-xs sm:text-sm font-semibold text-[#FFFFFF] truncate">
                            {msg.subject || 'General Inquiry'}
                          </p>
                        </div>
                        <p className="text-[11px] text-[#A3A3A3] truncate mt-0.5">
                          {msg.name} · {msg.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 text-[#A3A3A3]">
                        <span className="text-[10px] font-mono">
                          {formatShortDate(msg.createdAt)}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="overflow-hidden border-t border-[#303030]"
                        >
                          <div className="px-3.5 py-2.5 text-xs text-[#FFFFFF] leading-relaxed bg-[#111111]">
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

          {/* Compact Activity Log */}
          {resolvedActivity.length > 0 && (
            <div className="pt-3 border-t border-[#303030] space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-[#A3A3A3]">
                Latest CMS Updates
              </p>
              {resolvedActivity.slice(0, 3).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectTab(ev.targetTab)}
                  className="w-full flex items-center justify-between gap-2 rounded-lg bg-[#090909] border border-[#303030] hover:border-[#FFD600]/50 px-3 py-2 text-left cursor-pointer transition-colors"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <ActivityKindBadge kind={ev.kind} />
                    <span className="text-xs text-[#FFFFFF] truncate">{ev.title}</span>
                  </div>
                  <span className="text-[10px] font-mono text-[#A3A3A3] shrink-0">
                    {formatShortDate(ev.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Portfolio Spotlight & Quick CMS Navigation */}
      <div className={`${ADMIN_CARD_CLASS} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#FFFFFF]">
              Portfolio Showcase &amp; Quick CMS Access
            </h3>
            <p className="text-xs text-[#A3A3A3]">
              Jump directly to any module while keeping all edits scoped cleanly to real records
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('resume')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD600] hover:underline cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Open Resume Builder →
          </button>
        </div>

        {featuredSpotlight.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredSpotlight.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectTab(card.tab)}
                className="text-left rounded-xl border border-[#303030] bg-[#090909] hover:border-[#FFD600]/60 p-3.5 transition-colors cursor-pointer group flex flex-col justify-between gap-2.5"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD600]">
                    {card.subtitle}
                  </span>
                  <h4 className="text-sm font-bold text-[#FFFFFF] mt-1 line-clamp-1 group-hover:text-[#FFD600] transition-colors">
                    {card.title}
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {card.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1B1B1B] border border-[#303030] text-[#A3A3A3]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-[#303030] flex flex-wrap gap-2">
          {quickActions.map((act) => {
            const Icon = act.icon
            return (
              <button
                key={act.tab}
                type="button"
                onClick={() => onSelectTab(act.tab)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090909] border border-[#303030] hover:border-[#FFD600]/60 hover:text-[#FFD600] text-xs font-medium text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                {act.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
