'use client'

import { useState } from 'react'
import {
  computeLearnerModuleStats,
  findResumeTarget,
  type LearnerModule,
  type LearnerPath,
  type LearnerResource,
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
} from '@/components/learner/LearnerUI'
import type { LearnerTab } from '@/components/learner/LearnerSidebar'
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Play,
  Plus,
  Save,
  Trash2,
} from 'lucide-react'

export function ModulesSection({
  paths,
  activePath,
  activeModules,
  onSelectPath,
  onAddModule,
  onDeleteModule,
  onOpenTopics,
  onNavigate,
}: {
  paths: LearnerPath[]
  activePath: LearnerPath | null
  activeModules: LearnerModule[]
  onSelectPath: (pathId: string) => void
  onAddModule: (path: LearnerPath, title: string, description: string, dayRange: string) => Promise<void>
  onDeleteModule: (path: LearnerPath, modId: string) => Promise<void>
  onOpenTopics: (modId: string) => void
  onNavigate: (tab: LearnerTab) => void
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dayRange, setDayRange] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activePath || !title.trim()) return
    await onAddModule(activePath, title.trim(), description.trim(), dayRange.trim())
    setTitle('')
    setDescription('')
    setDayRange('')
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Curriculum Hierarchy"
        title="Modules & Submodules"
        description="Organize each learning path into ordered modules, inspect submodule breakdowns, and track module completion percentages."
      />

      {paths.length === 0 ? (
        <EmptyGuide
          title="No Learning Paths available"
          instruction="Create a Learning Path first, then organize it into Modules and Submodules."
          actionLabel="Go to Learning Paths"
          onAction={() => onNavigate('paths')}
        />
      ) : (
        <>
          <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                Select Learning Path
              </label>
              <select
                value={activePath?.id || ''}
                onChange={(e) => onSelectPath(e.target.value)}
                className={LEARNER_INPUT_CLASS}
              >
                {paths.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Module title..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Module focus (optional)..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={dayRange}
                onChange={(e) => setDayRange(e.target.value)}
                placeholder="Days (e.g., Days 1-5)"
                className={LEARNER_INPUT_CLASS}
              />
              <button type="submit" className={LEARNER_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                Add Module
              </button>
            </form>
          </div>

          <div className={LEARNER_CARD_CLASS}>
            <h3 className="text-lg font-bold text-white mb-4">
              Modules in &ldquo;{activePath?.title}&rdquo; ({activeModules.length})
            </h3>
            {activeModules.length === 0 ? (
              <EmptyGuide
                title="No modules added yet"
                instruction="Use the form above to add the first module to this learning path."
              />
            ) : (
              <div className="space-y-3">
                {activeModules.map((mod, idx) => {
                  const s = computeLearnerModuleStats(mod)
                  const topics = Object.values(mod.topics || {})
                  const submodules = Array.from(
                    new Set(topics.map((t) => t.submodule).filter(Boolean))
                  )
                  return (
                    <div
                      key={mod.id}
                      className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-mono text-[#B4FF39]">
                            {mod.moduleId || `Module ${mod.order || idx + 1}`}
                            {mod.duration ? ` · ${mod.duration}` : ''}
                            {mod.dateRange ? ` · ${mod.dateRange}` : ''}
                            {mod.dayRange ? ` · ${mod.dayRange}` : ''} · {s.progressPct}% complete
                          </span>
                          <h4 className="font-bold text-white">{mod.title}</h4>
                          {mod.description && (
                            <p className="text-xs text-[#9CA3AF] mt-0.5">{mod.description}</p>
                          )}
                          <p className="text-xs text-[#9CA3AF] mt-1">
                            {s.completedTopics}/{s.totalTopics} topics completed · {s.pendingTopics}{' '}
                            pending · {s.completedTasks}/{s.totalTasks} tasks
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenTopics(mod.id)}
                            className={LEARNER_BTN_SECONDARY}
                          >
                            Manage Topics ({s.totalTopics})
                          </button>
                          <button
                            type="button"
                            onClick={() => activePath && onDeleteModule(activePath, mod.id)}
                            className={LEARNER_BTN_DANGER}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                      <ProgressBar pct={s.progressPct} height="h-2" />
                      {submodules.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {submodules.map((sub) => (
                            <span
                              key={sub}
                              className="px-2 py-0.5 rounded-md bg-[#12141C] border border-white/10 text-[11px] text-[#D1D5DB]"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export function TopicLearningSection({
  paths,
  activePath,
  activeModules,
  activeModule,
  activeTopics,
  activeTopic,
  onSelectPath,
  onSelectMod,
  onSelectTopic,
  onAddTopic,
  onToggleTopic,
  onSaveTopicNotes,
  onDeleteTopic,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddResource,
  onRemoveResource,
  onResumeNext,
  onNavigate,
}: {
  paths: LearnerPath[]
  activePath: LearnerPath | null
  activeModules: LearnerModule[]
  activeModule: LearnerModule | null
  activeTopics: LearnerTopic[]
  activeTopic: LearnerTopic | null
  onSelectPath: (pathId: string) => void
  onSelectMod: (modId: string) => void
  onSelectTopic: (topicId: string) => void
  onAddTopic: (
    path: LearnerPath,
    mod: LearnerModule,
    submodule: string,
    title: string,
    notes: string,
    dayNumber?: number
  ) => Promise<void>
  onToggleTopic: (path: LearnerPath, modId: string, topicId: string) => Promise<void>
  onSaveTopicNotes: (path: LearnerPath, modId: string, topicId: string, notes: string) => Promise<void>
  onDeleteTopic: (path: LearnerPath, modId: string, topicId: string) => Promise<void>
  onAddTask: (
    path: LearnerPath,
    mod: LearnerModule,
    topic: LearnerTopic,
    title: string,
    taskType: LearnerTask['taskType'],
    dueDate: string
  ) => Promise<void>
  onToggleTask: (path: LearnerPath, modId: string, topicId: string, taskId: string) => Promise<void>
  onDeleteTask: (path: LearnerPath, modId: string, topicId: string, taskId: string) => Promise<void>
  onAddResource: (
    path: LearnerPath,
    mod: LearnerModule,
    topic: LearnerTopic,
    title: string,
    url: string,
    type: LearnerResource['type']
  ) => Promise<void>
  onRemoveResource: (path: LearnerPath, modId: string, topicId: string, resId: string) => Promise<void>
  onResumeNext: () => void
  onNavigate: (tab: LearnerTab) => void
}) {
  const [newSubmodule, setNewSubmodule] = useState('')
  const [newTopicTitle, setNewTopicTitle] = useState('')
  const [newTopicDay, setNewTopicDay] = useState('')
  const [newTopicNotes, setNewTopicNotes] = useState('')
  const [topicFilter, setTopicFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const [notesDraftByTopic, setNotesDraftByTopic] = useState<Record<string, string>>({})
  const [taskTitle, setTaskTitle] = useState('')
  const [taskType, setTaskType] = useState<LearnerTask['taskType']>('Practice')
  const [taskDue, setTaskDue] = useState('')
  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [resType, setResType] = useState<LearnerResource['type']>('docs')

  const resumeCandidate = activePath ? findResumeTarget([activePath]) : null

  const visibleTopics = activeTopics.filter((t) => {
    if (topicFilter === 'pending') return !t.completed
    if (topicFilter === 'completed') return t.completed
    return true
  })

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activePath || !activeModule || !newTopicTitle.trim()) return
    const dayNum = Number(newTopicDay)
    await onAddTopic(
      activePath,
      activeModule,
      newSubmodule.trim() || 'Core Topic',
      newTopicTitle.trim(),
      newTopicNotes.trim(),
      Number.isFinite(dayNum) && dayNum > 0 ? dayNum : undefined
    )
    setNewSubmodule('')
    setNewTopicTitle('')
    setNewTopicDay('')
    setNewTopicNotes('')
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activePath || !activeModule || !activeTopic || !taskTitle.trim()) return
    await onAddTask(activePath, activeModule, activeTopic, taskTitle.trim(), taskType, taskDue)
    setTaskTitle('')
    setTaskDue('')
  }

  const handleCreateRes = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activePath || !activeModule || !activeTopic || !resTitle.trim() || !resUrl.trim()) return
    await onAddResource(
      activePath,
      activeModule,
      activeTopic,
      resTitle.trim(),
      resUrl.trim(),
      resType
    )
    setResTitle('')
    setResUrl('')
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Focused Study"
        title="Topic-wise Learning"
        description="Study module topics, mark completions, save study notes, and manage topic-level tasks and references."
        action={
          resumeCandidate ? (
            <button type="button" onClick={onResumeNext} className={LEARNER_BTN_PRIMARY}>
              <Play className="w-4 h-4" />
              Resume Next Incomplete
            </button>
          ) : undefined
        }
      />

      {activeModules.length === 0 ? (
        <EmptyGuide
          title="No Modules found"
          instruction="Add at least one Learning Path and Module before managing Submodules or Topics."
          actionLabel="Go to Modules"
          onAction={() => onNavigate('modules')}
        />
      ) : (
        <>
          <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  Learning Path
                </label>
                <select
                  value={activePath?.id || ''}
                  onChange={(e) => onSelectPath(e.target.value)}
                  className={LEARNER_INPUT_CLASS}
                >
                  {paths.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">Module</label>
                <select
                  value={activeModule?.id || ''}
                  onChange={(e) => onSelectMod(e.target.value)}
                  className={LEARNER_INPUT_CLASS}
                >
                  {activeModules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <form onSubmit={handleCreateTopic} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={newSubmodule}
                onChange={(e) => setNewSubmodule(e.target.value)}
                placeholder="Submodule label..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                required
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="Topic title..."
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="number"
                min={1}
                value={newTopicDay}
                onChange={(e) => setNewTopicDay(e.target.value)}
                placeholder="Day # (optional)"
                className={LEARNER_INPUT_CLASS}
              />
              <button type="submit" className={LEARNER_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                Add Topic
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Topic List */}
            <div className={`${LEARNER_CARD_CLASS} lg:col-span-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white">
                  Topics ({visibleTopics.length}/{activeTopics.length})
                </h3>
                <div className="flex gap-1.5">
                  {(['all', 'pending', 'completed'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTopicFilter(f)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize cursor-pointer ${
                        topicFilter === f
                          ? 'bg-[#B4FF39] text-[#0A0B0F]'
                          : 'bg-[#0A0B0F] border border-white/10 text-[#9CA3AF]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {visibleTopics.length === 0 ? (
                <EmptyGuide
                  title="No topics match this view"
                  instruction="Add a submodule topic above or switch the status filter."
                />
              ) : (
                <div className="space-y-2.5">
                  {visibleTopics.map((topic) => {
                    const selected = activeTopic?.id === topic.id
                    return (
                      <div
                        key={topic.id}
                        className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 transition-colors ${
                          selected
                            ? 'border-[#B4FF39]/60 bg-[#B4FF39]/5'
                            : 'border-white/10 bg-[#0A0B0F]'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              activePath &&
                              activeModule &&
                              onToggleTopic(activePath, activeModule.id, topic.id)
                            }
                            className="cursor-pointer mt-0.5 shrink-0"
                            aria-label={`Toggle completion for ${topic.title}`}
                          >
                            {topic.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-[#B4FF39]" />
                            ) : (
                              <Circle className="w-5 h-5 text-[#9CA3AF]" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectTopic(topic.id)}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <span className="text-[10px] font-mono uppercase text-[#B4FF39]">
                              {topic.dayNumber ? `Day ${topic.dayNumber} · ` : ''}
                              {topic.submodule || 'Topic'}
                              {topic.type ? ` · ${topic.type}` : ''}
                            </span>
                            <p
                              className={`font-semibold text-sm ${
                                topic.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                              }`}
                            >
                              {topic.title}
                            </p>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            activePath &&
                            activeModule &&
                            onDeleteTopic(activePath, activeModule.id, topic.id)
                          }
                          aria-label={`Delete ${topic.title}`}
                          className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-red-300 hover:bg-red-500/10 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Active Topic Detail Panel */}
            <div className={`${LEARNER_CARD_CLASS} lg:col-span-6 space-y-5`}>
              {!activeTopic ? (
                <EmptyGuide
                  title="Select a topic to study"
                  instruction="Click any topic on the left to edit study notes, tasks, and resources."
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase text-[#B4FF39]">
                        {activeTopic.submodule || 'Core Submodule'}
                      </span>
                      <h3 className="text-lg font-bold text-white">{activeTopic.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        activePath &&
                        activeModule &&
                        onToggleTopic(activePath, activeModule.id, activeTopic.id)
                      }
                      className={
                        activeTopic.completed ? LEARNER_BTN_SECONDARY : LEARNER_BTN_PRIMARY
                      }
                    >
                      {activeTopic.completed ? 'Mark Pending' : 'Mark Completed'}
                    </button>
                  </div>

                  {/* Topic Study Notes */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#B4FF39]" />
                        Topic Study Notes
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          activePath &&
                          activeModule &&
                          onSaveTopicNotes(
                            activePath,
                            activeModule.id,
                            activeTopic.id,
                            notesDraftByTopic[activeTopic.id] ?? activeTopic.notes
                          )
                        }
                        className={LEARNER_BTN_SECONDARY}
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Notes
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={notesDraftByTopic[activeTopic.id] ?? activeTopic.notes}
                      onChange={(e) =>
                        setNotesDraftByTopic((prev) => ({
                          ...prev,
                          [activeTopic.id]: e.target.value,
                        }))
                      }
                      placeholder="Write key takeaways, edge cases, C++ complexity notes, or code snippets..."
                      className={LEARNER_INPUT_CLASS}
                    />
                  </div>

                  {/* Topic Tasks */}
                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">
                      Topic Tasks ({Object.keys(activeTopic.tasks || {}).length})
                    </h4>
                    <form onSubmit={handleCreateTask} className="flex flex-wrap gap-2">
                      <select
                        value={taskType}
                        onChange={(e) => setTaskType(e.target.value as LearnerTask['taskType'])}
                        className="px-2.5 py-2 text-xs rounded-xl border border-white/15 bg-[#0A0B0F] text-white"
                      >
                        <option value="Practice">Practice</option>
                        <option value="Assignment">Assignment</option>
                        <option value="Reading">Reading</option>
                        <option value="Project">Project</option>
                      </select>
                      <input
                        type="text"
                        required
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="Add topic task..."
                        className="flex-1 min-w-[140px] px-3 py-2 text-xs rounded-xl border border-white/15 bg-[#0A0B0F] text-white"
                      />
                      <input
                        type="date"
                        value={taskDue}
                        onChange={(e) => setTaskDue(e.target.value)}
                        className="px-2.5 py-2 text-xs rounded-xl border border-white/15 bg-[#0A0B0F] text-white"
                      />
                      <button type="submit" className={LEARNER_BTN_PRIMARY}>
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </form>
                    <div className="space-y-2">
                      {Object.values(activeTopic.tasks || {}).map((tk) => (
                        <div
                          key={tk.id}
                          className="rounded-xl border border-white/10 bg-[#0A0B0F] px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <label className="flex items-center gap-2.5 text-xs cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={tk.completed}
                              onChange={() =>
                                activePath &&
                                activeModule &&
                                onToggleTask(activePath, activeModule.id, activeTopic.id, tk.id)
                              }
                              className="rounded border-white/20 text-[#B4FF39]"
                            />
                            <span
                              className={
                                tk.completed ? 'line-through text-[#9CA3AF]' : 'text-white'
                              }
                            >
                              [{tk.taskType}] {tk.title}
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              activePath &&
                              activeModule &&
                              onDeleteTask(activePath, activeModule.id, activeTopic.id, tk.id)
                            }
                            className="text-[#9CA3AF] hover:text-red-300 cursor-pointer"
                            aria-label={`Delete task ${tk.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Topic Resources */}
                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">
                      Topic Resources ({(activeTopic.resources || []).length})
                    </h4>
                    <form onSubmit={handleCreateRes} className="flex flex-wrap gap-2">
                      <select
                        value={resType}
                        onChange={(e) => setResType(e.target.value as LearnerResource['type'])}
                        className="px-2.5 py-2 text-xs rounded-xl border border-white/15 bg-[#0A0B0F] text-white"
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
                        placeholder="Title..."
                        className="flex-1 min-w-[110px] px-3 py-2 text-xs rounded-xl border border-white/15 bg-[#0A0B0F] text-white"
                      />
                      <input
                        type="url"
                        required
                        value={resUrl}
                        onChange={(e) => setResUrl(e.target.value)}
                        placeholder="https://..."
                        className="flex-1 min-w-[140px] px-3 py-2 text-xs rounded-xl border border-white/15 bg-[#0A0B0F] text-white"
                      />
                      <button type="submit" className={LEARNER_BTN_PRIMARY}>
                        Add
                      </button>
                    </form>
                    <div className="space-y-2">
                      {(activeTopic.resources || []).map((r) => (
                        <div
                          key={r.id}
                          className="rounded-xl border border-white/10 bg-[#0A0B0F] px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-white hover:text-[#B4FF39] flex items-center gap-1.5 truncate"
                          >
                            <span className="font-mono uppercase text-[10px] text-[#B4FF39]">
                              {r.type}
                            </span>
                            {r.title}
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              activePath &&
                              activeModule &&
                              onRemoveResource(activePath, activeModule.id, activeTopic.id, r.id)
                            }
                            className="text-[#9CA3AF] hover:text-red-300 cursor-pointer"
                            aria-label={`Remove ${r.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
