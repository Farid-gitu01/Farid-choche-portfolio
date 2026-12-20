'use client'

import { useState } from 'react'
import {
  buildLearnerPathFromValidatedSyllabus,
  computeLearnerPathStats,
  CS_FUNDAMENTALS_SUBJECTS,
  inferTrackKind,
  parseAndValidateSyllabusJson,
  type LearnerPath,
  type LearnerTrackKind,
  type SyllabusImportOperation,
  type ValidatedSyllabusPreview,
} from '@/lib/learner-data'
import {
  LEARNER_BTN_PRIMARY,
  LEARNER_BTN_SECONDARY,
  LEARNER_INPUT_CLASS,
} from '@/components/learner/LearnerUI'
import { FileJson, Upload } from 'lucide-react'

export function SyllabusImportBox({
  trackKind,
  defaultTitle,
  defaultTech,
  targetPathId,
  subjectId,
  subjectName,
  parentTrackId,
  parentTrackTitle,
  existingPaths,
  allowModeSwitch = true,
  defaultOpen = false,
  buttonLabel,
  onImportPath,
  onAppendPath,
  onUpdatePath,
  onStatus,
}: {
  trackKind: LearnerTrackKind
  defaultTitle: string
  defaultTech: string
  targetPathId?: string
  subjectId?: string
  subjectName?: string
  parentTrackId?: string
  parentTrackTitle?: string
  existingPaths: LearnerPath[]
  allowModeSwitch?: boolean
  defaultOpen?: boolean
  buttonLabel?: string
  onImportPath: (path: LearnerPath) => Promise<void>
  onAppendPath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onUpdatePath?: (preview: ValidatedSyllabusPreview) => Promise<void>
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const matchedExistingPath = targetPathId
    ? existingPaths.find((p) => p.id === targetPathId)
    : existingPaths.find(
        (p) =>
          inferTrackKind(p) === trackKind &&
          (!subjectId || p.subjectId?.toLowerCase() === subjectId.toLowerCase())
      )

  const hasExistingTopics = Boolean(
    matchedExistingPath && computeLearnerPathStats(matchedExistingPath).totalTopics > 0
  )

  const defaultOperation: SyllabusImportOperation = hasExistingTopics
    ? 'append'
    : subjectId || trackKind === 'cs_fundamentals'
      ? 'add_subject'
      : 'create_track'

  const [open, setOpen] = useState(defaultOpen)
  const [operation, setOperation] = useState<SyllabusImportOperation>(defaultOperation)
  const [selectedTargetPathId, setSelectedTargetPathId] = useState(
    targetPathId || matchedExistingPath?.id || ''
  )
  const [customTrackTitle, setCustomTrackTitle] = useState(defaultTitle)
  const [customTrackTech, setCustomTrackTech] = useState(defaultTech)
  const [customSubjectId, setCustomSubjectId] = useState(subjectId || '')
  const [customSubjectName, setCustomSubjectName] = useState(subjectName || '')
  const [jsonText, setJsonText] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [preview, setPreview] = useState<ValidatedSyllabusPreview | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [importing, setImporting] = useState(false)

  const effectiveTargetPathId =
    operation === 'append' || operation === 'update'
      ? targetPathId || selectedTargetPathId || matchedExistingPath?.id || ''
      : undefined

  const handleFileLoad = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setJsonText(text)
    setPreview(null)
    setValidationError(null)
    setConfirmed(false)
  }

  const handleValidatePreview = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)
    setPreview(null)
    setConfirmed(false)
    if (!jsonText.trim()) {
      setValidationError('Paste or upload a syllabus JSON payload before validating.')
      return
    }
    try {
      const validated = parseAndValidateSyllabusJson(jsonText, {
        operation,
        trackKind: operation === 'add_subject' && trackKind !== 'cs_fundamentals' ? 'cs_fundamentals' : trackKind,
        targetPathId: effectiveTargetPathId,
        defaultTitle: customTrackTitle.trim() || defaultTitle,
        defaultTech: customTrackTech.trim() || defaultTech,
        subjectId: operation === 'add_subject' ? customSubjectId.trim() || undefined : subjectId,
        subjectName:
          operation === 'add_subject' ? customSubjectName.trim() || undefined : subjectName,
        parentTrackId:
          operation === 'add_subject' ? parentTrackId || 'cs_fundamentals' : parentTrackId,
        parentTrackTitle:
          operation === 'add_subject'
            ? parentTrackTitle || 'Computer Science Fundamentals'
            : parentTrackTitle,
        existingPaths,
      })
      setPreview(validated)
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Invalid syllabus JSON.'
      setValidationError(msg)
      onStatus('error', msg)
    }
  }

  const handleConfirmImport = async () => {
    if (!preview || !confirmed || !preview.hasNewItemsToAppend) return
    setImporting(true)
    setValidationError(null)
    try {
      if (preview.mode === 'update') {
        if (!onUpdatePath) {
          throw new Error('Safe content update handler is unavailable.')
        }
        await onUpdatePath(preview)
        onStatus(
          'success',
          `Safely updated "${preview.title}" (${preview.updatedModuleCount} module(s) updated, ${preview.newModuleCount} new module(s) & ${preview.newTopicCount} new topic(s) added, completion preserved).`
        )
      } else if (preview.mode === 'append') {
        if (!onAppendPath) {
          throw new Error('Safe append handler is unavailable for this track.')
        }
        await onAppendPath(preview)
        onStatus(
          'success',
          `Safely appended ${preview.newModuleCount} module(s), ${preview.newTopicCount} topic(s), and ${preview.newAssignmentCount} assignment(s) to "${preview.title}" without altering existing progress.`
        )
      } else {
        const newPath = buildLearnerPathFromValidatedSyllabus(preview, preview.targetTrackKind)
        await onImportPath(newPath)
        onStatus(
          'success',
          `${newPath.title} imported (${preview.topicCount} topics across ${preview.moduleCount} modules) to Firebase.`
        )
      }
      setJsonText('')
      setPreview(null)
      setConfirmed(false)
      setOpen(false)
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to save syllabus.'
      setValidationError(msg)
      onStatus('error', msg)
    } finally {
      setImporting(false)
    }
  }

  const displayModulesCount =
    preview?.mode === 'create' ? preview.moduleCount : (preview?.newModuleCount ?? 0)
  const displaySectionsCount =
    preview?.mode === 'create' ? preview.sectionCount : (preview?.newSectionCount ?? 0)
  const displayTopicsCount =
    preview?.mode === 'create' ? preview.topicCount : (preview?.newTopicCount ?? 0)
  const displayAssignmentsCount =
    preview?.mode === 'create' ? preview.assignmentCount : (preview?.newAssignmentCount ?? 0)
  const displayReinforcementCount =
    preview?.mode === 'create'
      ? preview.reinforcementTaskCount
      : (preview?.newReinforcementTaskCount ?? 0)

  const hasDuplicates = Boolean(
    preview &&
      (preview.isExactChecksumAlreadyImported ||
        preview.duplicateModuleIds.length > 0 ||
        preview.duplicateTopicIds.length > 0 ||
        preview.duplicateAssignmentIds.length > 0)
  )

  const activeButtonLabel =
    buttonLabel ||
    (open
      ? 'Hide Syllabus JSON Importer'
      : hasExistingTopics
        ? 'Append / Update Syllabus JSON'
        : 'Import Syllabus JSON')

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={LEARNER_BTN_SECONDARY}
      >
        <FileJson className="w-4 h-4" />
        {activeButtonLabel}
      </button>

      {open && (
        <div className="rounded-xl border border-white/15 bg-[#0A0B0F] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#9CA3AF]">
              Supports modular <code className="text-[#B4FF39]">modules</code>, nested{' '}
              <code className="text-[#B4FF39]">sections</code>/<code className="text-[#B4FF39]">submodules</code>/<code className="text-[#B4FF39]">subtopics</code>,{' '}
              <code className="text-[#B4FF39]">assignments</code>, and{' '}
              <code className="text-[#B4FF39]">reinforcementBuffer</code> with zero topic or module limits.
            </p>
            <label className={`${LEARNER_BTN_SECONDARY} cursor-pointer text-xs`}>
              <Upload className="w-3.5 h-3.5" />
              Load .json File
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileLoad}
                className="sr-only"
              />
            </label>
          </div>

          {!preview ? (
            <form onSubmit={handleValidatePreview} className="space-y-3">
              {allowModeSwitch && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'create_track', label: 'Create New Track' },
                      { id: 'add_subject', label: 'Add New Subject' },
                      { id: 'append', label: 'Append Syllabus' },
                      { id: 'update', label: 'Update Existing Content' },
                    ] as const
                  ).map((modeOpt) => {
                    const active = operation === modeOpt.id
                    return (
                      <button
                        key={modeOpt.id}
                        type="button"
                        onClick={() => {
                          setOperation(modeOpt.id)
                          setValidationError(null)
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#B4FF39]/15 border-[#B4FF39] text-[#B4FF39]'
                            : 'bg-[#12141C] border-white/10 text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        {modeOpt.label}
                      </button>
                    )
                  })}
                </div>
              )}

              {operation === 'create_track' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Track Title (used if JSON omits &ldquo;title&rdquo;)
                    </label>
                    <input
                      type="text"
                      value={customTrackTitle}
                      onChange={(e) => setCustomTrackTitle(e.target.value)}
                      placeholder="e.g., System Architecture Track"
                      className={LEARNER_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Technology / Category
                    </label>
                    <input
                      type="text"
                      value={customTrackTech}
                      onChange={(e) => setCustomTrackTech(e.target.value)}
                      placeholder="e.g., Backend, CS, Cloud..."
                      className={LEARNER_INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {operation === 'add_subject' && !subjectId && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Select Preset or Enter Custom Subject Name
                    </label>
                    <select
                      value={customSubjectId}
                      onChange={(e) => {
                        const val = e.target.value
                        setCustomSubjectId(val)
                        const preset = CS_FUNDAMENTALS_SUBJECTS.find((s) => s.subjectId === val)
                        if (preset) setCustomSubjectName(preset.name)
                      }}
                      className={LEARNER_INPUT_CLASS}
                    >
                      <option value="">Custom Subject (type name below / in JSON)</option>
                      {CS_FUNDAMENTALS_SUBJECTS.map((s) => (
                        <option key={s.subjectId} value={s.subjectId}>
                          {s.name} — {s.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Subject Display Name
                    </label>
                    <input
                      type="text"
                      value={customSubjectName}
                      onChange={(e) => setCustomSubjectName(e.target.value)}
                      placeholder="e.g., DBMS, Operating Systems, Graph Theory"
                      className={LEARNER_INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {(operation === 'append' || operation === 'update') && !targetPathId && (
                <div>
                  <label className="block text-[11px] font-semibold text-white mb-1">
                    Target Track / Subject to {operation === 'update' ? 'Update' : 'Append Into'}
                  </label>
                  <select
                    value={selectedTargetPathId || matchedExistingPath?.id || ''}
                    onChange={(e) => setSelectedTargetPathId(e.target.value)}
                    className={LEARNER_INPUT_CLASS}
                  >
                    {existingPaths.length === 0 ? (
                      <option value="">No existing paths available</option>
                    ) : (
                      existingPaths.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.subjectName ? `${p.parentTrackTitle || 'Track'} → ${p.subjectName}` : p.title} ({Object.keys(p.modules || {}).length} modules)
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              <textarea
                rows={7}
                value={jsonText}
                onChange={(e) => {
                  setJsonText(e.target.value)
                  setValidationError(null)
                }}
                placeholder='{"track":"CS Fundamentals","subject":"DBMS","modules":[{"moduleId":"DBMS-01","title":"Relational Model & Normalization","sections":[{"sectionId":"sec_01","title":"Core Concepts","topics":[{"title":"ER Diagrams"},{"title":"1NF, 2NF, 3NF, BCNF"}]}]}]}'
                className={`${LEARNER_INPUT_CLASS} font-mono text-xs`}
              />

              {validationError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
                >
                  {validationError}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setValidationError(null)
                  }}
                  className={LEARNER_BTN_SECONDARY}
                >
                  Cancel
                </button>
                <button type="submit" className={LEARNER_BTN_PRIMARY}>
                  <FileJson className="w-3.5 h-3.5" />
                  Validate &amp; Preview Syllabus
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#B4FF39]/30 bg-[#12141C] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#B4FF39]">
                      {preview.mode === 'update'
                        ? `Safe Update Preview · Track: ${preview.track}`
                        : preview.mode === 'append'
                          ? `Safe Append Preview · Track: ${preview.track}`
                          : preview.operation === 'add_subject'
                            ? `New Subject Preview · ${preview.parentTrackTitle || preview.track}`
                            : `New Track Preview · ${preview.track}`}
                      {preview.subjectName ? ` · Subject: ${preview.subjectName}` : ''}
                    </span>
                    <h4 className="text-base font-bold text-white">{preview.title}</h4>
                    {(preview.duration || preview.dateRange) && (
                      <p className="text-xs text-[#9CA3AF]">
                        {[preview.duration, preview.dateRange].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPreview(null)
                      setConfirmed(false)
                    }}
                    className={LEARNER_BTN_SECONDARY}
                  >
                    Edit JSON
                  </button>
                </div>

                {preview.existingSnapshot && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-200">
                        Existing Track &amp; Progress Preserved ({preview.existingSnapshot.pathTitle})
                      </span>
                      <span className="text-[11px] font-mono text-emerald-300">
                        {preview.existingSnapshot.progressPct}% complete · will NOT be reset
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="rounded-lg bg-[#0A0B0F]/70 border border-white/10 px-2.5 py-1.5">
                        <span className="text-[#9CA3AF]">Existing Modules: </span>
                        <span className="font-bold text-white">
                          {preview.existingSnapshot.existingModuleCount}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0A0B0F]/70 border border-white/10 px-2.5 py-1.5">
                        <span className="text-[#9CA3AF]">Existing Topics: </span>
                        <span className="font-bold text-white">
                          {preview.existingSnapshot.existingTopicCount}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0A0B0F]/70 border border-white/10 px-2.5 py-1.5">
                        <span className="text-[#9CA3AF]">Completed Topics: </span>
                        <span className="font-bold text-emerald-300">
                          {preview.existingSnapshot.completedTopics}/
                          {preview.existingSnapshot.existingTopicCount}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#0A0B0F]/70 border border-white/10 px-2.5 py-1.5">
                        <span className="text-[#9CA3AF]">Asg / Buffer Done: </span>
                        <span className="font-bold text-emerald-300">
                          {preview.existingSnapshot.completedAssignments}/
                          {preview.existingSnapshot.totalAssignments} ·{' '}
                          {preview.existingSnapshot.completedReinforcementTasks}/
                          {preview.existingSnapshot.totalReinforcementTasks}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                  <div className="rounded-lg border border-white/10 bg-[#0A0B0F] p-2.5">
                    <p className="text-[11px] font-mono text-[#9CA3AF]">
                      {preview.mode === 'create' ? 'Modules' : 'New Modules'}
                    </p>
                    <p className="text-lg font-bold text-white">
                      {preview.mode === 'create' ? displayModulesCount : `+${displayModulesCount}`}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0A0B0F] p-2.5">
                    <p className="text-[11px] font-mono text-[#9CA3AF]">
                      {preview.mode === 'create' ? 'Sections' : 'New Sections'}
                    </p>
                    <p className="text-lg font-bold text-white">
                      {preview.mode === 'create' ? displaySectionsCount : `+${displaySectionsCount}`}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0A0B0F] p-2.5">
                    <p className="text-[11px] font-mono text-[#9CA3AF]">
                      {preview.mode === 'create' ? 'Topics' : 'New Topics'}
                    </p>
                    <p className="text-lg font-bold text-[#B4FF39]">
                      {preview.mode === 'create' ? displayTopicsCount : `+${displayTopicsCount}`}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0A0B0F] p-2.5">
                    <p className="text-[11px] font-mono text-[#9CA3AF]">
                      {preview.mode === 'create' ? 'Assignments' : 'New Assignments'}
                    </p>
                    <p className="text-lg font-bold text-amber-300">
                      {preview.mode === 'create'
                        ? displayAssignmentsCount
                        : `+${displayAssignmentsCount}`}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0A0B0F] p-2.5">
                    <p className="text-[11px] font-mono text-[#9CA3AF]">Reinforcement</p>
                    <p className="text-lg font-bold text-sky-300">
                      {preview.mode === 'create'
                        ? displayReinforcementCount
                        : `+${displayReinforcementCount}`}
                    </p>
                  </div>
                </div>

                {preview.mode === 'update' && (
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200">
                    Safe Metadata Update: <strong>{preview.updatedModuleCount}</strong> existing
                    module(s) and <strong>{preview.updatedTopicCount}</strong> existing topic(s)
                    matched for metadata refresh, plus <strong>{preview.newModuleCount}</strong> new
                    module(s) and <strong>{preview.newTopicCount}</strong> new topic(s). Existing
                    completion flags, tasks, and user notes remain intact.
                  </div>
                )}

                {hasDuplicates && (
                  <div
                    role="status"
                    className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 space-y-1.5 text-xs text-amber-200"
                  >
                    <p className="font-semibold text-amber-100">
                      Duplicate Entries Detected (Existing records will NOT be overwritten or reset):
                    </p>
                    {preview.isExactChecksumAlreadyImported && (
                      <p>
                        Exact syllabus checksum (<code>{preview.checksum}</code>) was already
                        imported into this track.
                      </p>
                    )}
                    {preview.duplicateModuleIds.length > 0 && (
                      <p>
                        Duplicate Module IDs ({preview.duplicateModuleIds.length}):{' '}
                        <span className="font-mono">
                          {preview.duplicateModuleIds.slice(0, 12).join(', ')}
                          {preview.duplicateModuleIds.length > 12
                            ? ` (+${preview.duplicateModuleIds.length - 12} more)`
                            : ''}
                        </span>
                      </p>
                    )}
                    {preview.duplicateTopicIds.length > 0 && (
                      <p>
                        Duplicate Topic IDs ({preview.duplicateTopicIds.length}):{' '}
                        <span className="font-mono">
                          {preview.duplicateTopicIds.slice(0, 10).join(', ')}
                          {preview.duplicateTopicIds.length > 10
                            ? ` (+${preview.duplicateTopicIds.length - 10} more)`
                            : ''}
                        </span>
                      </p>
                    )}
                    {preview.duplicateAssignmentIds.length > 0 && (
                      <p>
                        Duplicate Assignments ({preview.duplicateAssignmentIds.length}):{' '}
                        <span className="font-mono">
                          {preview.duplicateAssignmentIds.slice(0, 8).join(', ')}
                          {preview.duplicateAssignmentIds.length > 8
                            ? ` (+${preview.duplicateAssignmentIds.length - 8} more)`
                            : ''}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {preview.existingModuleAdditions.map((modAdd) => (
                    <div
                      key={`existing-${modAdd.moduleId}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-emerald-300 mr-2">
                          Existing · {modAdd.moduleId}
                        </span>
                        <span className="font-semibold text-white">{modAdd.title}</span>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-200">
                        +{modAdd.addedTopicsCount} new topics · +{modAdd.addedAssignmentsCount} new asg
                        {modAdd.skippedDuplicateTopicsCount > 0
                          ? ` (${modAdd.skippedDuplicateTopicsCount} existing skipped)`
                          : ''}
                      </span>
                    </div>
                  ))}

                  {preview.modules.map((m, idx) => {
                    const secTopics = (m.sections || []).reduce(
                      (acc, s) => acc + s.topics.length,
                      0
                    )
                    const totalModTopics = secTopics + (m.topics || []).length
                    const modDates = [m.duration, m.dateRange, m.dayRange]
                      .filter(Boolean)
                      .join(' · ')
                    return (
                      <div
                        key={m.moduleId || idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0A0B0F] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[#B4FF39] mr-2">
                            {m.moduleId || `mod_${idx + 1}`}
                          </span>
                          <span className="font-semibold text-white">{m.title}</span>
                          {modDates && <span className="text-[#9CA3AF] ml-2">({modDates})</span>}
                        </div>
                        <span className="text-[11px] font-mono text-[#9CA3AF]">
                          {(m.sections || []).length} sec · {totalModTopics} topics ·{' '}
                          {(m.assignments || []).length} asg
                        </span>
                      </div>
                    )
                  })}

                  {preview.reinforcementBuffer && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs">
                      <span className="font-semibold text-sky-200">
                        Non-Module Section: {preview.reinforcementBuffer.title}
                      </span>
                      <span className="font-mono text-[11px] text-sky-200">
                        {displayReinforcementCount} tasks
                      </span>
                    </div>
                  )}

                  {preview.mode !== 'create' && !preview.hasNewItemsToAppend && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200"
                    >
                      Duplicate / Idempotent check: 0 new modules, topics, or assignments to add.
                      Your existing syllabus and completion progress remain unchanged.
                    </div>
                  )}
                </div>
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
                >
                  {validationError}
                </div>
              )}

              {preview.hasNewItemsToAppend && (
                <label className="flex items-start gap-2.5 text-xs text-[#D1D5DB] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-0.5 accent-[#B4FF39]"
                  />
                  <span>
                    I confirm writing these validated changes ({displayModulesCount} module(s),{' '}
                    {displayTopicsCount} topic(s), {displayAssignmentsCount} assignment(s)) under{' '}
                    <code className="text-[#B4FF39]">
                      /learnerData/&lt;uid&gt;/paths/{preview.targetPathId}
                    </code>{' '}
                    while preserving all unrelated tracks and completed progress.
                  </span>
                </label>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null)
                    setConfirmed(false)
                    setOpen(false)
                  }}
                  className={LEARNER_BTN_SECONDARY}
                >
                  Cancel
                </button>
                {preview.hasNewItemsToAppend && (
                  <button
                    type="button"
                    disabled={!confirmed || importing}
                    onClick={handleConfirmImport}
                    className={`${LEARNER_BTN_PRIMARY} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {importing
                      ? 'Saving to Firebase...'
                      : preview.mode === 'update'
                        ? 'Confirm & Update Content Safely'
                        : preview.mode === 'append'
                          ? 'Confirm & Append to Firebase'
                          : 'Confirm & Save Syllabus to Firebase'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
