'use client'

import {
  CheckCircle2,
  Circle,
  Code2,
  BookOpen,
  Flame,
  Play,
  Plus,
  ArrowRight,
  Clock,
} from 'lucide-react'
import {
  computeDailyTargetStats,
  computeLearnerPathStats,
  computeOverallLearnerStats,
  findResumeTarget,
  getTodayDateKey,
  inferTrackKind,
  type LearnerAssignment,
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
import type { LearnerTab } from '@/components/learner/LearnerSidebar'

export function OverviewSection({
  paths,
  technologies,
  milestones,
  dailyTargets,
  assignments,
  projects,
  history,
  profile,
  onNavigate,
  onResumeTopic,
  onToggleDailyTarget,
}: {
  paths: LearnerPath[]
  technologies: LearnerTechnology[]
  milestones: LearnerMilestone[]
  dailyTargets: LearnerDailyTarget[]
  assignments: LearnerAssignment[]
  projects: LearnerProject[]
  history: LearnerHistoryEntry[]
  profile: LearnerProfileSettings
  onNavigate: (tab: LearnerTab) => void
  onResumeTopic: (pathId: string, modId: string, topicId: string) => void
  onToggleDailyTarget: (target: LearnerDailyTarget) => void
}) {
  const overall = computeOverallLearnerStats(paths, technologies)
  const todayKey = getTodayDateKey()
  const dailyStats = computeDailyTargetStats(dailyTargets, todayKey)
  const resumeTarget = findResumeTarget(paths)

  const mernPath = paths.find((p) => inferTrackKind(p) === 'mern')
  const dsaPath = paths.find((p) => inferTrackKind(p) === 'dsa')
  const mernStats = mernPath ? computeLearnerPathStats(mernPath) : null
  const dsaStats = dsaPath ? computeLearnerPathStats(dsaPath) : null

  const completedAssignments = assignments.filter((a) => a.status === 'Completed').length
  const completedProjects = projects.filter((p) => p.status === 'Completed').length
  const completedMilestones = milestones.filter((m) => m.completed).length

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Private Learning Workspace"
        title={profile.displayName ? `Welcome back, ${profile.displayName}` : 'Learning Overview'}
        description={
          profile.targetRole
            ? `${profile.targetRole} · ${profile.studyMotto}`
            : 'Real-time progress, daily targets, curriculum tracks, and activity scoped to your UID.'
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
              onClick={() => onNavigate('daily')}
              className={LEARNER_BTN_SECONDARY}
            >
              <Plus className="w-3.5 h-3.5" />
              Today&apos;s Targets
            </button>
          </div>
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Overall Progress"
          value={`${overall.overallProgressPct}%`}
          sublabel={`${overall.completedTopics}/${overall.totalTopics} topics · ${overall.pendingTopics} pending`}
          accent
          progressPct={overall.overallProgressPct}
        />
        <StatCard
          label="Today's Targets"
          value={`${dailyStats.todayCompleted}/${dailyStats.todayTotal}`}
          sublabel={`${dailyStats.todayPct}% done · ${dailyStats.streak}d streak`}
          progressPct={dailyStats.todayPct}
        />
        <StatCard
          label="Assignments & Projects"
          value={`${completedAssignments}/${assignments.length}`}
          sublabel={`${completedProjects}/${projects.length} projects completed`}
        />
        <StatCard
          label="Goals & Milestones"
          value={`${completedMilestones}/${milestones.length}`}
          sublabel={`${overall.totalPaths} active paths · ${technologies.length} skills`}
        />
      </div>

      {/* Resume Learning Banner */}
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

      {/* Core Tracks Spotlight (MERN + DSA C++) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={LEARNER_CARD_CLASS}>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 text-[#B4FF39] flex items-center justify-center">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">MERN / Full-Stack</h3>
                <p className="text-xs text-[#9CA3AF]">9-module web engineering curriculum</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mern')}
              className={LEARNER_BTN_SECONDARY}
            >
              Open Track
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
              MERN syllabus not initialized yet. Open the MERN / Full-Stack track to initialize or
              import your syllabus.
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
                <p className="text-xs text-[#9CA3AF]">90-day, 21-module problem solving track</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dsa')}
              className={LEARNER_BTN_SECONDARY}
            >
              Open Track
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
              90-day DSA C++ syllabus not loaded yet. Open the DSA with C++ track to import your
              21-module syllabus.
            </p>
          )}
        </div>
      </div>

      {/* Today's Targets + Recent Learning Activity */}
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
              <h3 className="text-base font-bold text-white">Recent Learning History</h3>
              <p className="text-xs text-[#9CA3AF]">Latest completed topics, targets, and sessions</p>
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
              instruction="Complete a topic, daily target, assignment, or log a study session to build your learning timeline."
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

      {/* All Paths Summary */}
      <div className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">Active Learning Paths ({paths.length})</h3>
          <button
            type="button"
            onClick={() => onNavigate('paths')}
            className={LEARNER_BTN_SECONDARY}
          >
            Manage Paths
          </button>
        </div>
        {paths.length === 0 ? (
          <EmptyGuide
            title="Your Learner Studio starts clean"
            instruction="Create a Learning Path or import a syllabus JSON into MERN / Full-Stack or DSA with C++."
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
                        {p.technology} · {p.difficulty}
                      </span>
                      <h4 className="font-bold text-white text-sm">{p.title}</h4>
                    </div>
                    <span className="text-xs font-mono font-bold text-white">{s.progressPct}%</span>
                  </div>
                  <ProgressBar pct={s.progressPct} height="h-1.5" />
                  <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                    <span>
                      {s.completedTopics}/{s.totalTopics} topics · {s.completedTasks}/{s.totalTasks}{' '}
                      tasks
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const firstTarget = findResumeTarget([p])
                        if (firstTarget) {
                          onResumeTopic(p.id, firstTarget.mod.id, firstTarget.topic.id)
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
  )
}
