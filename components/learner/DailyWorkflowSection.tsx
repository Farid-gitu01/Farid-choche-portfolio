'use client'

import { useState } from 'react'
import { DIFFICULTY_LEVELS, type DifficultyLevel } from '@/lib/growth-data'
import {
  computeDailyTargetStats,
  getTodayDateKey,
  type AssignmentTrack,
  type DailyTargetTrack,
  type LearnerAssignment,
  type LearnerDailyTarget,
  type LearnerModule,
  type LearnerPath,
  type LearnerTask,
  type LearnerTopic,
} from '@/lib/learner-data'
import {
  EmptyGuide,
  LEARNER_BTN_DANGER,
  LEARNER_BTN_PRIMARY,
  LEARNER_BTN_SECONDARY,
  LEARNER_CARD_CLASS,
  LEARNER_INPUT_CLASS,
  SectionHeader,
  StatCard,
} from '@/components/learner/LearnerUI'
import { CheckCircle2, Circle, ExternalLink, Plus, Trash2 } from 'lucide-react'

const DAILY_TRACKS: DailyTargetTrack[] = [
  'MERN',
  'DSA',
  'Project',
  'Assignment',
  'Revision',
  'General',
]

const ASSIGNMENT_TRACKS: AssignmentTrack[] = [
  'MERN',
  'DSA',
  'Frontend',
  'Backend',
  'CS Fundamentals',
  'General',
]

