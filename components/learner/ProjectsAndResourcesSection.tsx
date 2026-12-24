'use client'

import { useState } from 'react'
import {
  computeProjectProgress,
  type LearnerNote,
  type LearnerPath,
  type LearnerProject,
  type LearnerProjectMilestone,
  type LearnerResource,
  type LearnerStandaloneResource,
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
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  FolderGit2,
  Link2,
  Pin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'

export function ProjectTrackingSection({
  projects,
  onSaveProject,
  onDeleteProject,
}: {
  projects: LearnerProject[]
  onSaveProject: (project: LearnerProject, isNew: boolean, justCompleted: boolean) => Promise<void>
  onDeleteProject: (project: LearnerProject) => Promise<void>
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [track, setTrack] = useState<LearnerProject['track']>('MERN')
  const [status, setStatus] = useState<LearnerProject['status']>('In Progress')
  const [description, setDescription] = useState('')
  const [techInput, setTechInput] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [liveUrl, setLiveUrl] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [milestoneDraftByProj, setMilestoneDraftByProj] = useState<Record<string, string>>({})
  const [statusFilter, setStatusFilter] = useState<'ALL' | LearnerProject['status']>('ALL')

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setTrack('MERN')
    setStatus('In Progress')
    setDescription('')
    setTechInput('')
    setGithubUrl('')
    setLiveUrl('')
    setTargetDate('')
    setNotes('')
  }

  const startEdit = (p: LearnerProject) => {
    setEditingId(p.id)
    setTitle(p.title)
    setTrack(p.track)
    setStatus(p.status)
    setDescription(p.description)
    setTechInput((p.technologies || []).join(', '))
    setGithubUrl(p.githubUrl || '')
    setLiveUrl(p.liveUrl || '')
    setTargetDate(p.targetDate || '')
    setNotes(p.notes)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      const now = new Date().toISOString()
      const existing = editingId ? projects.find((p) => p.id === editingId) : undefined
      const id = editingId ?? `proj_${Date.now()}`
      const technologies = techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const justCompleted = status === 'Completed' && existing?.status !== 'Completed'
      const entry: LearnerProject = {
        id,
        title: title.trim(),
        track,
        status,
        description: description.trim(),
        technologies,
        milestones: existing?.milestones ?? [],
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        ...(githubUrl.trim() ? { githubUrl: githubUrl.trim() } : {}),
        ...(liveUrl.trim() ? { liveUrl: liveUrl.trim() } : {}),
        ...(targetDate ? { targetDate } : {}),
      }
      await onSaveProject(entry, !editingId, justCompleted)
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const handleAddMilestone = async (project: LearnerProject) => {
    const draft = (milestoneDraftByProj[project.id] || '').trim()
    if (!draft) return
    const nextMilestone: LearnerProjectMilestone = {
      id: `pm_${Date.now()}`,
      title: draft,
      completed: false,
    }
    await onSaveProject(
      {
        ...project,
        milestones: [...project.milestones, nextMilestone],
        updatedAt: new Date().toISOString(),
      },
      false,
      false
    )
    setMilestoneDraftByProj((prev) => ({ ...prev, [project.id]: '' }))
  }

  const handleToggleMilestone = async (project: LearnerProject, mId: string) => {
    const nextMilestones = project.milestones.map((m) =>
      m.id === mId ? { ...m, completed: !m.completed } : m
    )
    const allDone = nextMilestones.length > 0 && nextMilestones.every((m) => m.completed)
    const nextStatus: LearnerProject['status'] = allDone ? 'Completed' : project.status
    await onSaveProject(
      {
        ...project,
        status: nextStatus,
        milestones: nextMilestones,
        updatedAt: new Date().toISOString(),
      },
      false,
      allDone && project.status !== 'Completed'
    )
  }

  const completedCount = projects.filter((p) => p.status === 'Completed').length
  const filtered =
    statusFilter === 'ALL' ? projects : projects.filter((p) => p.status === statusFilter)

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Build & Ship"
        title="Project Tracking"
        description="Track hands-on frontend, backend, and MERN build projects with milestone checklists, repository links, and progress."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Projects" value={projects.length} sublabel="Tracked in workspace" />
        <StatCard
          label="Completed"
          value={completedCount}
          accent
          progressPct={
            projects.length > 0 ? Math.round((completedCount / projects.length) * 100) : 0
          }
        />
        <StatCard
          label="Active / Planned"
          value={projects.length - completedCount}
          sublabel="In development pipeline"
        />
      </div>

      <form onSubmit={handleSubmit} className={LEARNER_CARD_CLASS}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            {editingId ? 'Edit Project' : 'Add Learning Project'}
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
            placeholder="Project title..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value as LearnerProject['track'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="MERN">MERN</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Full-Stack">Full-Stack</option>
            <option value="DSA">DSA</option>
            <option value="Personal">Personal</option>
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as LearnerProject['status'])}
            className={LEARNER_INPUT_CLASS}
          >
            <option value="Planned">Planned</option>
            <option value="In Progress">In Progress</option>
            <option value="Testing">Testing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <input
            type="text"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            placeholder="Tech stack (comma separated: React, Node, MongoDB)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="GitHub URL (optional)"
            className={LEARNER_INPUT_CLASS}
          />
          <input
            type="url"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="Live demo URL (optional)"
            className={LEARNER_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Project scope & core features..."
            className={`${LEARNER_INPUT_CLASS} md:col-span-2`}
          />
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className={LEARNER_INPUT_CLASS}
          />
          <button type="submit" disabled={saving} className={LEARNER_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Project' : 'Add Project'}
          </button>
        </div>
      </form>

      <div className={LEARNER_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-[#B4FF39]" />
            Projects ({filtered.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'Planned', 'In Progress', 'Testing', 'Completed'] as const).map((st) => (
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

        {filtered.length === 0 ? (
          <EmptyGuide
            title="No tracked projects yet"
            instruction="Add a Frontend, Backend, or MERN build project above and break it down into milestones."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((proj) => {
              const pct = computeProjectProgress(proj)
              return (
                <div
                  key={proj.id}
                  className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#B4FF39]/10 text-[#B4FF39]">
                          {proj.track} · {proj.status}
                        </span>
                        {proj.targetDate && (
                          <span className="text-[11px] font-mono text-[#9CA3AF]">
                            Target: {proj.targetDate}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-white">{proj.title}</h4>
                      {proj.description && (
                        <p className="text-xs text-[#9CA3AF]">{proj.description}</p>
                      )}
                      {proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-[#12141C] border border-white/10 text-[11px] text-[#D1D5DB]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-[#B4FF39] mr-2">
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => startEdit(proj)}
                        className={LEARNER_BTN_SECONDARY}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(proj)}
                        className={LEARNER_BTN_DANGER}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <ProgressBar pct={pct} height="h-1.5" />

                  <div className="flex flex-wrap gap-3 text-xs">
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#B4FF39] hover:underline"
                      >
                        GitHub <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#B4FF39] hover:underline"
                      >
                        Live Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Project Milestones */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={milestoneDraftByProj[proj.id] || ''}
                        onChange={(e) =>
                          setMilestoneDraftByProj((prev) => ({
                            ...prev,
                            [proj.id]: e.target.value,
                          }))
                        }
                        placeholder="Add project feature/milestone..."
                        className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-white/15 bg-[#12141C] text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddMilestone(proj)}
                        className={LEARNER_BTN_SECONDARY}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Step
                      </button>
                    </div>

                    {proj.milestones.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {proj.milestones.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleToggleMilestone(proj, m.id)}
                            className="flex items-center gap-2 text-left rounded-lg border border-white/10 bg-[#12141C] px-3 py-2 text-xs cursor-pointer"
                          >
                            {m.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-[#B4FF39] shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                            )}
                            <span
                              className={
                                m.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                              }
                            >
                              {m.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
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

export function ResourcesAndNotesSection({
  paths,
  notes,
  standaloneResources,
  onSaveNote,
  onDeleteNote,
  onSaveStandaloneResource,
  onDeleteStandaloneResource,
  onRemoveTopicResource,
}: {
  paths: LearnerPath[]
  notes: LearnerNote[]
  standaloneResources: LearnerStandaloneResource[]
  onSaveNote: (note: LearnerNote) => Promise<void>
  onDeleteNote: (note: LearnerNote) => Promise<void>
  onSaveStandaloneResource: (res: LearnerStandaloneResource) => Promise<void>
  onDeleteStandaloneResource: (res: LearnerStandaloneResource) => Promise<void>
  onRemoveTopicResource: (path: LearnerPath, modId: string, topicId: string, resId: string) => Promise<void>
}) {
  const [subTab, setSubTab] = useState<'notes' | 'resources'>('notes')
  const [searchQuery, setSearchQuery] = useState('')

  // Note form
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteTrack, setNoteTrack] = useState('MERN')
  const [noteTopicLabel, setNoteTopicLabel] = useState('')
  const [noteContent, setNoteContent] = useState('')
  const [notePinned, setNotePinned] = useState(false)

  // Resource form
  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [resType, setResType] = useState<LearnerResource['type']>('docs')
  const [resTrack, setResTrack] = useState('MERN')
  const [resNotes, setResNotes] = useState('')

  const resetNoteForm = () => {
    setEditingNoteId(null)
    setNoteTitle('')
    setNoteTrack('MERN')
    setNoteTopicLabel('')
    setNoteContent('')
    setNotePinned(false)
  }

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteTitle.trim()) return
    const now = new Date().toISOString()
    const existing = editingNoteId ? notes.find((n) => n.id === editingNoteId) : undefined
    await onSaveNote({
      id: editingNoteId ?? `note_${Date.now()}`,
      title: noteTitle.trim(),
      track: noteTrack.trim() || 'General',
      topicLabel: noteTopicLabel.trim(),
      content: noteContent.trim(),
      pinned: notePinned,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    })
    resetNoteForm()
  }

  const handleResSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resTitle.trim() || !resUrl.trim()) return
    const now = new Date().toISOString()
    await onSaveStandaloneResource({
      id: `sres_${Date.now()}`,
      title: resTitle.trim(),
      url: resUrl.trim(),
      type: resType,
      track: resTrack.trim() || 'General',
      notes: resNotes.trim(),
      createdAt: now,
      updatedAt: now,
    })
    setResTitle('')
    setResUrl('')
    setResNotes('')
  }

  // Gather topic-level notes & resources as well
  const topicNotes: { pathTitle: string; modTitle: string; topicTitle: string; notes: string }[] = []
  const topicResources: {
    path: LearnerPath
    modId: string
    modTitle: string
    topicId: string
    topicTitle: string
    resource: LearnerResource
  }[] = []

  for (const p of paths) {
    for (const m of Object.values(p.modules || {})) {
      for (const t of Object.values(m.topics || {})) {
        if (t.notes?.trim()) {
          topicNotes.push({
            pathTitle: p.title,
            modTitle: m.title,
            topicTitle: t.title,
            notes: t.notes,
          })
        }
        for (const r of t.resources || []) {
          topicResources.push({
            path: p,
            modId: m.id,
            modTitle: m.title,
            topicId: t.id,
            topicTitle: t.title,
            resource: r,
          })
        }
      }
    }
  }

  const q = searchQuery.toLowerCase().trim()
  const filteredNotes = notes.filter(
    (n) =>
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.track.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
  )
  const filteredStandaloneRes = standaloneResources.filter(
    (r) =>
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.track.toLowerCase().includes(q) ||
      r.type.toLowerCase().includes(q)
  )

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Knowledge Base"
        title="Learning Resources & Notes"
        description="Save study notes, code snippets, cheat sheets, and reference links across MERN, C++ DSA, and personal projects."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('notes')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer ${
              subTab === 'notes'
                ? 'bg-[#B4FF39] text-[#0A0B0F]'
                : 'bg-[#12141C] border border-white/10 text-[#9CA3AF]'
            }`}
          >
            <FileText className="w-4 h-4" />
            Study Notes ({notes.length + topicNotes.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('resources')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer ${
              subTab === 'resources'
                ? 'bg-[#B4FF39] text-[#0A0B0F]'
                : 'bg-[#12141C] border border-white/10 text-[#9CA3AF]'
            }`}
          >
            <Link2 className="w-4 h-4" />
            Resources ({standaloneResources.length + topicResources.length})
          </button>
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes or links..."
            className="w-full pl-9 pr-3.5 py-2 bg-[#12141C] border border-white/10 rounded-xl text-xs text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39]"
          />
        </div>
      </div>

      {subTab === 'notes' ? (
        <div className="space-y-6">
          <form onSubmit={handleNoteSubmit} className={LEARNER_CARD_CLASS}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-base font-bold text-white">
                {editingNoteId ? 'Edit Study Note' : 'New Study Note'}
              </h3>
              {editingNoteId && (
                <button type="button" onClick={resetNoteForm} className={LEARNER_BTN_SECONDARY}>
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={noteTrack}
                onChange={(e) => setNoteTrack(e.target.value)}
                placeholder="Track (MERN, DSA, System Design...)"
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={noteTopicLabel}
                onChange={(e) => setNoteTopicLabel(e.target.value)}
                placeholder="Topic tag (optional)"
                className={LEARNER_INPUT_CLASS}
              />
            </div>
            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your revision notes, patterns, formulas, or command snippets..."
              className={`${LEARNER_INPUT_CLASS} mb-3`}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={notePinned}
                  onChange={(e) => setNotePinned(e.target.checked)}
                  className="rounded border-white/20 text-[#B4FF39]"
                />
                Pin note to top
              </label>
              <button type="submit" className={LEARNER_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                {editingNoteId ? 'Update Note' : 'Save Note'}
              </button>
            </div>
          </form>

          <div className={LEARNER_CARD_CLASS}>
            <h3 className="text-base font-bold text-white mb-4">
              Saved Notes ({filteredNotes.length})
            </h3>
            {filteredNotes.length === 0 ? (
              <EmptyGuide
                title="No standalone study notes yet"
                instruction="Capture key concepts, patterns, and revision summaries using the form above."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#B4FF39] flex items-center gap-1">
                          {n.pinned && <Pin className="w-3 h-3" />}
                          {n.track}
                          {n.topicLabel ? ` · ${n.topicLabel}` : ''}
                        </span>
                        <h4 className="font-bold text-white text-sm mt-0.5">{n.title}</h4>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(n.id)
                            setNoteTitle(n.title)
                            setNoteTrack(n.track)
                            setNoteTopicLabel(n.topicLabel)
                            setNoteContent(n.content)
                            setNotePinned(n.pinned)
                          }}
                          className={LEARNER_BTN_SECONDARY}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(n)}
                          className={LEARNER_BTN_DANGER}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {n.content && (
                      <p className="text-xs text-[#D1D5DB] whitespace-pre-wrap leading-relaxed">
                        {n.content}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {topicNotes.length > 0 && (
            <div className={LEARNER_CARD_CLASS}>
              <h3 className="text-base font-bold text-white mb-4">
                Topic-Embedded Notes ({topicNotes.length})
              </h3>
              <div className="space-y-3">
                {topicNotes.map((tn, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] p-3.5 space-y-1"
                  >
                    <p className="text-[11px] font-mono text-[#B4FF39]">
                      {tn.pathTitle} → {tn.modTitle} → {tn.topicTitle}
                    </p>
                    <p className="text-xs text-[#D1D5DB] whitespace-pre-wrap">{tn.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleResSubmit} className={LEARNER_CARD_CLASS}>
            <h3 className="text-base font-bold text-white mb-4">Add Learning Resource</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <select
                value={resType}
                onChange={(e) => setResType(e.target.value as LearnerResource['type'])}
                className={LEARNER_INPUT_CLASS}
              >
                <option value="docs">Docs</option>
                <option value="video">Video</option>
                <option value="article">Article</option>
                <option value="course">Course</option>
              </select>
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Resource title..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="url"
                required
                value={resUrl}
                onChange={(e) => setResUrl(e.target.value)}
                placeholder="https://..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={resTrack}
                onChange={(e) => setResTrack(e.target.value)}
                placeholder="Track (MERN, DSA...)"
                className={LEARNER_INPUT_CLASS}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={resNotes}
                onChange={(e) => setResNotes(e.target.value)}
                placeholder="Why this resource is useful..."
                className={`${LEARNER_INPUT_CLASS} flex-1`}
              />
              <button type="submit" className={LEARNER_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                Save Resource
              </button>
            </div>
          </form>

          <div className={LEARNER_CARD_CLASS}>
            <h3 className="text-base font-bold text-white mb-4">
              Resource Library ({filteredStandaloneRes.length + topicResources.length})
            </h3>
            {filteredStandaloneRes.length === 0 && topicResources.length === 0 ? (
              <EmptyGuide
                title="No resources saved yet"
                instruction="Save docs, videos, courses, and articles above or inside any topic."
              />
            ) : (
              <div className="space-y-3">
                {filteredStandaloneRes.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#B4FF39]">
                        {r.type} · {r.track}
                      </span>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 font-semibold text-sm text-white hover:text-[#B4FF39]"
                      >
                        {r.title}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {r.notes && <p className="text-xs text-[#9CA3AF] mt-0.5">{r.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteStandaloneResource(r)}
                      className={LEARNER_BTN_DANGER}
                    >
                      Remove
                    </button>
                  </div>
                ))}

                {topicResources.map((tr) => (
                  <div
                    key={`${tr.topicId}-${tr.resource.id}`}
                    className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#B4FF39]">
                        {tr.resource.type} · Topic Linked
                      </span>
                      <a
                        href={tr.resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 font-semibold text-sm text-white hover:text-[#B4FF39]"
                      >
                        {tr.resource.title}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <p className="text-xs text-[#9CA3AF]">
                        {tr.path.title} → {tr.modTitle} → {tr.topicTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onRemoveTopicResource(tr.path, tr.modId, tr.topicId, tr.resource.id)
                      }
                      className={LEARNER_BTN_DANGER}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
