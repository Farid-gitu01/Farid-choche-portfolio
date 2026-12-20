'use client'

import { useState } from 'react'
import { DIFFICULTY_LEVELS, type DifficultyLevel } from '@/lib/growth-data'
import {
  buildLearnerPathFromImportedModules,
  computeLearnerModuleStats,
  computeLearnerPathStats,
  findResumeTarget,
  inferTrackKind,
  MERN_CORE_MODULES,
  type LearnerModule,
  type LearnerPath,
  type LearnerTrackKind,
  type ValidatedSyllabusPreview,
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
import { SyllabusImportBox } from '@/components/learner/SyllabusImportModal'
import type { LearnerTab } from '@/components/learner/LearnerSidebar'
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  History,
  Layers,
  Play,
  Plus,
} from 'lucide-react'

export function LearningPathsSection({
  paths,
  onSavePath,
  onAppendPath,
  onUpdatePath,
  onDeletePath,
  onOpenModules,
  onResumeTopic,
  onStatus,
}: {
  paths: LearnerPath[]
  onSavePath: (entry: LearnerPath) => Promise<void>
  onAppendPath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onUpdatePath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onDeletePath: (path: LearnerPath) => Promise<void>
  onOpenModules: (pathId: string) => void
  onResumeTopic: (pathId: string, modId: string, topicId: string) => void
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const [editingPathId, setEditingPathId] = useState<string | null>(null)
  const [pathTitle, setPathTitle] = useState('')
  const [pathTech, setPathTech] = useState('')
  const [trackKind, setTrackKind] = useState<LearnerTrackKind>('custom')
  const [pathDesc, setPathDesc] = useState('')
  const [pathDifficulty, setPathDifficulty] = useState<DifficultyLevel>('Medium')
  const [pathTargetDate, setPathTargetDate] = useState('')
  const [pathStatus, setPathStatus] = useState<LearnerPath['status']>('Not Started')
  const [savingPath, setSavingPath] = useState(false)
  const [pathFilter, setPathFilter] = useState<string>('ALL')

  const filteredPaths =
    pathFilter === 'ALL' ? paths : paths.filter((p) => p.status === pathFilter)

  const resetForm = () => {
    setEditingPathId(null)
    setPathTitle('')
    setPathTech('')
    setTrackKind('custom')
    setPathDesc('')
    setPathDifficulty('Medium')
    setPathTargetDate('')
    setPathStatus('Not Started')
  }

  const startEdit = (p: LearnerPath) => {
    setEditingPathId(p.id)
    setPathTitle(p.title)
    setPathTech(p.technology)
    setTrackKind(inferTrackKind(p))
    setPathDesc(p.description)
    setPathDifficulty(p.difficulty)
    setPathTargetDate(p.targetDate)
    setPathStatus(p.status)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pathTitle.trim()) {
      onStatus('error', 'Learning path title is required.')
      return
    }
    setSavingPath(true)
    try {
      const id = editingPathId ?? `lp_${Date.now()}`
      const existing = paths.find((p) => p.id === id)
      const now = new Date().toISOString()
      const entry: LearnerPath = {
        id,
        title: pathTitle.trim(),
        technology: pathTech.trim() || 'General',
        trackKind,
        description: pathDesc.trim(),
        difficulty: pathDifficulty,
        targetDate: pathTargetDate,
        status: pathStatus,
        modules: existing?.modules ?? {},
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      await onSavePath(entry)
      onStatus('success', editingPathId ? 'Learning path updated.' : 'Learning path created.')
      resetForm()
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save learning path.')
    } finally {
      setSavingPath(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Curriculum Root"
        title="Learning Paths"
        description="Create, organize, and track personal learning paths stored privately under your Firebase UID."
      />

      <form onSubmit={handleSubmit} className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-4 mb-5">
          <h3 className="text-lg font-bold text-white">
            {editingPathId ? 'Edit Learning Path' : 'Add Learning Path'}
          </h3>
          {editingPathId && (
            <button type="button" onClick={resetForm} className={LEARNER_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Path Title *</label>
            <input
              type="text"
              required
              value={pathTitle}
              onChange={(e) => setPathTitle(e.target.value)}
              placeholder="e.g., MERN Full-Stack Track"
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">
              Technology / Subject
            </label>
            <input
              type="text"
              value={pathTech}
              onChange={(e) => setPathTech(e.target.value)}
              placeholder="e.g., MERN, C++ DSA, System Design"
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Track Type</label>
            <select
              value={trackKind}
              onChange={(e) => setTrackKind(e.target.value as LearnerTrackKind)}
              className={LEARNER_INPUT_CLASS}
            >
              <option value="custom">Custom Track</option>
              <option value="mern">MERN / Full-Stack</option>
              <option value="dsa">DSA with C++</option>
              <option value="cs_fundamentals">Computer Science Fundamentals</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">Difficulty</label>
            <select
              value={pathDifficulty}
              onChange={(e) => setPathDifficulty(e.target.value as DifficultyLevel)}
              className={LEARNER_INPUT_CLASS}
            >
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-white mb-1.5">
              Description &amp; Objectives
            </label>
            <textarea
              rows={2}
              value={pathDesc}
              onChange={(e) => setPathDesc(e.target.value)}
              placeholder="Describe what you want to achieve in this path..."
              className={LEARNER_INPUT_CLASS}
            />
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">Target Date</label>
              <input
                type="date"
                value={pathTargetDate}
                onChange={(e) => setPathTargetDate(e.target.value)}
                className={LEARNER_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">Status</label>
              <select
                value={pathStatus}
                onChange={(e) => setPathStatus(e.target.value as LearnerPath['status'])}
                className={LEARNER_INPUT_CLASS}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPath} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {savingPath ? 'Saving...' : editingPathId ? 'Update Path' : 'Create Learning Path'}
          </button>
        </div>
      </form>

      <div className={LEARNER_CARD_CLASS}>
        <h3 className="text-base font-bold text-white mb-1">
          Scalable Multi-Mode Syllabus JSON Importer
        </h3>
        <p className="text-xs text-[#9CA3AF] mb-3">
          Create unlimited new tracks, add subjects, safely append new modules/topics, or update existing content without resetting progress.
        </p>
        <SyllabusImportBox
          trackKind="custom"
          defaultTitle="New Learning Track"
          defaultTech="General"
          existingPaths={paths}
          onImportPath={onSavePath}
          onAppendPath={onAppendPath}
          onUpdatePath={onUpdatePath}
          onStatus={onStatus}
        />
      </div>

      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-white">Saved Paths ({filteredPaths.length})</h3>
          <div className="flex flex-wrap gap-2">
            {['ALL', 'Not Started', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPathFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  pathFilter === st
                    ? 'bg-[#B4FF39] text-[#0A0B0F]'
                    : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                }`}
              >
                {st === 'ALL' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        {filteredPaths.length === 0 ? (
          <EmptyGuide
            title="No learning paths match this filter"
            instruction="Use the form above to add a learning path or adjust the status filter."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPaths.map((p) => {
              const stats = computeLearnerPathStats(p)
              const resume = findResumeTarget([p])
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase text-[#B4FF39]">
                        {p.technology} · {p.status} · {inferTrackKind(p).toUpperCase()}
                      </span>
                      <h4 className="font-bold text-white">{p.title}</h4>
                    </div>
                    <span className="text-xs font-mono font-bold text-white">
                      {stats.progressPct}%
                    </span>
                  </div>
                  {p.description && <p className="text-xs text-[#9CA3AF]">{p.description}</p>}
                  <p className="text-xs text-[#9CA3AF]">
                    {stats.totalModules} modules · {stats.completedTopics}/{stats.totalTopics}{' '}
                    topics · {stats.completedTasks}/{stats.totalTasks} tasks
                  </p>
                  <ProgressBar pct={stats.progressPct} height="h-1.5" />
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {resume && (
                      <button
                        type="button"
                        onClick={() => onResumeTopic(p.id, resume.mod.id, resume.topic.id)}
                        className={LEARNER_BTN_PRIMARY}
                      >
                        <Play className="w-3.5 h-3.5" />
                        Resume
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenModules(p.id)}
                      className={LEARNER_BTN_SECONDARY}
                    >
                      Modules
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className={LEARNER_BTN_SECONDARY}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePath(p)}
                      className={LEARNER_BTN_DANGER}
                    >
                      Delete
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

export function MernTrackSection({
  paths,
  onSavePath,
  onAppendPath,
  onUpdatePath,
  onToggleTopic,
  onToggleImportedAssignment,
  onToggleReinforcementTask,
  onOpenModuleTopics,
  onResumeTopic,
  onNavigate,
  onStatus,
}: {
  paths: LearnerPath[]
  onSavePath: (entry: LearnerPath) => Promise<void>
  onAppendPath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onUpdatePath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onToggleTopic: (path: LearnerPath, modId: string, topicId: string) => Promise<void>
  onToggleImportedAssignment: (path: LearnerPath, assignmentId: string, moduleId?: string) => Promise<void>
  onToggleReinforcementTask: (path: LearnerPath, taskId: string) => Promise<void>
  onOpenModuleTopics: (pathId: string, modId: string) => void
  onResumeTopic: (pathId: string, modId: string, topicId: string) => void
  onNavigate: (tab: LearnerTab) => void
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const [initializing, setInitializing] = useState(false)
  const mernPath = paths.find((p) => inferTrackKind(p) === 'mern')
  const stats = mernPath ? computeLearnerPathStats(mernPath) : null
  const resume = mernPath ? findResumeTarget([mernPath]) : null

  const modulesList: LearnerModule[] = mernPath
    ? Object.values(mernPath.modules || {}).sort((a, b) => a.order - b.order)
    : []

  const moduleAssignmentsCount = modulesList.reduce(
    (sum, mod) => sum + Object.keys(mod.assignments || {}).length,
    0
  )
  const topAssignmentsList = mernPath
    ? Object.values(mernPath.assignments || {}).sort((a, b) => a.order - b.order)
    : []
  const totalAssignmentsCount = moduleAssignmentsCount + topAssignmentsList.length

  const reinforcementTasks = mernPath?.reinforcementBuffer
    ? Object.values(mernPath.reinforcementBuffer.tasks || {}).sort((a, b) => a.order - b.order)
    : []
  const reinforcementDoneCount = reinforcementTasks.filter((t) => t.completed).length
  const reinforcementPct =
    reinforcementTasks.length > 0
      ? Math.round((reinforcementDoneCount / reinforcementTasks.length) * 100)
      : 0

  const handleInitialize9Modules = async () => {
    setInitializing(true)
    try {
      const skeleton = buildLearnerPathFromImportedModules({
        id: mernPath?.id || 'lp_mern_fullstack',
        title: mernPath?.title || 'MERN / Full-Stack Development',
        technology: 'MERN Stack',
        trackKind: 'mern',
        description:
          'Structured MERN Full-Stack syllabus across HTML, CSS, JavaScript, React, Frontend Projects, Interview Preparation, Node.js, Express.js, and MongoDB.',
        difficulty: 'Hard',
        modules: MERN_CORE_MODULES.map((name) => ({
          title: name,
          description: '',
          topics: [],
        })),
      })
      await onSavePath(skeleton)
      onStatus('success', 'Initialized the 9 MERN module pillars. Add or import exact submodules.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to initialize MERN track.')
    } finally {
      setInitializing(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Track 01 · Full-Stack Web"
        title="MERN / Full-Stack Development"
        description="Dedicated workspace for the 9-stage MERN syllabus: HTML, CSS, JavaScript, React, Frontend Projects, Interview Preparation, Node.js, Express.js, and MongoDB."
        action={
          <div className="flex flex-wrap gap-2">
            {resume && mernPath && (
              <button
                type="button"
                onClick={() => onResumeTopic(mernPath.id, resume.mod.id, resume.topic.id)}
                className={LEARNER_BTN_PRIMARY}
              >
                <Play className="w-4 h-4" />
                Resume MERN Topic
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className={LEARNER_BTN_SECONDARY}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Analytics
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className={LEARNER_BTN_SECONDARY}
            >
              <History className="w-3.5 h-3.5" />
              History
            </button>
          </div>
        }
      />

      {mernPath && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard label="MERN Progress" value={`${stats.progressPct}%`} accent progressPct={stats.progressPct} />
          <StatCard label="Modules" value={stats.totalModules} sublabel="Core stages tracked" />
          <StatCard
            label="Completed Topics"
            value={`${stats.completedTopics}/${stats.totalTopics}`}
            sublabel={`${stats.pendingTopics} pending`}
          />
          <StatCard
            label="Tasks Done"
            value={`${stats.completedTasks}/${stats.totalTasks}`}
            sublabel={`${stats.pendingTasks} remaining`}
          />
        </div>
      )}

      {/* Canonical 9 MERN Pillars Overview */}
      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#B4FF39]" />
              MERN Syllabus Structure (9 Stages)
            </h3>
            <p className="text-xs text-[#9CA3AF]">
              Preserves the exact module sequence without inventing replacement submodules.
            </p>
          </div>
          {!mernPath && (
            <button
              type="button"
              disabled={initializing}
              onClick={handleInitialize9Modules}
              className={LEARNER_BTN_PRIMARY}
            >
              <Plus className="w-4 h-4" />
              {initializing ? 'Creating...' : 'Create 9 MERN Module Pillars'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MERN_CORE_MODULES.map((stageName, idx) => {
            const keyword = stageName.toLowerCase().replace('.js', '').split(' ')[0]
            const matchedMods = modulesList.filter((m) => {
              const t = m.title.toLowerCase()
              if (stageName === 'Frontend Projects') return t.includes('project')
              if (stageName === 'Interview Preparation') return t.includes('interview') || t.includes('job')
              if (stageName === 'CSS') return t.includes('css')
              if (stageName === 'JavaScript') return t.includes('javascript') || t.includes('js')
              return t.includes(keyword)
            })
            const primaryMod = matchedMods[0]
            let stageCompleted = 0
            let stageTotal = 0
            for (const mm of matchedMods) {
              const ms = computeLearnerModuleStats(mm)
              stageCompleted += ms.completedTopics
              stageTotal += ms.totalTopics
            }
            const stagePct =
              stageTotal > 0 ? Math.round((stageCompleted / stageTotal) * 100) : 0
            return (
              <div
                key={stageName}
                className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#B4FF39]">
                    Stage {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-mono text-white">
                    {stageTotal > 0 ? `${stagePct}%` : 'Not loaded'}
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm">{stageName}</h4>
                <ProgressBar pct={stagePct} height="h-1.5" />
                <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                  <span>
                    {stageTotal > 0
                      ? `${stageCompleted}/${stageTotal} topics`
                      : '0 topics loaded'}
                  </span>
                  {primaryMod && mernPath && (
                    <button
                      type="button"
                      onClick={() => onOpenModuleTopics(mernPath.id, primaryMod.id)}
                      className="text-[#B4FF39] font-semibold hover:underline cursor-pointer"
                    >
                      Open →
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Warning / Import if submodules are empty */}
      {(!mernPath || (stats && stats.totalTopics === 0)) && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">
                Existing MERN Submodules &amp; Topics Not Found in Repository or RTDB
              </h4>
              <p className="text-xs text-[#D1D5DB] leading-relaxed">
                Per your constraint to maintain the existing module/submodule structure without
                inventing a replacement syllabus, no synthetic topics were fabricated. You can
                import your exact MERN syllabus JSON below or add submodules/topics manually under{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('topics')}
                  className="text-[#B4FF39] underline cursor-pointer"
                >
                  Topic-wise Learning
                </button>
                .
              </p>
            </div>
          </div>
          <SyllabusImportBox
            trackKind="mern"
            defaultTitle="MERN / Full-Stack Development"
            defaultTech="MERN Stack"
            targetPathId={mernPath?.id}
            existingPaths={paths}
            onImportPath={onSavePath}
            onAppendPath={onAppendPath}
            onUpdatePath={onUpdatePath}
            onStatus={onStatus}
          />
        </div>
      )}

      {/* Existing Modules Detail */}
      {mernPath && modulesList.length > 0 && (
        <div className={LEARNER_CARD_CLASS}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-white">
                MERN Modules &amp; Topic Checklist ({modulesList.length})
              </h3>
              {(mernPath.track || mernPath.duration || mernPath.dateRange || totalAssignmentsCount > 0) && (
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {[
                    mernPath.track ? `Track: ${mernPath.track}` : null,
                    mernPath.duration,
                    mernPath.dateRange,
                    totalAssignmentsCount > 0 ? `${totalAssignmentsCount} assignments (separate)` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
            <SyllabusImportBox
              trackKind="mern"
              defaultTitle={mernPath.title}
              defaultTech={mernPath.technology}
              targetPathId={mernPath.id}
              existingPaths={paths}
              onImportPath={onSavePath}
              onAppendPath={onAppendPath}
              onUpdatePath={onUpdatePath}
              onStatus={onStatus}
            />
          </div>
          <div className="space-y-4">
            {modulesList.map((mod, idx) => {
              const ms = computeLearnerModuleStats(mod)
              const topics = Object.values(mod.topics || {}).sort((a, b) => a.order - b.order)
              const sections = mod.sections
                ? Object.values(mod.sections).sort((a, b) => a.order - b.order)
                : []
              const modLevelTopics =
                sections.length > 0 ? topics.filter((t) => !t.sectionId) : topics
              const modAssignments = mod.assignments
                ? Object.values(mod.assignments).sort((a, b) => a.order - b.order)
                : []
              const metaLine = [
                mod.moduleId || mod.id,
                mod.duration,
                mod.dateRange,
                mod.dayRange,
                `${ms.completedTopics}/${ms.totalTopics} topics (${ms.progressPct}%)`,
              ]
                .filter(Boolean)
                .join(' · ')

              return (
                <div
                  key={mod.id}
                  className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-mono text-[#B4FF39]">
                        #{idx + 1} · {metaLine}
                      </span>
                      <h4 className="font-bold text-white">{mod.title}</h4>
                      {mod.description && (
                        <p className="text-xs text-[#9CA3AF] mt-0.5">{mod.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenModuleTopics(mernPath.id, mod.id)}
                      className={LEARNER_BTN_SECONDARY}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Study Topics
                    </button>
                  </div>
                  <ProgressBar pct={ms.progressPct} height="h-1.5" />

                  {/* Nested Sections (preserving sectionId, title, and topics) */}
                  {sections.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {sections.map((sec) => {
                        const secTopics = sec.topicIds
                          .map((tid) => mod.topics?.[tid])
                          .filter((t): t is NonNullable<typeof t> => Boolean(t))
                        return (
                          <div
                            key={sec.sectionId}
                            className="rounded-lg border border-white/10 bg-[#12141C] p-3 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs">
                                <span className="font-mono text-[#B4FF39] mr-2">
                                  [{sec.sectionId}]
                                </span>
                                <span className="font-semibold text-white">{sec.title}</span>
                              </div>
                              <span className="text-[11px] font-mono text-[#9CA3AF]">
                                {[sec.duration, sec.dateRange, sec.dayRange, `${secTopics.length} topics`]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {secTopics.map((t) => (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => onToggleTopic(mernPath, mod.id, t.id)}
                                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs border transition-colors cursor-pointer ${
                                    t.completed
                                      ? 'border-[#B4FF39]/30 bg-[#B4FF39]/10 text-[#B4FF39]'
                                      : 'border-white/10 bg-[#0A0B0F] text-[#D1D5DB] hover:border-white/25'
                                  }`}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    {t.completed ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    ) : (
                                      <Circle className="w-3.5 h-3.5 shrink-0 text-[#9CA3AF]" />
                                    )}
                                    <span className="truncate">{t.title}</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-[#9CA3AF] shrink-0">
                                    {[
                                      t.dayNumber !== undefined ? `Day ${t.dayNumber}` : null,
                                      t.type,
                                      t.submodule && t.submodule !== sec.title ? t.submodule : null,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Module-level topics (topics outside sections) */}
                  {modLevelTopics.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {sections.length > 0 && (
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                          Module Topics
                        </p>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        {modLevelTopics.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onToggleTopic(mernPath, mod.id, t.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] border cursor-pointer ${
                              t.completed
                                ? 'border-[#B4FF39]/30 bg-[#B4FF39]/10 text-[#B4FF39]'
                                : 'border-white/10 bg-[#12141C] text-[#D1D5DB]'
                            }`}
                          >
                            {t.completed ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Circle className="w-3 h-3" />
                            )}
                            <span>{t.title}</span>
                            {(t.dayNumber !== undefined || t.type) && (
                              <span className="font-mono text-[10px] text-[#9CA3AF]">
                                ({[t.dayNumber !== undefined ? `Day ${t.dayNumber}` : null, t.type].filter(Boolean).join(' · ')})
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Separate Module Assignments (never merged into normal topics) */}
                  {modAssignments.length > 0 && (
                    <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 space-y-2">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                        Module Assignments ({modAssignments.filter((a) => a.completed).length}/
                        {modAssignments.length})
                      </p>
                      <div className="space-y-1">
                        {modAssignments.map((asg) => (
                          <button
                            key={asg.id}
                            type="button"
                            onClick={() => onToggleImportedAssignment(mernPath, asg.id, mod.id)}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs border cursor-pointer ${
                              asg.completed
                                ? 'border-amber-400/30 bg-amber-400/10 text-amber-200 line-through'
                                : 'border-white/10 bg-[#0A0B0F] text-[#E5E7EB]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {asg.completed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                              )}
                              <span className="truncate">{asg.title}</span>
                            </span>
                            <span className="text-[10px] font-mono text-[#9CA3AF] shrink-0">
                              {[asg.dayNumber !== undefined ? `Day ${asg.dayNumber}` : null, asg.type || 'Assignment', asg.dueDate]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Top-level Syllabus Assignments (separate from topics) */}
      {mernPath && topAssignmentsList.length > 0 && (
        <div className={LEARNER_CARD_CLASS}>
          <h3 className="text-base font-bold text-white mb-3">
            Track Assignments ({topAssignmentsList.filter((a) => a.completed).length}/
            {topAssignmentsList.length})
          </h3>
          <div className="space-y-2">
            {topAssignmentsList.map((asg) => (
              <button
                key={asg.id}
                type="button"
                onClick={() => onToggleImportedAssignment(mernPath, asg.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs border cursor-pointer ${
                  asg.completed
                    ? 'border-amber-400/30 bg-amber-400/10 text-amber-200 line-through'
                    : 'border-white/10 bg-[#0A0B0F] text-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {asg.completed ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-300" />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0 text-amber-300" />
                  )}
                  <span className="truncate">{asg.title}</span>
                </span>
                <span className="text-[11px] font-mono text-[#9CA3AF] shrink-0">
                  {[asg.moduleId, asg.dayNumber !== undefined ? `Day ${asg.dayNumber}` : null, asg.type]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Separate Non-Module Reinforcement Buffer Section */}
      {mernPath?.reinforcementBuffer && (
        <div className="rounded-2xl border border-sky-500/30 bg-[#12141C] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                Separate Non-Module Learning Section
              </span>
              <h3 className="text-base font-bold text-white">
                {mernPath.reinforcementBuffer.title}
              </h3>
              {(mernPath.reinforcementBuffer.duration ||
                mernPath.reinforcementBuffer.dateRange ||
                mernPath.reinforcementBuffer.dayRange) && (
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {[
                    mernPath.reinforcementBuffer.duration,
                    mernPath.reinforcementBuffer.dateRange,
                    mernPath.reinforcementBuffer.dayRange,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              {mernPath.reinforcementBuffer.description && (
                <p className="text-xs text-[#D1D5DB] mt-1">
                  {mernPath.reinforcementBuffer.description}
                </p>
              )}
            </div>
            <span className="text-xs font-mono text-sky-300">
              {reinforcementDoneCount}/{reinforcementTasks.length} completed ({reinforcementPct}%)
            </span>
          </div>
          <ProgressBar pct={reinforcementPct} height="h-1.5" />
          <div className="space-y-2">
            {reinforcementTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleReinforcementTask(mernPath, task.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs border cursor-pointer ${
                  task.completed
                    ? 'border-sky-400/30 bg-sky-500/10 text-sky-200 line-through'
                    : 'border-white/10 bg-[#0A0B0F] text-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {task.completed ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-sky-300" />
                  ) : (
                    <Circle className="w-4 h-4 shrink-0 text-sky-300" />
                  )}
                  <span className="truncate">{task.title}</span>
                </span>
                <span className="text-[11px] font-mono text-[#9CA3AF] shrink-0">
                  {[
                    task.dayNumber !== undefined ? `Day ${task.dayNumber}` : null,
                    task.dateRange,
                    task.type,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function DsaTrackSection({
  paths,
  onSavePath,
  onAppendPath,
  onUpdatePath,
  onOpenModuleTopics,
  onResumeTopic,
  onNavigate,
  onStatus,
}: {
  paths: LearnerPath[]
  onSavePath: (entry: LearnerPath) => Promise<void>
  onAppendPath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onUpdatePath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onOpenModuleTopics: (pathId: string, modId: string) => void
  onResumeTopic: (pathId: string, modId: string, topicId: string) => void
  onNavigate: (tab: LearnerTab) => void
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const dsaPath = paths.find((p) => inferTrackKind(p) === 'dsa')
  const stats = dsaPath ? computeLearnerPathStats(dsaPath) : null
  const resume = dsaPath ? findResumeTarget([dsaPath]) : null

  const modulesList: LearnerModule[] = dsaPath
    ? Object.values(dsaPath.modules || {}).sort((a, b) => a.order - b.order)
    : []

  const filteredModules = modulesList.filter((m) => {
    const ms = computeLearnerModuleStats(m)
    if (filter === 'pending') return ms.totalTopics === 0 || ms.completedTopics < ms.totalTopics
    if (filter === 'completed') return ms.totalTopics > 0 && ms.completedTopics === ms.totalTopics
    return true
  })

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Track 02 · Algorithms & Problem Solving"
        title="DSA with C++ (90-Day, 21-Module Track)"
        description="Dedicated view for the 90-day, 21-module C++ Data Structures & Algorithms syllabus with day tracking, module percentages, and topic resume."
        action={
          <div className="flex flex-wrap gap-2">
            {resume && dsaPath && (
              <button
                type="button"
                onClick={() => onResumeTopic(dsaPath.id, resume.mod.id, resume.topic.id)}
                className={LEARNER_BTN_PRIMARY}
              >
                <Play className="w-4 h-4" />
                Resume DSA Topic
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className={LEARNER_BTN_SECONDARY}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Analytics
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className={LEARNER_BTN_SECONDARY}
            >
              <History className="w-3.5 h-3.5" />
              History
            </button>
          </div>
        }
      />

      {dsaPath && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard label="DSA Progress" value={`${stats.progressPct}%`} accent progressPct={stats.progressPct} />
          <StatCard label="Modules Loaded" value={stats.totalModules} sublabel="Target: 21 modules" />
          <StatCard
            label="Completed Topics"
            value={`${stats.completedTopics}/${stats.totalTopics}`}
            sublabel={`${stats.pendingTopics} pending`}
          />
          <StatCard
            label="Practice Tasks"
            value={`${stats.completedTasks}/${stats.totalTasks}`}
            sublabel={`${stats.pendingTasks} remaining`}
          />
        </div>
      )}

      {(!dsaPath || modulesList.length === 0) && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">
                90-Day, 21-Module DSA Syllabus Not Found in Repository or RTDB
              </h4>
              <p className="text-xs text-[#D1D5DB] leading-relaxed">
                To obey your requirement not to shorten, alter, or invent a replacement 21-module
                DSA syllabus, this section awaits your exact 90-day 21-module JSON/syllabus data.
                Paste it via the importer below or create a DSA path under{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('paths')}
                  className="text-[#B4FF39] underline cursor-pointer"
                >
                  Learning Paths
                </button>
                .
              </p>
            </div>
          </div>
          <SyllabusImportBox
            trackKind="dsa"
            defaultTitle="DSA with C++ (90-Day, 21-Module)"
            defaultTech="C++ / DSA"
            targetPathId={dsaPath?.id}
            existingPaths={paths}
            onImportPath={onSavePath}
            onAppendPath={onAppendPath}
            onUpdatePath={onUpdatePath}
            onStatus={onStatus}
          />
        </div>
      )}

      {dsaPath && modulesList.length > 0 && (
        <div className={LEARNER_CARD_CLASS}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#B4FF39]" />
              <h3 className="text-base font-bold text-white">
                DSA Modules ({filteredModules.length}/{modulesList.length})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                    filter === f
                      ? 'bg-[#B4FF39] text-[#0A0B0F]'
                      : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                  }`}
                >
                  {f}
                </button>
              ))}
              <SyllabusImportBox
                trackKind="dsa"
                defaultTitle={dsaPath.title}
                defaultTech={dsaPath.technology}
                targetPathId={dsaPath.id}
                existingPaths={paths}
                onImportPath={onSavePath}
                onAppendPath={onAppendPath}
                onUpdatePath={onUpdatePath}
                onStatus={onStatus}
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredModules.map((mod, idx) => {
              const ms = computeLearnerModuleStats(mod)
              return (
                <div
                  key={mod.id}
                  className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-mono text-[#B4FF39]">
                        Module {mod.order || idx + 1}
                        {mod.dayRange ? ` · ${mod.dayRange}` : ''} · {ms.progressPct}%
                      </span>
                      <h4 className="font-bold text-white">{mod.title}</h4>
                      {mod.description && (
                        <p className="text-xs text-[#9CA3AF] mt-0.5">{mod.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenModuleTopics(dsaPath.id, mod.id)}
                      className={LEARNER_BTN_SECONDARY}
                    >
                      Topics ({ms.completedTopics}/{ms.totalTopics})
                    </button>
                  </div>
                  <ProgressBar pct={ms.progressPct} height="h-1.5" />
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
