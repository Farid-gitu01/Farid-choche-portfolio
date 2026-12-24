'use client'

import { useMemo, useState } from 'react'
import { DIFFICULTY_LEVELS, type DifficultyLevel } from '@/lib/growth-data'
import {
  computeDailyTargetStats,
  computePracticeStats,
  getTodayDateKey,
  type AssignmentPriority,
  type AssignmentTrack,
  type DailyTargetTrack,
  type LearnerAssignment,
  type LearnerDailyTarget,
  type LearnerModule,
  type LearnerPath,
  type LearnerPracticeCategory,
  type LearnerPracticeRecord,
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
  ProgressBar,
  SectionHeader,
  StatCard,
} from '@/components/learner/LearnerUI'
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  Plus,
  Trash2,
} from 'lucide-react'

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
  'OOP',
  'DBMS',
  'OS',
  'Computer Networks',
  'System Design',
  'General',
]

const PRACTICE_CATEGORIES: LearnerPracticeCategory[] = [
  'Coding Practice',
  'DSA Problem',
  'UI Drill',
  'System Design',
  'Debugging',
  'Quiz',
  'Revision',
]

const PRACTICE_SUBJECTS = [
  'DSA',
  'MERN',
  'Frontend',
  'Backend',
  'CS Fundamentals',
  'OOP',
  'DBMS',
  'OS',
  'Computer Networks',
  'System Design',
  'General',
] as const

function isValidOptionalUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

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
  const [validationError, setValidationError] = useState<string | null>(null)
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
    setValidationError(null)
  }

  const startEdit = (t: LearnerDailyTarget) => {
    setEditingId(t.id)
    setTitle(t.title)
    setDate(t.date)
    setTrack(t.track)
    setPriority(t.priority)
    setMinutes(t.estimatedMinutes ? String(t.estimatedMinutes) : '')
    setNotes(t.notes)
    setValidationError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setValidationError('Please enter a daily target title.')
      return
    }
    const mins = minutes.trim() ? Number(minutes) : 0
    if (minutes.trim() && (!Number.isFinite(mins) || mins < 1 || mins > 720)) {
      setValidationError('Estimated minutes must be between 1 and 720.')
      return
    }

    setValidationError(null)
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const existing = editingId ? targets.find((t) => t.id === editingId) : undefined
      const id = editingId ?? `dt_${Date.now()}`
      const isDone = existing?.completed ?? false

      const entry: LearnerDailyTarget = {
        id,
        title: title.trim(),
        date: date || todayKey,
        track,
        priority,
        completed: isDone,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        ...(Number.isFinite(mins) && mins > 0 ? { estimatedMinutes: Math.round(mins) } : {}),
        ...(isDone && existing?.completedAt ? { completedAt: existing.completedAt } : {}),
      }
      await onSaveTarget(entry, !editingId)
      resetForm()
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Failed to save daily target.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (target: LearnerDailyTarget) => {
    await onDeleteTarget(target)
    if (editingId === target.id) resetForm()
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
      <form onSubmit={handleSubmit} noValidate className={LEARNER_CARD_CLASS}>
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

        {validationError && (
          <div
            role="alert"
            className="mb-3 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300"
          >
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
          <input
            type="text"
            aria-label="Daily target title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (validationError) setValidationError(null)
            }}
            placeholder="What will you complete?"
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <input
            type="date"
            aria-label="Daily target date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
          <select
            aria-label="Daily target track"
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
            aria-label="Daily target priority"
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
            aria-label="Estimated minutes"
            min={1}
            max={720}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            placeholder="Est. minutes (e.g., 45)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            aria-label="Daily target notes"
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
                aria-label="Filter targets by date"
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
                    onClick={() => handleDelete(target)}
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
  paths = [],
  onSaveAssignment,
  onDeleteAssignment,
  onToggleImportedAssignment,
}: {
  assignments: LearnerAssignment[]
  paths?: LearnerPath[]
  onSaveAssignment: (entry: LearnerAssignment, isNew: boolean, justCompleted: boolean) => Promise<void>
  onDeleteAssignment: (entry: LearnerAssignment) => Promise<void>
  onToggleImportedAssignment?: (
    path: LearnerPath,
    assignmentId: string,
    moduleId?: string
  ) => Promise<void>
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [track, setTrack] = useState<AssignmentTrack>('MERN')
  const [linkedPathId, setLinkedPathId] = useState('')
  const [linkedModuleId, setLinkedModuleId] = useState('')
  const [kind, setKind] = useState<LearnerAssignment['kind']>('Assignment')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium')
  const [priority, setPriority] = useState<AssignmentPriority>('Medium')
  const [status, setStatus] = useState<LearnerAssignment['status']>('Pending')
  const [dueDate, setDueDate] = useState('')
  const [platform, setPlatform] = useState('')
  const [problemUrl, setProblemUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [filterStatus, setFilterStatus] = useState<'ALL' | LearnerAssignment['status']>('ALL')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const selectedPathObj = useMemo(
    () => paths.find((p) => p.id === linkedPathId) ?? null,
    [paths, linkedPathId]
  )
  const availableModules = useMemo(
    () =>
      selectedPathObj
        ? Object.values(selectedPathObj.modules || {}).sort((a, b) => a.order - b.order)
        : [],
    [selectedPathObj]
  )

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setDescription('')
    setTrack('MERN')
    setLinkedPathId('')
    setLinkedModuleId('')
    setKind('Assignment')
    setDifficulty('Medium')
    setPriority('Medium')
    setStatus('Pending')
    setDueDate('')
    setPlatform('')
    setProblemUrl('')
    setNotes('')
    setValidationError(null)
  }

  const startEdit = (a: LearnerAssignment) => {
    setEditingId(a.id)
    setTitle(a.title)
    setDescription(a.description || '')
    setTrack(a.track)
    setLinkedPathId(a.linkedPathId || '')
    setLinkedModuleId(a.linkedModuleId || '')
    setKind(a.kind)
    setDifficulty(a.difficulty)
    setPriority(a.priority || 'Medium')
    setStatus(a.status)
    setDueDate(a.dueDate || '')
    setPlatform(a.platform || '')
    setProblemUrl(a.problemUrl || '')
    setNotes(a.notes)
    setValidationError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setValidationError('Assignment title is required.')
      return
    }
    if (!isValidOptionalUrl(problemUrl)) {
      setValidationError('Problem / Repo URL must start with http:// or https://.')
      return
    }

    setValidationError(null)
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const existing = editingId ? assignments.find((a) => a.id === editingId) : undefined
      const id = editingId ?? `asgn_${Date.now()}`
      const justCompleted = status === 'Completed' && existing?.status !== 'Completed'
      const matchedModule = availableModules.find((m) => m.id === linkedModuleId)

      const entry: LearnerAssignment = {
        id,
        title: title.trim(),
        track,
        subject: selectedPathObj?.title || track,
        kind,
        difficulty,
        priority,
        status,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(dueDate ? { dueDate } : {}),
        ...(platform.trim() ? { platform: platform.trim() } : {}),
        ...(problemUrl.trim() ? { problemUrl: problemUrl.trim() } : {}),
        ...(linkedPathId ? { linkedPathId } : {}),
        ...(linkedModuleId ? { linkedModuleId } : {}),
        ...(matchedModule?.title ? { linkedModuleTitle: matchedModule.title } : {}),
        ...(status === 'Completed' ? { completedAt: existing?.completedAt || now } : {}),
      }

      await onSaveAssignment(entry, !editingId, justCompleted)
      resetForm()
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Failed to save assignment.')
    } finally {
      setSaving(false)
    }
  }

  const toggleCompleted = async (a: LearnerAssignment) => {
    const nextStatus: LearnerAssignment['status'] =
      a.status === 'Completed' ? 'Pending' : 'Completed'
    const now = new Date().toISOString()
    const nextEntry: LearnerAssignment = {
      ...a,
      status: nextStatus,
      updatedAt: now,
    }
    if (nextStatus === 'Completed') {
      nextEntry.completedAt = now
    } else {
      delete nextEntry.completedAt
    }
    await onSaveAssignment(nextEntry, false, nextStatus === 'Completed')
  }

  const handleDelete = async (a: LearnerAssignment) => {
    await onDeleteAssignment(a)
    if (editingId === a.id) resetForm()
  }

  const completedCount = assignments.filter((a) => a.status === 'Completed').length
  const highPriorityPending = assignments.filter(
    (a) => a.status !== 'Completed' && a.priority === 'High'
  ).length
  const pct =
    assignments.length > 0 ? Math.round((completedCount / assignments.length) * 100) : 0
  const filtered =
    filterStatus === 'ALL' ? assignments : assignments.filter((a) => a.status === filterStatus)

  const importedAssignments = useMemo(() => {
    const rows: Array<{
      path: LearnerPath
      moduleId?: string
      moduleTitle?: string
      id: string
      title: string
      dueDate?: string
      completed: boolean
    }> = []
    for (const p of paths) {
      for (const a of Object.values(p.assignments || {})) {
        rows.push({
          path: p,
          id: a.id,
          title: a.title,
          dueDate: a.dueDate,
          completed: a.completed,
        })
      }
      for (const m of Object.values(p.modules || {})) {
        for (const a of Object.values(m.assignments || {})) {
          rows.push({
            path: p,
            moduleId: m.id,
            moduleTitle: m.title,
            id: a.id,
            title: a.title,
            dueDate: a.dueDate,
            completed: a.completed,
          })
        }
      }
    }
    return rows
  }, [paths])

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Hands-On Delivery"
        title="Assignments"
        description="Manage module-linked and standalone assignments with subject selection, priority, due dates, and completion tracking."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Completion Rate" value={`${pct}%`} accent progressPct={pct} />
        <StatCard label="Completed" value={completedCount} sublabel={`Out of ${assignments.length}`} />
        <StatCard
          label="Pending / Active"
          value={assignments.length - completedCount}
          sublabel="Queued assignments"
        />
        <StatCard
          label="High Priority Open"
          value={highPriorityPending}
          sublabel="Urgent assignments"
        />
      </div>

      <form onSubmit={handleSubmit} noValidate className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Edit Assignment' : 'Add Assignment'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className={LEARNER_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        {validationError && (
          <div
            role="alert"
            className="mb-3 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300"
          >
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <input
            type="text"
            aria-label="Assignment title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (validationError) setValidationError(null)
            }}
            placeholder="Assignment title..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <select
            aria-label="Assignment subject or track"
            value={track}
            onChange={(e) => setTrack(e.target.value as AssignmentTrack)}
            className={LEARNER_INPUT_CLASS}
          >
            {ASSIGNMENT_TRACKS.map((tr) => (
              <option key={tr} value={tr}>
                Subject: {tr}
              </option>
            ))}
          </select>
          <select
            aria-label="Assignment priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as AssignmentPriority)}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <select
            aria-label="Linked syllabus path"
            value={linkedPathId}
            onChange={(e) => {
              setLinkedPathId(e.target.value)
              setLinkedModuleId('')
            }}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="">Syllabus Path (Optional)</option>
            {paths.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <select
            aria-label="Linked syllabus module"
            value={linkedModuleId}
            disabled={!linkedPathId}
            onChange={(e) => setLinkedModuleId(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="">
              {linkedPathId ? 'Module (Optional)' : 'Select Path First'}
            </option>
            {availableModules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.moduleId ? `${m.moduleId}: ` : ''}
                {m.title}
              </option>
            ))}
          </select>
          <select
            aria-label="Assignment status"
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
            aria-label="Assignment due date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <select
            aria-label="Assignment type"
            value={kind}
            onChange={(e) => setKind(e.target.value as LearnerAssignment['kind'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="Assignment">Assignment</option>
            <option value="Coding Practice">Coding Practice</option>
            <option value="Quiz">Quiz</option>
            <option value="Revision">Revision</option>
          </select>
          <select
            aria-label="Assignment difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            className={LEARNER_INPUT_CLASS}
          >
            {DIFFICULTY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl} Difficulty
              </option>
            ))}
          </select>
          <input
            type="text"
            aria-label="Platform or source"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            placeholder="Platform (GitHub, Course...)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="url"
            aria-label="Assignment reference URL"
            value={problemUrl}
            onChange={(e) => setProblemUrl(e.target.value)}
            placeholder="Submission / Repo URL (optional)"
            className={LEARNER_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            aria-label="Assignment description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Assignment description & deliverables..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <input
            type="text"
            aria-label="Assignment notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Remarks / grading notes..."
            className={LEARNER_INPUT_CLASS}
          />
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Assignment' : 'Add Assignment'}
          </button>
        </div>
      </form>

      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">Assignments ({filtered.length})</h3>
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
            title="No assignments in this view"
            instruction="Use the form above to add your next module or standalone assignment."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const linkedPath = item.linkedPathId
                ? paths.find((p) => p.id === item.linkedPathId)
                : undefined
              return (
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
                        {item.priority && (
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded border border-white/10 text-[#D1D5DB]">
                            {item.priority} Priority
                          </span>
                        )}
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
                      {(linkedPath || item.linkedModuleTitle) && (
                        <p className="text-[11px] font-mono text-[#B4FF39]/90 mt-0.5">
                          {linkedPath ? linkedPath.title : item.subject}
                          {item.linkedModuleTitle ? ` → ${item.linkedModuleTitle}` : ''}
                        </p>
                      )}
                      {item.description && (
                        <p className="text-xs text-[#D1D5DB] mt-1">{item.description}</p>
                      )}
                      {item.notes && <p className="text-xs text-[#9CA3AF] mt-0.5">{item.notes}</p>}
                      {item.problemUrl && (
                        <a
                          href={item.problemUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#B4FF39] hover:underline mt-1"
                        >
                          Open Submission / Repo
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
                      onClick={() => handleDelete(item)}
                      className={LEARNER_BTN_DANGER}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {importedAssignments.length > 0 && onToggleImportedAssignment && (
        <div className={LEARNER_CARD_CLASS}>
          <h3 className="text-base font-bold text-white mb-1">
            Syllabus Assignments ({importedAssignments.filter((r) => r.completed).length}/
            {importedAssignments.length})
          </h3>
          <p className="text-xs text-[#9CA3AF] mb-4">
            Assignments imported directly inside your MERN and CS Fundamentals learning paths.
          </p>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {importedAssignments.map((row) => (
              <button
                key={`${row.path.id}-${row.moduleId || 'top'}-${row.id}`}
                type="button"
                onClick={() => onToggleImportedAssignment(row.path, row.id, row.moduleId)}
                className="w-full text-left rounded-xl border border-white/10 bg-[#0A0B0F] hover:border-[#B4FF39]/40 px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {row.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#B4FF39] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        row.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                      }`}
                    >
                      {row.title}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF] truncate">
                      {row.path.title}
                      {row.moduleTitle ? ` → ${row.moduleTitle}` : ''}
                      {row.dueDate ? ` · ${row.dueDate}` : ''}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function PracticeSection({
  records,
  onSavePractice,
  onDeletePractice,
}: {
  records: LearnerPracticeRecord[]
  onSavePractice: (
    record: LearnerPracticeRecord,
    isNew: boolean,
    justCompleted: boolean
  ) => Promise<void>
  onDeletePractice: (record: LearnerPracticeRecord) => Promise<void>
}) {
  const todayKey = getTodayDateKey()
  const stats = useMemo(() => computePracticeStats(records), [records])

  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<LearnerPracticeCategory>('Coding Practice')
  const [subject, setSubject] = useState<string>('DSA')
  const [practiceDate, setPracticeDate] = useState(todayKey)
  const [duration, setDuration] = useState('45')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium')
  const [status, setStatus] = useState<LearnerPracticeRecord['status']>('Completed')
  const [platform, setPlatform] = useState('')
  const [problemUrl, setProblemUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [statusFilter, setStatusFilter] = useState<'ALL' | LearnerPracticeRecord['status']>('ALL')
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | LearnerPracticeCategory>('ALL')

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setDescription('')
    setCategory('Coding Practice')
    setSubject('DSA')
    setPracticeDate(todayKey)
    setDuration('45')
    setDifficulty('Medium')
    setStatus('Completed')
    setPlatform('')
    setProblemUrl('')
    setNotes('')
    setValidationError(null)
  }

  const startEdit = (item: LearnerPracticeRecord) => {
    setEditingId(item.id)
    setTitle(item.title)
    setDescription(item.description)
    setCategory(item.category)
    setSubject(item.subject)
    setPracticeDate(item.practiceDate || todayKey)
    setDuration(item.durationMinutes ? String(item.durationMinutes) : '')
    setDifficulty(item.difficulty)
    setStatus(item.status)
    setPlatform(item.platform || '')
    setProblemUrl(item.problemUrl || '')
    setNotes(item.notes)
    setValidationError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setValidationError('Practice title is required.')
      return
    }
    const mins = duration.trim() ? Number(duration) : 0
    if (duration.trim() && (!Number.isFinite(mins) || mins < 1 || mins > 720)) {
      setValidationError('Practice duration must be between 1 and 720 minutes.')
      return
    }
    if (!isValidOptionalUrl(problemUrl)) {
      setValidationError('Problem / Repo URL must start with http:// or https://.')
      return
    }

    setValidationError(null)
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const existing = editingId ? records.find((r) => r.id === editingId) : undefined
      const id = editingId ?? `prac_${Date.now()}`
      const justCompleted = status === 'Completed' && existing?.status !== 'Completed'

      const entry: LearnerPracticeRecord = {
        id,
        title: title.trim(),
        description: description.trim(),
        category,
        subject: subject.trim() || 'DSA',
        practiceDate: practiceDate || todayKey,
        difficulty,
        status,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        ...(Number.isFinite(mins) && mins > 0 ? { durationMinutes: Math.round(mins) } : {}),
        ...(platform.trim() ? { platform: platform.trim() } : {}),
        ...(problemUrl.trim() ? { problemUrl: problemUrl.trim() } : {}),
        ...(status === 'Completed' ? { completedAt: existing?.completedAt || now } : {}),
      }

      await onSavePractice(entry, !editingId, justCompleted)
      resetForm()
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Failed to save practice record.')
    } finally {
      setSaving(false)
    }
  }

  const toggleCompleted = async (item: LearnerPracticeRecord) => {
    const nextStatus: LearnerPracticeRecord['status'] =
      item.status === 'Completed' ? 'Planned' : 'Completed'
    const now = new Date().toISOString()
    const nextEntry: LearnerPracticeRecord = {
      ...item,
      status: nextStatus,
      updatedAt: now,
    }
    if (nextStatus === 'Completed') {
      nextEntry.completedAt = now
    } else {
      delete nextEntry.completedAt
    }
    await onSavePractice(nextEntry, false, nextStatus === 'Completed')
  }

  const handleDelete = async (item: LearnerPracticeRecord) => {
    await onDeletePractice(item)
    if (editingId === item.id) resetForm()
  }

  const filtered = records.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false
    if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false
    return true
  })

  const totalHoursLabel =
    stats.totalMinutes >= 60
      ? `${(stats.totalMinutes / 60).toFixed(1)} hrs`
      : `${stats.totalMinutes} mins`

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Deliberate Practice"
        title="Practice Tracker"
        description="Log coding problems, UI drills, debugging sessions, and revision rounds with duration, subject breakdown, and live statistics."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Completion Rate"
          value={`${stats.completionPct}%`}
          sublabel={`${stats.completed}/${stats.total} sessions finished`}
          accent
          progressPct={stats.completionPct}
        />
        <StatCard
          label="Total Practice Time"
          value={totalHoursLabel}
          sublabel={`${stats.completedMinutes} mins completed`}
        />
        <StatCard
          label="Practicing / Planned"
          value={stats.practicing + stats.planned}
          sublabel={`${stats.practicing} active · ${stats.planned} queued`}
        />
        <StatCard
          label="Active Practice Days"
          value={stats.activeDays}
          sublabel="Distinct days logged"
        />
      </div>

      {/* Practice Form */}
      <form onSubmit={handleSubmit} noValidate className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Edit Practice Record' : 'Log Practice Session'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className={LEARNER_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        {validationError && (
          <div
            role="alert"
            className="mb-3 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300"
          >
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <input
            type="text"
            aria-label="Practice title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (validationError) setValidationError(null)
            }}
            placeholder="Practice title (e.g., Binary Search on Answer)"
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <select
            aria-label="Practice category"
            value={category}
            onChange={(e) => setCategory(e.target.value as LearnerPracticeCategory)}
            className={LEARNER_INPUT_CLASS}
          >
            {PRACTICE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            aria-label="Related subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          >
            {PRACTICE_SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                Subject: {sub}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <input
            type="date"
            aria-label="Practice date"
            value={practiceDate}
            onChange={(e) => setPracticeDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="number"
            aria-label="Practice duration in minutes"
            min={1}
            max={720}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (mins)"
            className={LEARNER_INPUT_CLASS}
          />
          <select
            aria-label="Practice status"
            value={status}
            onChange={(e) => setStatus(e.target.value as LearnerPracticeRecord['status'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="Planned">Planned</option>
            <option value="Practicing">Practicing</option>
            <option value="Completed">Completed</option>
          </select>
          <select
            aria-label="Practice difficulty"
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <input
            type="text"
            aria-label="Practice platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            placeholder="Platform (LeetCode, Codeforces, Local)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="url"
            aria-label="Practice URL"
            value={problemUrl}
            onChange={(e) => setProblemUrl(e.target.value)}
            placeholder="Problem / Code URL (optional)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="text"
            aria-label="Practice description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description / focus area..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            aria-label="Practice takeaway notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key pattern, time/space complexity, or mistakes..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-3`}
          />
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Practice' : 'Add Practice'}
          </button>
        </div>
      </form>

      {/* Practice List & Filters */}
      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#B4FF39]" />
            Practice History ({filtered.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by practice category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'ALL' | LearnerPracticeCategory)
              }
              className="px-3 py-1.5 rounded-xl bg-[#0A0B0F] border border-white/15 text-xs text-white"
            >
              <option value="ALL">All Categories</option>
              {PRACTICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {(['ALL', 'Planned', 'Practicing', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                }`}
              >
                {st === 'ALL' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        {records.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-[#9CA3AF] mb-1.5">
              <span>Overall Practice Completion</span>
              <span className="font-mono font-bold text-[#B4FF39]">{stats.completionPct}%</span>
            </div>
            <ProgressBar pct={stats.completionPct} height="h-2" />
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyGuide
            title="No practice records yet"
            instruction="Log a coding drill, DSA problem, debugging exercise, or revision session above."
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
                    aria-label={`Toggle practice ${item.title}`}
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
                        {item.subject} · {item.category}
                      </span>
                      <span className="text-[10px] font-mono text-[#9CA3AF] inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.practiceDate}
                      </span>
                      {item.durationMinutes ? (
                        <span className="text-[10px] font-mono text-[#9CA3AF] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.durationMinutes}m
                        </span>
                      ) : null}
                      <span className="text-[10px] font-mono text-[#9CA3AF]">
                        · {item.difficulty} · {item.status}
                        {item.platform ? ` · ${item.platform}` : ''}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold mt-1 ${
                        item.status === 'Completed' ? 'line-through text-[#9CA3AF]' : 'text-white'
                      }`}
                    >
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="text-xs text-[#D1D5DB] mt-0.5">{item.description}</p>
                    )}
                    {item.notes && <p className="text-xs text-[#9CA3AF] mt-0.5">{item.notes}</p>}
                    {item.problemUrl && (
                      <a
                        href={item.problemUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#B4FF39] hover:underline mt-1"
                      >
                        Open Problem / Code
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
                    onClick={() => handleDelete(item)}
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
