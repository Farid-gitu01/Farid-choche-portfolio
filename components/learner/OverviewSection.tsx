'use client'

import { useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Cpu,
  Flame,
  FolderTree,
  History,
  LayoutDashboard,
  ListChecks,
  Play,
  Plus,
  Route,
} from 'lucide-react'
import {
  computeAttendanceMonthStats,
  computeDailyTargetStats,
  computeLearnerPathStats,
  computeOverallLearnerStats,
  findResumeTarget,
  getCsFundamentalsSubjects,
  getTodayDateKey,
  inferTrackKind,
  type LearnerAssignment,
  type LearnerAttendanceRecord,
  type LearnerDailyTarget,
  type LearnerHistoryEntry,
  type LearnerMilestone,
  type LearnerPath,
  type LearnerProfileSettings,
  type LearnerProject,
  type LearnerTechnology,
} from '@/lib/learner-data'
import {
  EmptyGuide,
  LEARNER_BTN_PRIMARY,
  LEARNER_BTN_SECONDARY,
  LEARNER_CARD_CLASS,
  ProgressBar,
  SectionHeader,
  StatCard,
} from '@/components/learner/LearnerUI'
import { AttendanceSection } from '@/components/learner/AttendanceSection'
import type { LearnerTab } from '@/components/learner/LearnerSidebar'

