'use client'

import { useState } from 'react'
import { SKILL_LEVELS, type SkillLevel } from '@/lib/growth-data'
import {
  computeDailyTargetStats,
  computeLearnerModuleStats,
  computeLearnerPathStats,
  computeOverallLearnerStats,
  getTodayDateKey,
  type LearnerAssignment,
  type LearnerDailyTarget,
  type LearnerHistoryEntry,
  type LearnerHistoryKind,
  type LearnerMilestone,
  type LearnerPath,
  type LearnerProfileSettings,
  type LearnerProject,
  type LearnerTechnology,
} from '@/lib/learner-data'
import {
  EmptyGuide,
  LEARNER_BTN_DANGER,
  LEARNER_BTN_PRIMARY,
  LEARNER_BTN_SECONDARY,
  LEARNER_CARD_CLASS,
  LEARNER_INPUT_CLASS,
  ProgressBar,
  SectionHeader,
  StatCard,
} from '@/components/learner/LearnerUI'
import type { LearnerTab } from '@/components/learner/LearnerSidebar'
import {
  CheckCircle2,
  Circle,
  Clock,
  Download,
  History,
  Plus,
  Save,
  ShieldCheck,
} from 'lucide-react'

export function ProgressAnalyticsSection({
  paths,
  technologies,
  dailyTargets,
  assignments,
  projects,
  milestones,
  onNavigate,
}: {
  paths: LearnerPath[]
  technologies: LearnerTechnology[]
  dailyTargets: LearnerDailyTarget[]
  assignments: LearnerAssignment[]
  projects: LearnerProject[]
  milestones: LearnerMilestone[]
  onNavigate: (tab: LearnerTab) => void
}) {
  const overall = computeOverallLearnerStats(paths, technologies)
  const dailyStats = computeDailyTargetStats(dailyTargets)
  const completedAssignments = assignments.filter((a) => a.status === 'Completed').length
  const completedProjects = projects.filter((p) => p.status === 'Completed').length
  const completedMilestones = milestones.filter((m) => m.completed).length

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Performance Metrics"
        title="Progress Analytics"
        description="Real-time analytics across learning paths, modules, topics, daily execution, assignments, and projects."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Overall Curriculum"
          value={`${overall.overallProgressPct}%`}
          sublabel={`${overall.completedTopics}/${overall.totalTopics} topics completed`}
          accent
          progressPct={overall.overallProgressPct}
        />
        <StatCard
          label="Pending Topics"
          value={overall.pendingTopics}
          sublabel={`${overall.pendingTasks} pending topic tasks`}
        />
        <StatCard
          label="Assignments Done"
          value={`${completedAssignments}/${assignments.length}`}
          sublabel={`${completedProjects}/${projects.length} projects shipped`}
        />
        <StatCard
          label="Milestones & Streak"
          value={`${completedMilestones}/${milestones.length}`}
          sublabel={`${dailyStats.streak}-day target streak`}
        />
      </div>

      {/* 7-Day Daily Target Execution Bar Chart */}
      <div className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-white">7-Day Daily Target Completion</h3>
            <p className="text-xs text-[#9CA3AF]">
              Completed vs scheduled daily targets over the past 7 days
            </p>
          </div>
          <span className="text-xs font-mono text-[#B4FF39]">
            Today: {dailyStats.todayCompleted}/{dailyStats.todayTotal} ({dailyStats.todayPct}%)
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
          {dailyStats.last7Days.map((day) => (
            <div key={day.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[10px] font-mono text-[#9CA3AF]">
                {day.total > 0 ? `${day.completed}/${day.total}` : '0'}
              </span>
              <div className="w-full max-w-[36px] h-20 rounded-lg bg-[#0A0B0F] border border-white/10 flex items-end overflow-hidden">
                <div
                  className="w-full bg-[#B4FF39] transition-all duration-300"
                  style={{ height: `${day.pct}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-[#9CA3AF]">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Path & Module Progress Breakdown */}
      {paths.length === 0 ? (
        <EmptyGuide
          title="No curriculum paths tracked yet"
          instruction="Create a Learning Path or import your MERN / DSA syllabus to inspect module-wise completion charts."
          actionLabel="Go to Learning Paths"
          onAction={() => onNavigate('paths')}
        />
      ) : (
        <div className="space-y-4">
          {paths.map((p) => {
            const pStats = computeLearnerPathStats(p)
            const mods = Object.values(p.modules || {}).sort((a, b) => a.order - b.order)
            return (
              <div key={p.id} className={`${LEARNER_CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-white">{p.title}</h3>
                    <p className="text-xs text-[#9CA3AF]">
                      {pStats.completedTopics} completed · {pStats.pendingTopics} pending ·{' '}
                      {pStats.completedTasks}/{pStats.totalTasks} tasks
                    </p>
                  </div>
                  <span className="text-lg font-mono font-bold text-[#B4FF39]">
                    {pStats.progressPct}%
                  </span>
                </div>
                <ProgressBar pct={pStats.progressPct} height="h-2.5" />

                {mods.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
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

export function LearningHistorySection({
  history,
  onLogSession,
  onDeleteHistoryEntry,
}: {
  history: LearnerHistoryEntry[]
  onLogSession: (entry: {
    title: string
    track: string
    durationMinutes?: number
    detail: string
    dateKey: string
  }) => Promise<void>
  onDeleteHistoryEntry: (entry: LearnerHistoryEntry) => Promise<void>
}) {
  const todayKey = getTodayDateKey()
  const [title, setTitle] = useState('')
  const [track, setTrack] = useState('MERN')
  const [duration, setDuration] = useState('45')
  const [dateKey, setDateKey] = useState(todayKey)
  const [detail, setDetail] = useState('')
  const [kindFilter, setKindFilter] = useState<'all' | LearnerHistoryKind>('all')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      const mins = Number(duration)
      await onLogSession({
        title: title.trim(),
        track: track.trim() || 'General',
        durationMinutes: Number.isFinite(mins) && mins > 0 ? mins : undefined,
        detail: detail.trim(),
        dateKey: dateKey || todayKey,
      })
      setTitle('')
      setDetail('')
    } finally {
      setSaving(false)
    }
  }

  const filtered =
    kindFilter === 'all' ? history : history.filter((h) => h.kind === kindFilter)

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Activity Timeline"
        title="Learning History"
        description="Chronological audit trail of completed topics, daily targets, assignments, projects, milestones, and manual study sessions."
      />

      <form onSubmit={handleSubmit} className={LEARNER_CARD_CLASS}>
        <h3 className="text-base font-bold text-white mb-4">Log Study Session</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What did you study or practice?"
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <input
            type="text"
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            placeholder="Track (MERN, DSA...)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="number"
            min={5}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Minutes"
            className={LEARNER_INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="Key outcome or notes..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Logging...' : 'Log Session'}
          </button>
        </div>
      </form>

      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#B4FF39]" />
            Activity Feed ({filtered.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'topic', label: 'Topics' },
                { id: 'daily_target', label: 'Daily Targets' },
                { id: 'assignment', label: 'Assignments' },
                { id: 'project', label: 'Projects' },
                { id: 'milestone', label: 'Milestones' },
                { id: 'session', label: 'Sessions' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setKindFilter(f.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                  kindFilter === f.id
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyGuide
            title="No learning history recorded yet"
            instruction="Completions across topics, daily targets, assignments, projects, and manual sessions appear here automatically."
          />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#B4FF39]/10 text-[#B4FF39]">
                      {entry.action}
                    </span>
                    {entry.track && (
                      <span className="text-[10px] font-mono text-[#9CA3AF]">{entry.track}</span>
                    )}
                    {entry.durationMinutes && (
                      <span className="text-[10px] font-mono text-[#9CA3AF]">
                        · {entry.durationMinutes} min
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">{entry.title}</p>
                  {entry.detail && <p className="text-xs text-[#9CA3AF]">{entry.detail}</p>}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-[#9CA3AF] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {entry.dateKey}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryEntry(entry)}
                    className={LEARNER_BTN_DANGER}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function GoalsAndMilestonesSection({
  milestones,
  onSaveGoal,
  onToggleGoal,
  onDeleteGoal,
}: {
  milestones: LearnerMilestone[]
  onSaveGoal: (goal: LearnerMilestone, isNew: boolean) => Promise<void>
  onToggleGoal: (goal: LearnerMilestone) => Promise<void>
  onDeleteGoal: (goal: LearnerMilestone) => Promise<void>
}) {
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null)
  const [goalTitle, setGoalTitle] = useState('')
  const [goalCategory, setGoalCategory] = useState('Skill Mastery')
  const [goalDate, setGoalDate] = useState('')
  const [goalNotes, setGoalNotes] = useState('')
  const [goalCompleted, setGoalCompleted] = useState(false)
  const [saving, setSaving] = useState(false)

  const resetForm = () => {
    setEditingGoalId(null)
    setGoalTitle('')
    setGoalCategory('Skill Mastery')
    setGoalDate('')
    setGoalNotes('')
    setGoalCompleted(false)
  }

  const startEdit = (g: LearnerMilestone) => {
    setEditingGoalId(g.id)
    setGoalTitle(g.title)
    setGoalCategory(g.category)
    setGoalDate(g.targetDate)
    setGoalNotes(g.notes)
    setGoalCompleted(g.completed)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!goalTitle.trim()) return
    setSaving(true)
    try {
      const id = editingGoalId ?? `goal_${Date.now()}`
      await onSaveGoal(
        {
          id,
          title: goalTitle.trim(),
          category: goalCategory.trim() || 'General',
          targetDate: goalDate,
          completed: goalCompleted,
          notes: goalNotes.trim(),
          updatedAt: new Date().toISOString(),
        },
        !editingGoalId
      )
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const completedCount = milestones.filter((m) => m.completed).length

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Long-Term Direction"
        title="Goals & Milestones"
        description="Define measurable engineering checkpoints and track milestone completion over time."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Milestones" value={milestones.length} />
        <StatCard
          label="Achieved"
          value={completedCount}
          accent
          progressPct={
            milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0
          }
        />
        <StatCard label="Remaining" value={milestones.length - completedCount} />
      </div>

      <form onSubmit={handleSubmit} className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            {editingGoalId ? 'Edit Milestone' : 'Add Milestone'}
          </h3>
          {editingGoalId && (
            <button type="button" onClick={resetForm} className={LEARNER_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <input
            type="text"
            required
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            placeholder="Milestone title..."
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            value={goalCategory}
            onChange={(e) => setGoalCategory(e.target.value)}
            placeholder="Category (MERN, DSA, Career...)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="date"
            value={goalDate}
            onChange={(e) => setGoalDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
        </div>
        <div className="mb-4">
          <input
            type="text"
            value={goalNotes}
            onChange={(e) => setGoalNotes(e.target.value)}
            placeholder="Success criteria or private notes..."
            className={LEARNER_INPUT_CLASS}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
            <input
              type="checkbox"
              checked={goalCompleted}
              onChange={(e) => setGoalCompleted(e.target.checked)}
              className="rounded border-white/20 text-[#B4FF39]"
            />
            Mark milestone completed
          </label>
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingGoalId ? 'Update Milestone' : 'Add Milestone'}
          </button>
        </div>
      </form>

      <div className={LEARNER_CARD_CLASS}>
        <h3 className="text-lg font-bold text-white mb-4">
          Personal Milestones ({milestones.length})
        </h3>
        {milestones.length === 0 ? (
          <EmptyGuide
            title="No milestones created yet"
            instruction="Add your first learning target above to start tracking milestones."
          />
        ) : (
          <div className="space-y-3">
            {milestones.map((goal) => (
              <div
                key={goal.id}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleGoal(goal)}
                    className="cursor-pointer mt-0.5"
                    aria-label={`Toggle milestone ${goal.title}`}
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#B4FF39]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#9CA3AF]" />
                    )}
                  </button>
                  <div>
                    <p
                      className={`font-semibold text-sm ${
                        goal.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                      }`}
                    >
                      {goal.title}
                    </p>
                    <p className="text-xs text-[#9CA3AF]">
                      {goal.category}
                      {goal.targetDate ? ` · Target ${goal.targetDate}` : ''}
                    </p>
                    {goal.notes && <p className="text-xs text-[#D1D5DB] mt-0.5">{goal.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(goal)}
                    className={LEARNER_BTN_SECONDARY}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal)}
                    className={LEARNER_BTN_DANGER}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ProfileSettingsSection({
  userEmail,
  userUid,
  profile,
  technologies,
  onSaveProfile,
  onSaveTech,
  onDeleteTech,
  onExportBackup,
}: {
  userEmail: string
  userUid: string
  profile: LearnerProfileSettings
  technologies: LearnerTechnology[]
  onSaveProfile: (next: LearnerProfileSettings) => Promise<void>
  onSaveTech: (tech: LearnerTechnology) => Promise<void>
  onDeleteTech: (tech: LearnerTechnology) => Promise<void>
  onExportBackup: () => void
}) {
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [targetRole, setTargetRole] = useState(profile.targetRole)
  const [dailyTargetGoal, setDailyTargetGoal] = useState(String(profile.dailyTargetGoal))
  const [dailyStudyMinutesGoal, setDailyStudyMinutesGoal] = useState(
    String(profile.dailyStudyMinutesGoal)
  )
  const [focusTrack, setFocusTrack] = useState<LearnerProfileSettings['focusTrack']>(
    profile.focusTrack
  )
  const [studyMotto, setStudyMotto] = useState(profile.studyMotto)
  const [savingProfile, setSavingProfile] = useState(false)

  // Tech queue form (preserves existing /learnerData/<uid>/technologies functionality)
  const [editingTechId, setEditingTechId] = useState<string | null>(null)
  const [techName, setTechName] = useState('')
  const [techCategory, setTechCategory] = useState('Frontend')
  const [techLevel, setTechLevel] = useState<SkillLevel>('Beginner')
  const [techStatus, setTechStatus] = useState<LearnerTechnology['status']>('Learning')
  const [techGoal, setTechGoal] = useState('')

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await onSaveProfile({
        displayName: displayName.trim(),
        targetRole: targetRole.trim() || 'Full-Stack MERN & DSA Engineer',
        dailyTargetGoal: Math.max(1, Number(dailyTargetGoal) || 3),
        dailyStudyMinutesGoal: Math.max(15, Number(dailyStudyMinutesGoal) || 120),
        focusTrack,
        studyMotto: studyMotto.trim(),
        updatedAt: new Date().toISOString(),
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const handleTechSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!techName.trim()) return
    await onSaveTech({
      id: editingTechId ?? `ltech_${Date.now()}`,
      name: techName.trim(),
      category: techCategory.trim() || 'General',
      level: techLevel,
      goal: techGoal.trim(),
      status: techStatus,
      notes: '',
      updatedAt: new Date().toISOString(),
    })
    setEditingTechId(null)
    setTechName('')
    setTechGoal('')
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Account & Preferences"
        title="Profile & Settings"
        description="Configure your learner profile, daily study targets, UID workspace isolation details, and skill queue."
        action={
          <button type="button" onClick={onExportBackup} className={LEARNER_BTN_SECONDARY}>
            <Download className="w-4 h-4" />
            Export Workspace JSON
          </button>
        }
      />

      <div className={`${LEARNER_CARD_CLASS} grid grid-cols-1 md:grid-cols-2 gap-4 text-sm`}>
        <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4">
          <p className="text-xs font-mono text-[#9CA3AF] uppercase flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B4FF39]" />
            Authenticated Learner Account
          </p>
          <p className="font-semibold text-white mt-1 break-all">{userEmail}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4">
          <p className="text-xs font-mono text-[#9CA3AF] uppercase">Isolated RTDB Path</p>
          <p className="font-mono text-xs text-[#B4FF39] mt-1 break-all">
            /learnerData/{userUid}
          </p>
        </div>
      </div>

      <form onSubmit={handleProfileSubmit} className={LEARNER_CARD_CLASS}>
        <h3 className="text-base font-bold text-white mb-4">Learner Profile &amp; Daily Goals</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Farid"
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Target Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Focus Track</label>
            <select
              value={focusTrack}
              onChange={(e) =>
                setFocusTrack(e.target.value as LearnerProfileSettings['focusTrack'])
              }
              className={LEARNER_INPUT_CLASS}
            >
              <option value="Both">MERN &amp; DSA C++</option>
              <option value="MERN">MERN / Full-Stack</option>
              <option value="DSA">DSA with C++</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">
              Daily Target Count Goal
            </label>
            <input
              type="number"
              min={1}
              max={25}
              value={dailyTargetGoal}
              onChange={(e) => setDailyTargetGoal(e.target.value)}
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">
              Daily Study Minutes Goal
            </label>
            <input
              type="number"
              min={15}
              max={720}
              value={dailyStudyMinutesGoal}
              onChange={(e) => setDailyStudyMinutesGoal(e.target.value)}
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Study Motto</label>
            <input
              type="text"
              value={studyMotto}
              onChange={(e) => setStudyMotto(e.target.value)}
              className={LEARNER_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className={LEARNER_BTN_PRIMARY}>
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Profile Settings'}
          </button>
        </div>
      </form>

      {/* Personal Tech Study Queue */}
      <div className={LEARNER_CARD_CLASS}>
        <h3 className="text-base font-bold text-white mb-4">
          Tracked Technologies Queue ({technologies.length})
        </h3>
        <form onSubmit={handleTechSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <input
            type="text"
            required
            value={techName}
            onChange={(e) => setTechName(e.target.value)}
            placeholder="Technology (Docker, Redis...)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            value={techCategory}
            onChange={(e) => setTechCategory(e.target.value)}
            placeholder="Category"
            className={LEARNER_INPUT_CLASS}
          />
          <select
            value={techLevel}
            onChange={(e) => setTechLevel(e.target.value as SkillLevel)}
            className={LEARNER_INPUT_CLASS}
          >
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
          <select
            value={techStatus}
            onChange={(e) => setTechStatus(e.target.value as LearnerTechnology['status'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="Queued">Queued</option>
            <option value="Learning">Learning</option>
            <option value="Practicing">Practicing</option>
            <option value="Completed">Completed</option>
          </select>
          <button type="submit" className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {editingTechId ? 'Update' : 'Add Skill'}
          </button>
        </form>

        {technologies.length === 0 ? (
          <EmptyGuide
            title="No technologies queued yet"
            instruction="Add any language, framework, or CS topic to track your personal skill progression."
          />
        ) : (
          <div className="space-y-2.5">
            {technologies.map((tech) => (
              <div
                key={tech.id}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-white">{tech.name}</span>
                  <span className="px-2 py-0.5 text-[11px] font-mono rounded-full bg-[#B4FF39]/10 text-[#B4FF39]">
                    {tech.category}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] rounded-full bg-[#181B25] text-[#D1D5DB]">
                    {tech.level} · {tech.status}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTechId(tech.id)
                      setTechName(tech.name)
                      setTechCategory(tech.category)
                      setTechLevel(tech.level)
                      setTechStatus(tech.status)
                      setTechGoal(tech.goal)
                    }}
                    className={LEARNER_BTN_SECONDARY}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTech(tech)}
                    className={LEARNER_BTN_DANGER}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