export function DailyTargetsSection({
  targets,
  paths,
  onSaveTarget,
  onToggleTarget,
  onDeleteTarget,
  onToggleTopicTask,
}: {
  targets: LearnerDailyTarget[]
  paths: LearnerPath[]
  onSaveTarget: (target: LearnerDailyTarget, isNew: boolean) => Promise<void>
  onToggleTarget: (target: LearnerDailyTarget) => Promise<void>
  onDeleteTarget: (target: LearnerDailyTarget) => Promise<void>
  onToggleTopicTask: (path: LearnerPath, modId: string, topicId: string, taskId: string) => Promise<void>
}) {
  const todayKey = getTodayDateKey()
  const stats = computeDailyTargetStats(targets, todayKey)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(todayKey)
  const [track, setTrack] = useState<DailyTargetTrack>('MERN')
  const [priority, setPriority] = useState<LearnerDailyTarget['priority']>('Medium')
  const [minutes, setMinutes] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const [viewMode, setViewMode] = useState<'today' | 'pending' | 'completed' | 'by_date'>('today')
  const [selectedDate, setSelectedDate] = useState(todayKey)

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setDate(todayKey)
    setTrack('MERN')
    setPriority('Medium')
    setMinutes('')
    setNotes('')
  }

  const startEdit = (t: LearnerDailyTarget) => {
    setEditingId(t.id)
    setTitle(t.title)
    setDate(t.date)
    setTrack(t.track)
    setPriority(t.priority)
    setMinutes(t.estimatedMinutes ? String(t.estimatedMinutes) : '')
    setNotes(t.notes)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const existing = editingId ? targets.find((t) => t.id === editingId) : undefined
      const id = editingId ?? `dt_${Date.now()}`
      const mins = Number(minutes)
      const entry: LearnerDailyTarget = {
        id,
        title: title.trim(),
        date: date || todayKey,
        track,
        priority,
        estimatedMinutes: Number.isFinite(mins) && mins > 0 ? mins : undefined,
        completed: existing?.completed ?? false,
        completedAt: existing?.completedAt,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      await onSaveTarget(entry, !editingId)
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const visibleTargets = targets.filter((t) => {
    if (viewMode === 'today') return t.date === todayKey
    if (viewMode === 'pending') return !t.completed
    if (viewMode === 'completed') return t.completed
    return t.date === selectedDate
  })

  // Topic-level pending tasks across curriculum
  const topicTasks: {
    path: LearnerPath
    mod: LearnerModule
    topic: LearnerTopic
    task: LearnerTask
  }[] = []
  for (const path of paths) {
    for (const mod of Object.values(path.modules || {})) {
      for (const topic of Object.values(mod.topics || {})) {
        for (const task of Object.values(topic.tasks || {})) {
          topicTasks.push({ path, mod, topic, task })
        }
      }
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Daily Execution"
        title="Daily Targets & Tasks"
        description="Plan today's study targets, update or check off pending work, review past daily completion, and track curriculum tasks."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Today's Completion"
          value={`${stats.todayPct}%`}
          sublabel={`${stats.todayCompleted}/${stats.todayTotal} targets done today`}
          accent
          progressPct={stats.todayPct}
        />
        <StatCard
          label="Pending Targets"
          value={stats.pendingTargets.length}
          sublabel={`${stats.overdueTargets.length} from previous days`}
        />
        <StatCard
          label="Completed All-Time"
          value={stats.completedTargets.length}
          sublabel="Persisted to your UID"
        />
        <StatCard
          label="Consistency Streak"
          value={`${stats.streak} day${stats.streak === 1 ? '' : 's'}`}
          sublabel="Days with >= 1 completed target"
        />
      </div>

      {/* Add / Edit Daily Target Form */}
      <form onSubmit={handleSubmit} className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Update Daily Target' : 'Add Daily Target'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className={LEARNER_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What will you complete?"
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value as DailyTargetTrack)}
            className={LEARNER_INPUT_CLASS}
          >
            {DAILY_TRACKS.map((tr) => (
              <option key={tr} value={tr}>
                {tr}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as LearnerDailyTarget['priority'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="number"
            min={5}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            placeholder="Est. minutes (e.g., 45)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes or target outcome..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Target' : 'Add Target'}
          </button>
        </div>
      </form>

      {/* Daily Targets List */}
      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            Targets ({visibleTargets.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'today', label: `Today (${stats.todayTotal})` },
                { id: 'pending', label: `Pending (${stats.pendingTargets.length})` },
                { id: 'completed', label: `Completed (${stats.completedTargets.length})` },
                { id: 'by_date', label: 'Review by Date' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  viewMode === tab.id
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
            {viewMode === 'by_date' && (
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#0A0B0F] border border-white/15 text-xs text-white"
              />
            )}
          </div>
        </div>

        {visibleTargets.length === 0 ? (
          <EmptyGuide
            title="No targets in this view"
            instruction="Add a daily target above or switch tabs to review pending or past targets."
          />
        ) : (
          <div className="space-y-2.5">
            {visibleTargets.map((target) => (
              <div
                key={target.id}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 flex-1 min-w-[200px]">
                  <button
                    type="button"
                    onClick={() => onToggleTarget(target)}
                    className="mt-0.5 cursor-pointer shrink-0"
                    aria-label={`Toggle target ${target.title}`}
                  >
                    {target.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#B4FF39]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#9CA3AF]" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#B4FF39]/10 text-[#B4FF39]">
                        {target.track}
                      </span>
                      <span className="text-[10px] font-mono text-[#9CA3AF]">
                        {target.date} · {target.priority}
                        {target.estimatedMinutes ? ` · ${target.estimatedMinutes}m` : ''}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-medium mt-1 ${
                        target.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                      }`}
                    >
                      {target.title}
                    </p>
                    {target.notes && (
                      <p className="text-xs text-[#9CA3AF] mt-0.5">{target.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(target)}
                    className={LEARNER_BTN_SECONDARY}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTarget(target)}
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

      {/* Topic-Linked Tasks Quick View */}
      {topicTasks.length > 0 && (
        <div className={LEARNER_CARD_CLASS}>
          <h3 className="text-base font-bold text-white mb-3">
            Curriculum Topic Tasks ({topicTasks.filter((t) => !t.task.completed).length} pending /{' '}
            {topicTasks.length} total)
          </h3>
          <div className="space-y-2">
            {topicTasks.map(({ path, mod, topic, task }) => (
              <div
                key={`${topic.id}-${task.id}`}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3 flex items-center justify-between gap-3"
              >
                <label className="flex items-start gap-3 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTopicTask(path, mod.id, topic.id, task.id)}
                    className="mt-1 rounded border-white/20 text-[#B4FF39]"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        task.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                      }`}
                    >
                      [{task.taskType}] {task.title}
                    </p>
                    <p className="text-xs text-[#9CA3AF] truncate">
                      {path.title} → {mod.title} → {topic.title}
                    </p>
                  </div>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function AssignmentsSection({
  assignments,
  onSaveAssignment,
  onDeleteAssignment,
}: {
  assignments: LearnerAssignment[]
  onSaveAssignment: (entry: LearnerAssignment, isNew: boolean, justCompleted: boolean) => Promise<void>
  onDeleteAssignment: (entry: LearnerAssignment) => Promise<void>
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [track, setTrack] = useState<AssignmentTrack>('DSA')
  const [kind, setKind] = useState<LearnerAssignment['kind']>('Coding Practice')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium')
  const [status, setStatus] = useState<LearnerAssignment['status']>('Pending')
  const [dueDate, setDueDate] = useState('')
  const [platform, setPlatform] = useState('')
  const [problemUrl, setProblemUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [filterStatus, setFilterStatus] = useState<'ALL' | LearnerAssignment['status']>('ALL')
  const [saving, setSaving] = useState(false)

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setTrack('DSA')
    setKind('Coding Practice')
    setDifficulty('Medium')
    setStatus('Pending')
    setDueDate('')
    setPlatform('')
    setProblemUrl('')
    setNotes('')
  }

  const startEdit = (a: LearnerAssignment) => {
    setEditingId(a.id)
    setTitle(a.title)
    setTrack(a.track)
    setKind(a.kind)
    setDifficulty(a.difficulty)
    setStatus(a.status)
    setDueDate(a.dueDate || '')
    setPlatform(a.platform || '')
    setProblemUrl(a.problemUrl || '')
    setNotes(a.notes)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const existing = editingId ? assignments.find((a) => a.id === editingId) : undefined
      const id = editingId ?? `asgn_${Date.now()}`
      const justCompleted = status === 'Completed' && existing?.status !== 'Completed'
      const entry: LearnerAssignment = {
        id,
        title: title.trim(),
        track,
        kind,
        difficulty,
        status,
        dueDate: dueDate || undefined,
        platform: platform.trim() || undefined,
        problemUrl: problemUrl.trim() || undefined,
        notes: notes.trim(),
        completedAt:
          status === 'Completed' ? existing?.completedAt || now : undefined,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      await onSaveAssignment(entry, !editingId, justCompleted)
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const toggleCompleted = async (a: LearnerAssignment) => {
    const nextStatus: LearnerAssignment['status'] =
      a.status === 'Completed' ? 'Pending' : 'Completed'
    const now = new Date().toISOString()
    await onSaveAssignment(
      {
        ...a,
        status: nextStatus,
        completedAt: nextStatus === 'Completed' ? now : undefined,
        updatedAt: now,
      },
      false,
      nextStatus === 'Completed'
    )
  }

  const completedCount = assignments.filter((a) => a.status === 'Completed').length
  const pct =
    assignments.length > 0 ? Math.round((completedCount / assignments.length) * 100) : 0
  const filtered =
    filterStatus === 'ALL' ? assignments : assignments.filter((a) => a.status === filterStatus)

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Hands-On Mastery"
        title="Assignments & Practice"
        description="Track coding problems, MERN assignments, quizzes, and revision drills with difficulty, links, and completion tracking."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Completion Rate" value={`${pct}%`} accent progressPct={pct} />
        <StatCard label="Completed" value={completedCount} sublabel={`Out of ${assignments.length}`} />
        <StatCard
          label="Pending / Active"
          value={assignments.length - completedCount}
          sublabel="Ready to solve"
        />
      </div>

      <form onSubmit={handleSubmit} className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Edit Assignment / Practice' : 'Add Assignment or Practice Problem'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className={LEARNER_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assignment or problem title..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value as AssignmentTrack)}
            className={LEARNER_INPUT_CLASS}
          >
            {ASSIGNMENT_TRACKS.map((tr) => (
              <option key={tr} value={tr}>
                {tr}
              </option>
            ))}
          </select>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as LearnerAssignment['kind'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="Coding Practice">Coding Practice</option>
            <option value="Assignment">Assignment</option>
            <option value="Quiz">Quiz</option>
            <option value="Revision">Revision</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            className={LEARNER_INPUT_CLASS}
          >
            {DIFFICULTY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as LearnerAssignment['status'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            placeholder="Platform (LeetCode, Local...)"
            className={LEARNER_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="url"
            value={problemUrl}
            onChange={(e) => setProblemUrl(e.target.value)}
            placeholder="Problem / repo URL (optional)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Approach, time/space complexity, or remarks..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Item' : 'Add Practice'}
          </button>
        </div>
      </form>

      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">Practice Queue ({filtered.length})</h3>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'Pending', 'In Progress', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                  filterStatus === st
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                }`}
              >
                {st === 'ALL' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyGuide
            title="No assignments or practice items"
            instruction="Add a DSA problem or MERN assignment above to start tracking your practice."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 flex-1 min-w-[220px]">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(item)}
                    className="mt-0.5 cursor-pointer shrink-0"
                    aria-label={`Toggle completion for ${item.title}`}
                  >
                    {item.status === 'Completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#B4FF39]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#9CA3AF]" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#B4FF39]/10 text-[#B4FF39]">
                        {item.track} · {item.kind}
                      </span>
                      <span className="text-[10px] font-mono text-[#9CA3AF]">
                        {item.difficulty} · {item.status}
                        {item.platform ? ` · ${item.platform}` : ''}
                        {item.dueDate ? ` · Due ${item.dueDate}` : ''}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold mt-1 ${
                        item.status === 'Completed' ? 'line-through text-[#9CA3AF]' : 'text-white'
                      }`}
                    >
                      {item.title}
                    </p>
                    {item.notes && <p className="text-xs text-[#9CA3AF] mt-0.5">{item.notes}</p>}
                    {item.problemUrl && (
                      <a
                        href={item.problemUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#B4FF39] hover:underline mt-1"
                      >
                        Open Problem / Repo
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className={LEARNER_BTN_SECONDARY}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAssignment(item)}
                    className={LEARNER_BTN_DANGER}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
