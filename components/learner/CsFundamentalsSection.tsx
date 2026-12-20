'use client'

import { useMemo, useState } from 'react'
import {
  computeLearnerModuleStats,
  computeLearnerPathStats,
  findResumeTarget,
  getCsFundamentalsSubjects,
  slugifyLearnerKey,
  type LearnerModule,
  type LearnerPath,
  type ValidatedSyllabusPreview,
} from '@/lib/learner-data'
import {
  EmptyGuide,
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
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Circle,
  Cpu,
  History,
  Layers,
  Play,
  Plus,
} from 'lucide-react'

export function CsFundamentalsSection({
  paths,
  onSavePath,
  onAppendPath,
  onUpdatePath,
  onToggleTopic,
  onToggleImportedAssignment,
  onOpenModuleTopics,
  onResumeTopic,
  onNavigate,
  onStatus,
}: {
  paths: LearnerPath[]
  onSavePath: (entry: LearnerPath) => Promise<void>
  onAppendPath: (preview: ValidatedSyllabusPreview) => Promise<void>
  onUpdatePath: (preview: ValidatedSyllabusPreview) => Promise<void>
  onToggleTopic: (path: LearnerPath, modId: string, topicId: string) => Promise<void>
  onToggleImportedAssignment: (path: LearnerPath, assignmentId: string, moduleId?: string) => Promise<void>
  onOpenModuleTopics: (pathId: string, modId: string) => void
  onResumeTopic: (pathId: string, modId: string, topicId: string) => void
  onNavigate: (tab: LearnerTab) => void
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const subjects = useMemo(() => getCsFundamentalsSubjects(paths), [paths])
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null)
  const [showAddSubjectForm, setShowAddSubjectForm] = useState(false)
  const [newSubjectName, setNewSubjectName] = useState('')
  const [newSubjectDesc, setNewSubjectDesc] = useState('')
  const [creatingSubject, setCreatingSubject] = useState(false)

  const csPaths = useMemo(
    () => subjects.map((s) => s.path).filter((p): p is LearnerPath => Boolean(p)),
    [subjects]
  )

  const parentStats = useMemo(() => {
    let totalModules = 0
    let totalTopics = 0
    let completedTopics = 0
    let totalAssignments = 0
    let completedAssignments = 0

    for (const p of csPaths) {
      const ps = computeLearnerPathStats(p)
      totalModules += ps.totalModules
      totalTopics += ps.totalTopics
      completedTopics += ps.completedTopics
      for (const m of Object.values(p.modules || {})) {
        for (const a of Object.values(m.assignments || {})) {
          totalAssignments += 1
          if (a.completed) completedAssignments += 1
        }
      }
      for (const a of Object.values(p.assignments || {})) {
        totalAssignments += 1
        if (a.completed) completedAssignments += 1
      }
    }

    const progressPct =
      totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

    return {
      totalSubjects: subjects.length,
      loadedSubjects: csPaths.filter((p) => computeLearnerPathStats(p).totalTopics > 0).length,
      totalModules,
      totalTopics,
      completedTopics,
      pendingTopics: Math.max(0, totalTopics - completedTopics),
      totalAssignments,
      completedAssignments,
      progressPct,
    }
  }, [subjects, csPaths])

  const activeSubject = useMemo(
    () =>
      selectedSubjectId
        ? subjects.find(
            (s) => s.subjectId === selectedSubjectId || s.pathId === selectedSubjectId
          ) ?? null
        : null,
    [subjects, selectedSubjectId]
  )

  const globalResumeTarget = useMemo(() => findResumeTarget(csPaths), [csPaths])

  const handleCreateEmptySubject = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = newSubjectName.trim()
    if (!cleanName) return

    const existing = subjects.find(
      (s) =>
        s.name.toLowerCase() === cleanName.toLowerCase() ||
        s.fullName.toLowerCase() === cleanName.toLowerCase()
    )
    if (existing) {
      onStatus('error', `Subject "${cleanName}" already exists under Computer Science Fundamentals.`)
      return
    }

    setCreatingSubject(true)
    try {
      const subId = slugifyLearnerKey(cleanName, '')
      const pathId = slugifyLearnerKey(cleanName, 'cs')
      const now = new Date().toISOString()
      const newPath: LearnerPath = {
        id: pathId,
        title: cleanName,
        technology: cleanName,
        track: 'Computer Science Fundamentals',
        trackKind: 'cs_fundamentals',
        parentTrackId: 'cs_fundamentals',
        parentTrackTitle: 'Computer Science Fundamentals',
        subjectId: subId,
        subjectName: cleanName,
        description:
          newSubjectDesc.trim() ||
          `${cleanName} syllabus under Computer Science Fundamentals.`,
        difficulty: 'Medium',
        targetDate: '',
        status: 'Not Started',
        modules: {},
        createdAt: now,
        updatedAt: now,
      }
      await onSavePath(newPath)
      onStatus('success', `Subject "${cleanName}" added to Computer Science Fundamentals.`)
      setNewSubjectName('')
      setNewSubjectDesc('')
      setShowAddSubjectForm(false)
      setSelectedSubjectId(subId)
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to create subject.')
    } finally {
      setCreatingSubject(false)
    }
  }

  // SUBJECT LEARNING DETAIL VIEW
  if (activeSubject) {
    const subjectPath = activeSubject.path
    const subStats = subjectPath ? computeLearnerPathStats(subjectPath) : null
    const modulesList: LearnerModule[] = subjectPath
      ? Object.values(subjectPath.modules || {}).sort((a, b) => a.order - b.order)
      : []
    const resumeTarget = subjectPath ? findResumeTarget([subjectPath]) : null
    const topAssignments = subjectPath
      ? Object.values(subjectPath.assignments || {}).sort((a, b) => a.order - b.order)
      : []

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedSubjectId(null)}
            className={LEARNER_BTN_SECONDARY}
          >
            <ArrowLeft className="w-4 h-4" />
            All CS Fundamentals Subjects
          </button>

          <div className="flex flex-wrap gap-2">
            {subjects.map((sub) => {
              const isCurrent = sub.subjectId === activeSubject.subjectId
              return (
                <button
                  key={sub.subjectId}
                  type="button"
                  onClick={() => setSelectedSubjectId(sub.subjectId)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-[#B4FF39] text-[#0A0B0F]'
                      : 'bg-[#12141C] border border-white/10 text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {sub.name}
                </button>
              )
            })}
          </div>
        </div>

        <SectionHeader
          eyebrow={`Computer Science Fundamentals · ${activeSubject.shortCode}`}
          title={activeSubject.fullName}
          description={activeSubject.description}
          action={
            <div className="flex flex-wrap gap-2">
              {resumeTarget && subjectPath && (
                <button
                  type="button"
                  onClick={() =>
                    onResumeTopic(subjectPath.id, resumeTarget.mod.id, resumeTarget.topic.id)
                  }
                  className={LEARNER_BTN_PRIMARY}
                >
                  <Play className="w-4 h-4" />
                  Continue {activeSubject.name}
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

        {/* Subject KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard
            label={`${activeSubject.name} Progress`}
            value={`${subStats?.progressPct ?? 0}%`}
            accent
            progressPct={subStats?.progressPct ?? 0}
          />
          <StatCard
            label="Total Modules"
            value={subStats?.totalModules ?? 0}
            sublabel={`Subject ID: ${activeSubject.subjectId}`}
          />
          <StatCard
            label="Completed Topics"
            value={`${subStats?.completedTopics ?? 0}/${subStats?.totalTopics ?? 0}`}
            sublabel={`${subStats?.pendingTopics ?? 0} pending`}
          />
          <StatCard
            label="Assignments"
            value={topAssignments.length + modulesList.reduce((s, m) => s + Object.keys(m.assignments || {}).length, 0)}
            sublabel="Subject syllabus tasks"
          />
        </div>

        {/* Subject JSON Importer / Empty State */}
        <div className={LEARNER_CARD_CLASS}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-bold text-white">
                {activeSubject.name} Syllabus Management
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Import a JSON syllabus directly into {activeSubject.name}, append extra modules/topics, or safely update content while keeping completion status intact.
              </p>
            </div>
          </div>
          <SyllabusImportBox
            key={activeSubject.pathId}
            trackKind="cs_fundamentals"
            defaultTitle={activeSubject.name}
            defaultTech={activeSubject.name}
            targetPathId={subjectPath?.id ?? activeSubject.pathId}
            subjectId={activeSubject.subjectId}
            subjectName={activeSubject.name}
            parentTrackId="cs_fundamentals"
            parentTrackTitle="Computer Science Fundamentals"
            existingPaths={paths}
            defaultOpen={!subjectPath || (subStats?.totalTopics ?? 0) === 0}
            onImportPath={onSavePath}
            onAppendPath={onAppendPath}
            onUpdatePath={onUpdatePath}
            onStatus={onStatus}
          />
        </div>

        {!subjectPath || modulesList.length === 0 ? (
          <EmptyGuide
            title={`No ${activeSubject.name} syllabus imported yet`}
            instruction={`Paste or load a JSON syllabus for ${activeSubject.name} above, or create modules manually under Modules & Submodules.`}
          />
        ) : (
          <div className={LEARNER_CARD_CLASS}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-base font-bold text-white">
                {activeSubject.name} Modules &amp; Topic Checklist ({modulesList.length})
              </h3>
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

                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-mono text-[#B4FF39]">
                          #{idx + 1} · {mod.moduleId || mod.id} · {ms.completedTopics}/
                          {ms.totalTopics} topics ({ms.progressPct}%)
                        </span>
                        <h4 className="font-bold text-white">{mod.title}</h4>
                        {mod.description && (
                          <p className="text-xs text-[#9CA3AF] mt-0.5">{mod.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenModuleTopics(subjectPath.id, mod.id)}
                        className={LEARNER_BTN_SECONDARY}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Study Topics
                      </button>
                    </div>
                    <ProgressBar pct={ms.progressPct} height="h-1.5" />

                    {sections.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {sections.map((sec) => {
                          const secTopics = sec.topicIds
                            .map((tid) => mod.topics?.[tid])
                            .filter((t): t is NonNullable<typeof t> => Boolean(t))
                          return (
                            <div
                              key={sec.sectionId}
                              className="rounded-lg border border-white/10 bg-[#12141C] p-3 space-y-2"
                            >
                              <div className="flex justify-between text-xs">
                                <span className="font-semibold text-white">
                                  <span className="font-mono text-[#B4FF39] mr-1.5">
                                    [{sec.sectionId}]
                                  </span>
                                  {sec.title}
                                </span>
                                <span className="font-mono text-[#9CA3AF]">
                                  {secTopics.length} topics
                                </span>
                              </div>
                              <div className="space-y-1">
                                {secTopics.map((t) => (
                                  <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => onToggleTopic(subjectPath, mod.id, t.id)}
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
                                  </button>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {modLevelTopics.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {modLevelTopics.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onToggleTopic(subjectPath, mod.id, t.id)}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs border transition-colors cursor-pointer ${
                              t.completed
                                ? 'border-[#B4FF39]/30 bg-[#B4FF39]/10 text-[#B4FF39]'
                                : 'border-white/10 bg-[#12141C] text-[#D1D5DB] hover:border-white/25'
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
                            {t.submodule && (
                              <span className="text-[10px] font-mono text-[#9CA3AF] shrink-0">
                                {t.submodule}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {modAssignments.length > 0 && (
                      <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 space-y-1.5">
                        <p className="text-[11px] font-mono uppercase text-amber-300">
                          Module Assignments ({modAssignments.filter((a) => a.completed).length}/
                          {modAssignments.length})
                        </p>
                        {modAssignments.map((asg) => (
                          <button
                            key={asg.id}
                            type="button"
                            onClick={() =>
                              onToggleImportedAssignment(subjectPath, asg.id, mod.id)
                            }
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
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {subjectPath && topAssignments.length > 0 && (
          <div className={LEARNER_CARD_CLASS}>
            <h3 className="text-base font-bold text-white mb-3">
              Subject Assignments ({topAssignments.filter((a) => a.completed).length}/
              {topAssignments.length})
            </h3>
            <div className="space-y-2">
              {topAssignments.map((asg) => (
                <button
                  key={asg.id}
                  type="button"
                  onClick={() => onToggleImportedAssignment(subjectPath, asg.id)}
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
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // PARENT TRACK OVERVIEW (ALL 5+ SUBJECTS)
  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Track 03 · Core Engineering Theory"
        title="Computer Science Fundamentals"
        description="Parent learning track housing independent subjects (OOP, Computer Networks, DBMS, Operating Systems, System Design, and any future CS subjects)."
        action={
          <div className="flex flex-wrap gap-2">
            {globalResumeTarget && (
              <button
                type="button"
                onClick={() =>
                  onResumeTopic(
                    globalResumeTarget.path.id,
                    globalResumeTarget.mod.id,
                    globalResumeTarget.topic.id
                  )
                }
                className={LEARNER_BTN_PRIMARY}
              >
                <Play className="w-4 h-4" />
                Continue CS Learning
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAddSubjectForm((prev) => !prev)}
              className={LEARNER_BTN_SECONDARY}
            >
              <Plus className="w-3.5 h-3.5" />
              Add New Subject
            </button>
          </div>
        }
      />

      {/* Parent KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="CS Fundamentals Progress"
          value={`${parentStats.progressPct}%`}
          accent
          progressPct={parentStats.progressPct}
        />
        <StatCard
          label="Subjects"
          value={parentStats.totalSubjects}
          sublabel={`${parentStats.loadedSubjects} with syllabus loaded`}
        />
        <StatCard
          label="Total Modules"
          value={parentStats.totalModules}
          sublabel="Across all CS subjects"
        />
        <StatCard
          label="Completed Topics"
          value={`${parentStats.completedTopics}/${parentStats.totalTopics}`}
          sublabel={`${parentStats.pendingTopics} pending`}
        />
      </div>

      {/* Add Custom Future Subject Form */}
      {showAddSubjectForm && (
        <form onSubmit={handleCreateEmptySubject} className={`${LEARNER_CARD_CLASS} space-y-3`}>
          <h3 className="text-base font-bold text-white">Add New CS Fundamentals Subject</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              placeholder="Subject name (e.g., Compiler Design, Distributed Systems)"
              className={LEARNER_INPUT_CLASS}
            />
            <input
              type="text"
              value={newSubjectDesc}
              onChange={(e) => setNewSubjectDesc(e.target.value)}
              placeholder="Short description..."
              className={LEARNER_INPUT_CLASS}
            />
            <div className="flex gap-2">
              <button type="submit" disabled={creatingSubject} className={LEARNER_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                {creatingSubject ? 'Adding...' : 'Create Subject'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddSubjectForm(false)}
                className={LEARNER_BTN_SECONDARY}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Subject Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((sub) => {
          const pStats = sub.path ? computeLearnerPathStats(sub.path) : null
          const resume = sub.path ? findResumeTarget([sub.path]) : null
          const totalMods = pStats?.totalModules ?? 0
          const totalTopics = pStats?.totalTopics ?? 0
          const completedTopics = pStats?.completedTopics ?? 0
          const pendingTopics = pStats?.pendingTopics ?? 0
          const pct = pStats?.progressPct ?? 0

          return (
            <div
              key={sub.subjectId}
              className={`${LEARNER_CARD_CLASS} flex flex-col justify-between gap-4 hover:border-[#B4FF39]/35 transition-colors`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 text-[#B4FF39] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {sub.shortCode}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white">{sub.name}</h3>
                      <p className="text-[11px] text-[#9CA3AF]">{sub.fullName}</p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-bold text-[#B4FF39]">{pct}%</span>
                </div>

                <p className="text-xs text-[#9CA3AF] leading-relaxed">{sub.description}</p>
                <ProgressBar pct={pct} height="h-2" />

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-[#0A0B0F] border border-white/10 px-2.5 py-1.5">
                    <span className="text-[#9CA3AF]">Modules: </span>
                    <span className="font-bold text-white">{totalMods}</span>
                  </div>
                  <div className="rounded-lg bg-[#0A0B0F] border border-white/10 px-2.5 py-1.5">
                    <span className="text-[#9CA3AF]">Topics: </span>
                    <span className="font-bold text-white">{totalTopics}</span>
                  </div>
                  <div className="rounded-lg bg-[#0A0B0F] border border-white/10 px-2.5 py-1.5">
                    <span className="text-[#9CA3AF]">Completed: </span>
                    <span className="font-bold text-[#B4FF39]">{completedTopics}</span>
                  </div>
                  <div className="rounded-lg bg-[#0A0B0F] border border-white/10 px-2.5 py-1.5">
                    <span className="text-[#9CA3AF]">Pending: </span>
                    <span className="font-bold text-white">{pendingTopics}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedSubjectId(sub.subjectId)}
                  className={`${LEARNER_BTN_PRIMARY} flex-1`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  {totalTopics > 0 ? 'Open Subject' : 'Import / Open'}
                </button>
                {resume && sub.path && (
                  <button
                    type="button"
                    onClick={() => onResumeTopic(sub.path!.id, resume.mod.id, resume.topic.id)}
                    className={LEARNER_BTN_SECONDARY}
                  >
                    <Play className="w-3.5 h-3.5" />
                    Continue
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Parent JSON Importer (Add Subject / Append / Update across CS subjects) */}
      <div className={LEARNER_CARD_CLASS}>
        <h3 className="text-base font-bold text-white mb-1">
          CS Fundamentals Multi-Subject JSON Importer
        </h3>
        <p className="text-xs text-[#9CA3AF] mb-3">
          Import a new CS subject syllabus, append modules to an existing subject, or update content safely.
        </p>
        <SyllabusImportBox
          trackKind="cs_fundamentals"
          defaultTitle="Computer Science Fundamentals"
          defaultTech="CS Fundamentals"
          parentTrackId="cs_fundamentals"
          parentTrackTitle="Computer Science Fundamentals"
          existingPaths={paths}
          onImportPath={onSavePath}
          onAppendPath={onAppendPath}
          onUpdatePath={onUpdatePath}
          onStatus={onStatus}
        />
      </div>
    </div>
  )
}