export function OverviewSection({
  paths,
  technologies,
  milestones,
  dailyTargets,
  assignments,
  projects,
  history,
  attendance,
  profile,
  onNavigate,
  onResumeTopic,
  onToggleDailyTarget,
  onMarkAttendance,
  onCorrectPastAttendance,
}: {
  paths: LearnerPath[]
  technologies: LearnerTechnology[]
  milestones: LearnerMilestone[]
  dailyTargets: LearnerDailyTarget[]
  assignments: LearnerAssignment[]
  projects: LearnerProject[]
  history: LearnerHistoryEntry[]
  attendance: Record<string, LearnerAttendanceRecord>
  profile: LearnerProfileSettings
  onNavigate: (tab: LearnerTab) => void
  onResumeTopic: (pathId: string, modId: string, topicId: string) => void
  onToggleDailyTarget: (target: LearnerDailyTarget) => void
  onMarkAttendance: (params: {
    date: string
    status: LearnerAttendanceRecord['status']
    studyMinutes?: number
    focusTrack?: string
    notes?: string
    source: 'manual' | 'correction'
  }) => Promise<void>
  onCorrectPastAttendance: (params: {
    date: string
    status: LearnerAttendanceRecord['status']
    studyMinutes?: number
    focusTrack?: string
    notes?: string
  }) => Promise<void>
}) {
  const [activeShortcut, setActiveShortcut] = useState<string>('overview')
  const overall = computeOverallLearnerStats(paths, technologies)
  const todayKey = getTodayDateKey()
  const [todayY, todayM] = todayKey.split('-').map(Number)
  const attendanceStats = computeAttendanceMonthStats(attendance, todayY, todayM - 1, todayKey)
  const dailyStats = computeDailyTargetStats(dailyTargets, todayKey)
  const resumeTarget = findResumeTarget(paths)

  const mernPath = paths.find((p) => inferTrackKind(p) === 'mern')
  const dsaPath = paths.find((p) => inferTrackKind(p) === 'dsa')
  const mernStats = mernPath ? computeLearnerPathStats(mernPath) : null
  const dsaStats = dsaPath ? computeLearnerPathStats(dsaPath) : null
  const csSubjects = getCsFundamentalsSubjects(paths)

  let csTotalTopics = 0
  let csCompletedTopics = 0
  let csTotalModules = 0
  for (const s of csSubjects) {
    if (s.path) {
      const ps = computeLearnerPathStats(s.path)
      csTotalTopics += ps.totalTopics
      csCompletedTopics += ps.completedTopics
      csTotalModules += ps.totalModules
    }
  }
  const csPct = csTotalTopics > 0 ? Math.round((csCompletedTopics / csTotalTopics) * 100) : 0

  const distinctTracksCount = Array.from(
    new Set([
      ...(mernPath ? ['mern'] : []),
      ...(dsaPath ? ['dsa'] : []),
      'cs_fundamentals',
      ...paths.filter((p) => inferTrackKind(p) === 'custom').map((p) => p.id),
    ])
  ).length

  const totalSubjectsCount = csSubjects.length + (mernPath ? 1 : 0) + (dsaPath ? 1 : 0)
  const completedAssignments = assignments.filter((a) => a.status === 'Completed').length
  const completedProjects = projects.filter((p) => p.status === 'Completed').length
  const completedMilestones = milestones.filter((m) => m.completed).length
  const recent7dActivityCount = history.filter((h) => h.dateKey <= todayKey).slice(0, 20).length

  const scrollToOverviewSection = (sectionId: string, shortcutKey: string) => {
    setActiveShortcut(shortcutKey)
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const shortcuts: Array<{
    id: string
    label: string
    icon: React.ReactNode
    onClick: () => void
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-3.5 h-3.5" />,
      onClick: () => scrollToOverviewSection('overview-top', 'overview'),
    },
    {
      id: 'attendance',
      label: 'Daily Attendance',
      icon: <CalendarCheck className="w-3.5 h-3.5" />,
      onClick: () => scrollToOverviewSection('overview-attendance', 'attendance'),
    },
    {
      id: 'core_tracks',
      label: 'Core Learning Tracks',
      icon: <Route className="w-3.5 h-3.5" />,
      onClick: () => scrollToOverviewSection('overview-core-tracks', 'core_tracks'),
    },
    {
      id: 'mern',
      label: 'MERN / Full-Stack Development',
      icon: <Code2 className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('mern'),
    },
    {
      id: 'dsa',
      label: 'DSA with C++',
      icon: <BookOpen className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('dsa'),
    },
    {
      id: 'cs_fundamentals',
      label: 'Computer Science Fundamentals',
      icon: <Cpu className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('cs_fundamentals'),
    },
    {
      id: 'study_progress',
      label: 'Study Progress',
      icon: <Flame className="w-3.5 h-3.5" />,
      onClick: () => scrollToOverviewSection('overview-study-progress', 'study_progress'),
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <BarChart3 className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('analytics'),
    },
    {
      id: 'assignments',
      label: 'Assignments',
      icon: <ListChecks className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('assignments'),
    },
    {
      id: 'practice',
      label: 'Practice',
      icon: <Flame className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('practice'),
    },
    {
      id: 'syllabus',
      label: 'Syllabus',
      icon: <FolderTree className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('modules'),
    },
    {
      id: 'history',
      label: 'Learning History',
      icon: <History className="w-3.5 h-3.5" />,
      onClick: () => onNavigate('history'),
    },
  ]

  return (
    <div id="overview-top" className="space-y-6">
      {/* 1. Welcome section and quick statistics */}
      <SectionHeader
        eyebrow="Private Learning Workspace"
        title={profile.displayName ? `Welcome back, ${profile.displayName}` : 'Learning Overview'}
        description={
          profile.targetRole
            ? `${profile.targetRole} · ${profile.studyMotto}`
            : 'Real-time progress, attendance, curriculum tracks, and activity scoped to your UID.'
        }
        action={
          <div className="flex flex-wrap gap-2">
            {resumeTarget && (
              <button
                type="button"
                onClick={() =>
                  onResumeTopic(resumeTarget.path.id, resumeTarget.mod.id, resumeTarget.topic.id)
                }
                className={LEARNER_BTN_PRIMARY}
              >
                <Play className="w-4 h-4" />
                Resume Topic
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToOverviewSection('overview-attendance', 'attendance')}
              className={LEARNER_BTN_SECONDARY}
            >
              <CalendarCheck className="w-3.5 h-3.5 text-[#B4FF39]" />
              {attendanceStats.todayMarked ? 'Present Today ✓' : 'Mark Present'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className={LEARNER_BTN_SECONDARY}
            >
              <Plus className="w-3.5 h-3.5" />
              Today&apos;s Targets
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Overall Progress"
          value={`${overall.overallProgressPct}%`}
          sublabel={`${overall.completedTopics}/${overall.totalTopics} topics · ${overall.pendingTopics} pending`}
          accent
          progressPct={overall.overallProgressPct}
        />
        <StatCard
          label="Tracks & Subjects"
          value={`${distinctTracksCount} / ${totalSubjectsCount}`}
          sublabel={`${overall.totalModules} total modules`}
        />
        <StatCard
          label="Daily Attendance"
          value={`${attendanceStats.overallPct}%`}
          sublabel={`${attendanceStats.totalAttended} present · ${attendanceStats.currentStreak}d streak`}
          progressPct={attendanceStats.overallPct}
        />
        <StatCard
          label="Study Activity & Targets"
          value={`${dailyStats.todayCompleted}/${dailyStats.todayTotal}`}
          sublabel={`${recent7dActivityCount} recent logs · ${dailyStats.streak}d target streak`}
          progressPct={dailyStats.todayPct}
        />
        <StatCard
          label="Assignments & Goals"
          value={`${completedAssignments}/${assignments.length}`}
          sublabel={`${completedProjects}/${projects.length} projects · ${completedMilestones}/${milestones.length} goals`}
        />
      </div>

      {/* 2. Quick navigation shortcuts */}
      <nav
        aria-label="Overview quick navigation shortcuts"
        className={`${LEARNER_CARD_CLASS} !p-3.5 space-y-2`}
      >
        <p className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
          Quick Navigation Shortcuts
        </p>
        <div className="flex flex-wrap gap-2">
          {shortcuts.map((sc) => {
            const isActive = activeShortcut === sc.id
            return (
              <button
                key={sc.id}
                type="button"
                onClick={sc.onClick}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#B4FF39] text-[#0A0B0F] border-[#B4FF39] font-semibold'
                    : 'bg-[#0A0B0F] text-[#D1D5DB] border-white/10 hover:border-[#B4FF39]/40 hover:text-[#B4FF39]'
                }`}
              >
                {sc.icon}
                <span>{sc.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* 3 & 4. Daily Attendance Calendar + Statistics + Interactive Attendance Graph */}
      <section id="overview-attendance" aria-label="Daily Attendance">
        <AttendanceSection
          embedded
          attendance={attendance}
          onMarkAttendance={onMarkAttendance}
          onCorrectPastAttendance={onCorrectPastAttendance}
        />
      </section>

      {/* 5. Core Learning Tracks Overview */}
      <div id="overview-core-tracks" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={LEARNER_CARD_CLASS}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 text-[#B4FF39] flex items-center justify-center">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">MERN / Full-Stack</h3>
                <p className="text-xs text-[#9CA3AF]">Frontend &amp; Backend web stack</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mern')}
              className={LEARNER_BTN_SECONDARY}
            >
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {mernPath && mernStats ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                <span>
                  {mernStats.completedTopics}/{mernStats.totalTopics} topics · {mernStats.totalModules}{' '}
                  modules
                </span>
                <span className="font-mono font-bold text-[#B4FF39]">{mernStats.progressPct}%</span>
              </div>
              <ProgressBar pct={mernStats.progressPct} />
              {mernStats.nextIncompleteLabel && (
                <p className="text-xs text-[#9CA3AF] truncate">
                  Next: <span className="text-white">{mernStats.nextIncompleteLabel}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#9CA3AF]">
              MERN syllabus not initialized yet. Open MERN / Full-Stack to import your syllabus.
            </p>
          )}
        </div>

        <div className={LEARNER_CARD_CLASS}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 text-[#B4FF39] flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">DSA with C++</h3>
                <p className="text-xs text-[#9CA3AF]">90-day, 21-module track</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dsa')}
              className={LEARNER_BTN_SECONDARY}
            >
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {dsaPath && dsaStats ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                <span>
                  {dsaStats.completedTopics}/{dsaStats.totalTopics} topics · {dsaStats.totalModules}{' '}
                  modules
                </span>
                <span className="font-mono font-bold text-[#B4FF39]">{dsaStats.progressPct}%</span>
              </div>
              <ProgressBar pct={dsaStats.progressPct} />
              {dsaStats.nextIncompleteLabel && (
                <p className="text-xs text-[#9CA3AF] truncate">
                  Next: <span className="text-white">{dsaStats.nextIncompleteLabel}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#9CA3AF]">
              90-day DSA C++ syllabus not loaded yet. Open DSA with C++ to import your syllabus.
            </p>
          )}
        </div>

        <div className={LEARNER_CARD_CLASS}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 text-[#B4FF39] flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">CS Fundamentals</h3>
                <p className="text-xs text-[#9CA3AF]">
                  {csSubjects.length} subjects (OOP, CN, DBMS, OS, System Design)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cs_fundamentals')}
              className={LEARNER_BTN_SECONDARY}
            >
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
              <span>
                {csCompletedTopics}/{csTotalTopics} topics · {csTotalModules} modules
              </span>
              <span className="font-mono font-bold text-[#B4FF39]">{csPct}%</span>
            </div>
            <ProgressBar pct={csPct} />
            <div className="flex flex-wrap gap-1">
              {csSubjects.slice(0, 5).map((sub) => (
                <span
                  key={sub.subjectId}
                  className="px-2 py-0.5 rounded bg-[#0A0B0F] border border-white/10 text-[10px] font-mono text-[#D1D5DB]"
                >
                  {sub.shortCode}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 6. Learning Progress & Analytics Snapshots (Resume + Paths + Today's Targets) */}
      <div id="overview-study-progress" className="space-y-4">
        {resumeTarget ? (
          <div className="rounded-2xl border border-[#B4FF39]/30 bg-gradient-to-r from-[#B4FF39]/10 via-[#12141C] to-[#12141C] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#B4FF39]">
                <Flame className="w-3.5 h-3.5" />
                Resume Where You Left Off
              </span>
              <h3 className="text-lg font-bold text-white">{resumeTarget.topic.title}</h3>
              <p className="text-xs text-[#9CA3AF]">
                {resumeTarget.path.title} → {resumeTarget.mod.title}
                {resumeTarget.topic.submodule ? ` · ${resumeTarget.topic.submodule}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onResumeTopic(resumeTarget.path.id, resumeTarget.mod.id, resumeTarget.topic.id)
              }
              className={LEARNER_BTN_PRIMARY}
            >
              <Play className="w-4 h-4" />
              Continue Learning
            </button>
          </div>
        ) : null}

        <div className={LEARNER_CARD_CLASS}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-bold text-white">Active Learning Paths ({paths.length})</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className={LEARNER_BTN_SECONDARY}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Full Analytics
              </button>
              <button
                type="button"
                onClick={() => onNavigate('paths')}
                className={LEARNER_BTN_SECONDARY}
              >
                Manage Paths
              </button>
            </div>
          </div>
          {paths.length === 0 ? (
            <EmptyGuide
              title="Your Learner Studio starts clean"
              instruction="Create a Learning Path or import a syllabus JSON into MERN, DSA, or CS Fundamentals."
              actionLabel="Go to Learning Paths"
              onAction={() => onNavigate('paths')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paths.map((p) => {
                const s = computeLearnerPathStats(p)
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-mono uppercase text-[#B4FF39]">
                          {p.subjectName
                            ? `${p.parentTrackTitle || 'Track'} · ${p.subjectName}`
                            : `${p.technology} · ${p.difficulty}`}
                        </span>
                        <h4 className="font-bold text-white text-sm">{p.title}</h4>
                      </div>
                      <span className="text-xs font-mono font-bold text-white">{s.progressPct}%</span>
                    </div>
                    <ProgressBar pct={s.progressPct} height="h-1.5" />
                    <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                      <span>
                        {s.completedTopics}/{s.totalTopics} topics · {s.totalModules} modules
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const firstTarget = findResumeTarget([p])
                          if (firstTarget) {
                            onResumeTopic(p.id, firstTarget.mod.id, firstTarget.topic.id)
                          } else if (inferTrackKind(p) === 'cs_fundamentals') {
                            onNavigate('cs_fundamentals')
                          } else {
                            onNavigate('modules')
                          }
                        }}
                        className="text-[#B4FF39] font-semibold hover:underline cursor-pointer"
                      >
                        {s.nextIncompleteLabel ? 'Resume →' : 'Open →'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* 7. Today's Targets + Recent Learning Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={LEARNER_CARD_CLASS}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Today&apos;s Daily Targets</h3>
              <p className="text-xs text-[#9CA3AF]">{todayKey}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className={LEARNER_BTN_SECONDARY}
            >
              Manage All
            </button>
          </div>
          {dailyStats.todayTargets.length === 0 ? (
            <EmptyGuide
              title="No targets scheduled for today"
              instruction="Add today's study goals in Daily Targets & Tasks to track daily execution."
              actionLabel="Add Daily Target"
              onAction={() => onNavigate('daily')}
            />
          ) : (
            <div className="space-y-2.5">
              {dailyStats.todayTargets.slice(0, 6).map((target) => (
                <button
                  key={target.id}
                  type="button"
                  onClick={() => onToggleDailyTarget(target)}
                  className="w-full text-left rounded-xl border border-white/10 bg-[#0A0B0F] p-3 flex items-center justify-between gap-3 hover:border-[#B4FF39]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {target.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#B4FF39] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          target.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                        }`}
                      >
                        {target.title}
                      </p>
                      <p className="text-[11px] text-[#9CA3AF]">
                        {target.track} · {target.priority} priority
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={LEARNER_CARD_CLASS}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Recent Learning Activity</h3>
              <p className="text-xs text-[#9CA3AF]">Latest completed topics, attendance, targets, and sessions</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className={LEARNER_BTN_SECONDARY}
            >
              Full History
            </button>
          </div>
          {history.length === 0 ? (
            <EmptyGuide
              title="No recorded activity yet"
              instruction="Complete a topic, mark attendance, finish a daily target, or log a study session to build your learning timeline."
            />
          ) : (
            <div className="space-y-2.5">
              {history.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase text-[#B4FF39]">
                      {item.action} {item.track ? `· ${item.track}` : ''}
                    </span>
                    <p className="text-sm font-medium text-white truncate">{item.title}</p>
                    {item.detail && (
                      <p className="text-xs text-[#9CA3AF] truncate">{item.detail}</p>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-[#6B7280] shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.dateKey}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
