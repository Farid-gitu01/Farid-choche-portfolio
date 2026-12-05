'use client'

import { useState } from 'react'
import { db } from '@/lib/firebase-db'
import {
  computeLearningPathProgress,
  DIFFICULTY_LEVELS,
  toPublicLearningPath,
  type DifficultyLevel,
  type LearningModule,
  type LearningPathEntry,
  type LearningResource,
  type LearningTopic,
} from '@/lib/growth-data'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  VisibilityBadge,
} from '@/components/admin/AdminUI'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  Plus,
  Trash2,
} from 'lucide-react'

interface LearningAreaManagerProps {
  paths: LearningPathEntry[]
  onStatus: (type: 'success' | 'error', text: string) => void
}

interface ResourceDraftState {
  title: string
  url: string
  type: LearningResource['type']
}

export default function LearningAreaManager({ paths, onStatus }: LearningAreaManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [syllabusSummary, setSyllabusSummary] = useState('')
  const [objectivesText, setObjectivesText] = useState('')
  const [prerequisitesText, setPrerequisitesText] = useState('')
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium')
  const [targetDate, setTargetDate] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [started, setStarted] = useState(false)
  const [modules, setModules] = useState<Record<string, LearningModule>>({})
  const [newModuleTitle, setNewModuleTitle] = useState('')
  const [newTopicTitleByMod, setNewTopicTitleByMod] = useState<Record<string, string>>({})
  const [newTaskTitleByTopic, setNewTaskTitleByTopic] = useState<Record<string, string>>({})
  const [newResourceByTopic, setNewResourceByTopic] = useState<Record<string, ResourceDraftState>>({})
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const sortedModules = Object.values(modules).sort((a, b) => a.order - b.order)

  const resetForm = () => {
    setEditingId(null)
    setSubject('')
    setDescription('')
    setSyllabusSummary('')
    setObjectivesText('')
    setPrerequisitesText('')
    setDifficulty('Medium')
    setTargetDate('')
    setIsPublic(false)
    setStarted(false)
    setModules({})
    setNewModuleTitle('')
    setNewTopicTitleByMod({})
    setNewTaskTitleByTopic({})
    setNewResourceByTopic({})
    setHighlightedTopicId(null)
  }

  const startEdit = (path: LearningPathEntry, focusTopicId?: string) => {
    setEditingId(path.id)
    setSubject(path.subject)
    setDescription(path.description)
    setSyllabusSummary(path.syllabusSummary)
    setObjectivesText((path.objectives || []).join('\n'))
    setPrerequisitesText((path.prerequisites || []).join('\n'))
    setDifficulty(path.difficulty)
    setTargetDate(path.targetDate)
    setIsPublic(path.isPublic)
    setStarted(path.started)
    setModules(path.modules || {})
    setHighlightedTopicId(focusTopicId ?? null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleResumeNextTopic = (path: LearningPathEntry) => {
    const mods = Object.values(path.modules || {}).sort((a, b) => a.order - b.order)
    let targetTopicId: string | undefined
    for (const m of mods) {
      const topics = Object.values(m.topics || {}).sort((a, b) => a.order - b.order)
      const incomplete = topics.find((t) => !t.completed)
      if (incomplete) {
        targetTopicId = incomplete.id
        break
      }
    }
    startEdit(path, targetTopicId)
    if (!path.started) {
      db.set(`adminData/learningPaths/${path.id}`, {
        ...path,
        started: true,
        updatedAt: new Date().toISOString(),
      }).catch(() => undefined)
    }
  }

  const addModule = () => {
    if (!newModuleTitle.trim()) return
    const id = `mod_${Date.now()}`
    const nextOrder = sortedModules.length + 1
    setModules((prev) => ({
      ...prev,
      [id]: {
        id,
        title: newModuleTitle.trim(),
        order: nextOrder,
        topics: {},
      },
    }))
    setNewModuleTitle('')
  }

  const removeModule = (modId: string) => {
    setModules((prev) => {
      const copy = { ...prev }
      delete copy[modId]
      return copy
    })
  }

  const moveModule = (modId: string, dir: -1 | 1) => {
    const idx = sortedModules.findIndex((m) => m.id === modId)
    const swapIdx = idx + dir
    if (idx < 0 || swapIdx < 0 || swapIdx >= sortedModules.length) return
    const a = sortedModules[idx]
    const b = sortedModules[swapIdx]
    setModules((prev) => ({
      ...prev,
      [a.id]: { ...a, order: b.order },
      [b.id]: { ...b, order: a.order },
    }))
  }

  const addTopic = (modId: string) => {
    const draftTitle = (newTopicTitleByMod[modId] || '').trim()
    if (!draftTitle) return
    const mod = modules[modId]
    if (!mod) return
    const topicId = `topic_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    const nextOrder = Object.keys(mod.topics || {}).length + 1
    const newTopic: LearningTopic = {
      id: topicId,
      title: draftTitle,
      order: nextOrder,
      completed: false,
      privateNotes: '',
      tasks: {},
      resources: [],
    }
    setModules((prev) => ({
      ...prev,
      [modId]: {
        ...mod,
        topics: {
          ...(mod.topics || {}),
          [topicId]: newTopic,
        },
      },
    }))
    setNewTopicTitleByMod((prev) => ({ ...prev, [modId]: '' }))
  }

  const updateTopic = (modId: string, topicId: string, patch: Partial<LearningTopic>) => {
    const mod = modules[modId]
    const topic = mod?.topics?.[topicId]
    if (!mod || !topic) return
    setModules((prev) => ({
      ...prev,
      [modId]: {
        ...mod,
        topics: {
          ...mod.topics,
          [topicId]: { ...topic, ...patch },
        },
      },
    }))
  }

  const removeTopic = (modId: string, topicId: string) => {
    const mod = modules[modId]
    if (!mod) return
    const nextTopics = { ...mod.topics }
    delete nextTopics[topicId]
    setModules((prev) => ({
      ...prev,
      [modId]: { ...mod, topics: nextTopics },
    }))
  }

  const addTask = (modId: string, topicId: string) => {
    const title = (newTaskTitleByTopic[topicId] || '').trim()
    if (!title) return
    const topic = modules[modId]?.topics?.[topicId]
    if (!topic) return
    const taskId = `task_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    updateTopic(modId, topicId, {
      tasks: {
        ...(topic.tasks || {}),
        [taskId]: { id: taskId, title, completed: false },
      },
    })
    setNewTaskTitleByTopic((prev) => ({ ...prev, [topicId]: '' }))
  }

  const toggleTask = (modId: string, topicId: string, taskId: string) => {
    const topic = modules[modId]?.topics?.[topicId]
    const task = topic?.tasks?.[taskId]
    if (!topic || !task) return
    updateTopic(modId, topicId, {
      tasks: {
        ...topic.tasks,
        [taskId]: { ...task, completed: !task.completed },
      },
    })
  }

  const removeTask = (modId: string, topicId: string, taskId: string) => {
    const topic = modules[modId]?.topics?.[topicId]
    if (!topic) return
    const nextTasks = { ...topic.tasks }
    delete nextTasks[taskId]
    updateTopic(modId, topicId, { tasks: nextTasks })
  }

  const addResource = (modId: string, topicId: string) => {
    const draft = newResourceByTopic[topicId] ?? { title: '', url: '', type: 'docs' }
    if (!draft.title.trim() || !draft.url.trim()) return
    const topic = modules[modId]?.topics?.[topicId]
    if (!topic) return
    const res: LearningResource = {
      id: `res_${Date.now()}`,
      title: draft.title.trim(),
      url: draft.url.trim(),
      type: draft.type,
    }
    updateTopic(modId, topicId, {
      resources: [...(topic.resources || []), res],
    })
    setNewResourceByTopic((prev) => ({
      ...prev,
      [topicId]: { title: '', url: '', type: 'docs' },
    }))
  }

  const removeResource = (modId: string, topicId: string, resId: string) => {
    const topic = modules[modId]?.topics?.[topicId]
    if (!topic) return
    updateTopic(modId, topicId, {
      resources: (topic.resources || []).filter((r) => r.id !== resId),
    })
  }

  const handleSavePath = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim()) {
      onStatus('error', 'Learning path subject is required.')
      return
    }
    setSaving(true)
    try {
      const id = editingId ?? `learn_${Date.now()}`
      const existing = paths.find((p) => p.id === id)
      const now = new Date().toISOString()
      const entry: LearningPathEntry = {
        id,
        subject: subject.trim(),
        description: description.trim(),
        syllabusSummary: syllabusSummary.trim(),
        objectives: objectivesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        prerequisites: prerequisitesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        difficulty,
        targetDate,
        isPublic,
        started,
        modules,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }

      await db.set(`adminData/learningPaths/${id}`, entry)
      if (entry.isPublic) {
        await db.set(`publicLearningPaths/${id}`, toPublicLearningPath(entry))
      } else {
        await db.set(`publicLearningPaths/${id}`, null)
      }
      onStatus('success', editingId ? 'Learning path updated.' : 'Learning path created.')
      resetForm()
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save learning path.')
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublic = async (path: LearningPathEntry) => {
    try {
      const updated: LearningPathEntry = {
        ...path,
        isPublic: !path.isPublic,
        updatedAt: new Date().toISOString(),
      }
      await db.set(`adminData/learningPaths/${path.id}`, updated)
      if (updated.isPublic) {
        await db.set(`publicLearningPaths/${path.id}`, toPublicLearningPath(updated))
      } else {
        await db.set(`publicLearningPaths/${path.id}`, null)
      }
      onStatus(
        'success',
        updated.isPublic ? 'Roadmap published publicly.' : 'Roadmap set to private.'
      )
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to toggle visibility.')
    }
  }

  const handleDeletePath = async (path: LearningPathEntry) => {
    if (!window.confirm(`Delete learning path "${path.subject}"?`)) return
    try {
      await db.set(`adminData/learningPaths/${path.id}`, null)
      await db.set(`publicLearningPaths/${path.id}`, null)
      if (editingId === path.id) resetForm()
      onStatus('success', 'Learning path deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete learning path.')
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSavePath} className={ADMIN_CARD_CLASS}>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              {editingId ? 'Edit Learning Path' : 'Create Reusable Learning Path'}
            </h2>
            <p className="text-sm text-[#666666]">
              Hierarchical curriculum CMS: Learning Path → Modules → Topics → Tasks → Resources.
            </p>
          </div>
          {editingId && (
            <button type="button" onClick={resetForm} className={ADMIN_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Subject / Roadmap Title *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., System Design & Distributed Systems"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className={ADMIN_INPUT_CLASS}
            >
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Overview of what this roadmap covers..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Syllabus Summary
            </label>
            <textarea
              rows={2}
              value={syllabusSummary}
              onChange={(e) => setSyllabusSummary(e.target.value)}
              placeholder="Key milestones and core syllabus outline..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Objectives (One per line)
            </label>
            <textarea
              rows={3}
              value={objectivesText}
              onChange={(e) => setObjectivesText(e.target.value)}
              placeholder="Understand caching strategies&#10;Design rate limiters"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Prerequisites (One per line)
            </label>
            <textarea
              rows={3}
              value={prerequisitesText}
              onChange={(e) => setPrerequisitesText(e.target.value)}
              placeholder="HTTP fundamentals&#10;Basic SQL & indexing"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        {/* Hierarchical Module -> Topic -> Task -> Resource Builder */}
        <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 sm:p-5 mb-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#111111]">Curriculum Structure</h3>
              <p className="text-xs text-[#666666]">
                Add modules, topics, practice tasks, private topic notes, and links.
              </p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="New module title..."
                className="px-3 py-2 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
              />
              <button
                type="button"
                onClick={addModule}
                className={`${ADMIN_BTN_SECONDARY} shrink-0`}
              >
                <Plus className="w-4 h-4" />
                Add Module
              </button>
            </div>
          </div>

          {sortedModules.length === 0 ? (
            <p className="text-sm text-[#666666]">No modules added yet.</p>
          ) : (
            <div className="space-y-4">
              {sortedModules.map((mod, modIdx) => {
                const sortedTopics = Object.values(mod.topics || {}).sort(
                  (a, b) => a.order - b.order
                )
                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-[#EAEAEA] bg-white p-4 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAEAEA]">
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-[#F1EDFF] text-[#6C3BFF]">
                          Module {modIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) =>
                            setModules((prev) => ({
                              ...prev,
                              [mod.id]: { ...mod, title: e.target.value },
                            }))
                          }
                          className="flex-1 px-2.5 py-1 text-sm font-semibold rounded border border-[#EAEAEA] text-[#111111]"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveModule(mod.id, -1)}
                          disabled={modIdx === 0}
                          className={`${ADMIN_BTN_SECONDARY} !p-1.5`}
                          aria-label="Move module up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveModule(mod.id, 1)}
                          disabled={modIdx === sortedModules.length - 1}
                          className={`${ADMIN_BTN_SECONDARY} !p-1.5`}
                          aria-label="Move module down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeModule(mod.id)}
                          className={`${ADMIN_BTN_DANGER} !p-1.5`}
                          aria-label="Delete module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Topics */}
                    <div className="space-y-3">
                      {sortedTopics.map((topic) => {
                        const tasksList = Object.values(topic.tasks || {})
                        const resDraft = newResourceByTopic[topic.id] ?? {
                          title: '',
                          url: '',
                          type: 'docs' as const,
                        }
                        const isFocused = highlightedTopicId === topic.id
                        return (
                          <div
                            key={topic.id}
                            className={`rounded-xl border p-3.5 space-y-3 ${
                              isFocused
                                ? 'border-[#6C3BFF] bg-[#FAF8FF]'
                                : 'border-[#EAEAEA] bg-[#FAFAFA]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateTopic(mod.id, topic.id, { completed: !topic.completed })
                                  }
                                  className="cursor-pointer shrink-0"
                                  aria-label={`Toggle completion for ${topic.title}`}
                                >
                                  {topic.completed ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-[#666666]" />
                                  )}
                                </button>
                                <input
                                  type="text"
                                  value={topic.title}
                                  onChange={(e) =>
                                    updateTopic(mod.id, topic.id, { title: e.target.value })
                                  }
                                  className="flex-1 px-2.5 py-1 text-sm font-medium rounded border border-[#EAEAEA] bg-white text-[#111111]"
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() => removeTopic(mod.id, topic.id)}
                                className={ADMIN_BTN_DANGER}
                              >
                                Remove Topic
                              </button>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#666666] mb-1">
                                Private Topic Notes (Never Published)
                              </label>
                              <input
                                type="text"
                                value={topic.privateNotes}
                                onChange={(e) =>
                                  updateTopic(mod.id, topic.id, { privateNotes: e.target.value })
                                }
                                placeholder="Private study notes, questions, reminders..."
                                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
                              />
                            </div>

                            {/* Tasks */}
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold text-[#444444]">
                                Tasks ({tasksList.filter((t) => t.completed).length}/
                                {tasksList.length})
                              </p>
                              {tasksList.map((task) => (
                                <div key={task.id} className="flex items-center justify-between gap-2">
                                  <label className="inline-flex items-center gap-2 text-xs text-[#111111] cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={task.completed}
                                      onChange={() => toggleTask(mod.id, topic.id, task.id)}
                                      className="rounded border-[#EAEAEA] text-[#6C3BFF]"
                                    />
                                    <span className={task.completed ? 'line-through text-[#666666]' : ''}>
                                      {task.title}
                                    </span>
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => removeTask(mod.id, topic.id, task.id)}
                                    className="text-xs text-red-500 hover:underline cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                              <div className="flex gap-2 pt-1">
                                <input
                                  type="text"
                                  value={newTaskTitleByTopic[topic.id] ?? ''}
                                  onChange={(e) =>
                                    setNewTaskTitleByTopic((prev) => ({
                                      ...prev,
                                      [topic.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Add topic task..."
                                  className="flex-1 px-2.5 py-1 text-xs rounded border border-[#EAEAEA] bg-white text-[#111111]"
                                />
                                <button
                                  type="button"
                                  onClick={() => addTask(mod.id, topic.id)}
                                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#EAEAEA] bg-white hover:bg-[#F5F5F7] text-[#111111] cursor-pointer"
                                >
                                  + Task
                                </button>
                              </div>
                            </div>

                            {/* Resources */}
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold text-[#444444]">
                                Resources ({(topic.resources || []).length})
                              </p>
                              {(topic.resources || []).length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {topic.resources.map((res) => (
                                    <span
                                      key={res.id}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#EAEAEA] text-xs text-[#111111]"
                                    >
                                      [{res.type}] {res.title}
                                      <button
                                        type="button"
                                        onClick={() => removeResource(mod.id, topic.id, res.id)}
                                        className="text-red-500 hover:text-red-700 cursor-pointer"
                                      >
                                        ×
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                              <div className="flex flex-wrap gap-2 pt-1">
                                <select
                                  value={resDraft.type}
                                  onChange={(e) =>
                                    setNewResourceByTopic((prev) => ({
                                      ...prev,
                                      [topic.id]: {
                                        ...resDraft,
                                        type: e.target.value as LearningResource['type'],
                                      },
                                    }))
                                  }
                                  className="px-2 py-1 text-xs rounded border border-[#EAEAEA] bg-white text-[#111111]"
                                >
                                  <option value="docs">Docs</option>
                                  <option value="video">Video</option>
                                  <option value="article">Article</option>
                                </select>
                                <input
                                  type="text"
                                  value={resDraft.title}
                                  onChange={(e) =>
                                    setNewResourceByTopic((prev) => ({
                                      ...prev,
                                      [topic.id]: { ...resDraft, title: e.target.value },
                                    }))
                                  }
                                  placeholder="Resource title"
                                  className="flex-1 min-w-[120px] px-2.5 py-1 text-xs rounded border border-[#EAEAEA] bg-white text-[#111111]"
                                />
                                <input
                                  type="url"
                                  value={resDraft.url}
                                  onChange={(e) =>
                                    setNewResourceByTopic((prev) => ({
                                      ...prev,
                                      [topic.id]: { ...resDraft, url: e.target.value },
                                    }))
                                  }
                                  placeholder="https://..."
                                  className="flex-1 min-w-[140px] px-2.5 py-1 text-xs rounded border border-[#EAEAEA] bg-white text-[#111111]"
                                />
                                <button
                                  type="button"
                                  onClick={() => addResource(mod.id, topic.id)}
                                  className="px-2.5 py-1 text-xs font-medium rounded border border-[#EAEAEA] bg-white hover:bg-[#F5F5F7] text-[#111111] cursor-pointer"
                                >
                                  + Resource
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newTopicTitleByMod[mod.id] ?? ''}
                          onChange={(e) =>
                            setNewTopicTitleByMod((prev) => ({
                              ...prev,
                              [mod.id]: e.target.value,
                            }))
                          }
                          placeholder={`Add topic inside "${mod.title}"...`}
                          className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
                        />
                        <button
                          type="button"
                          onClick={() => addTopic(mod.id)}
                          className={ADMIN_BTN_SECONDARY}
                        >
                          + Add Topic
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-sm text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded border-[#EAEAEA] text-[#6C3BFF] focus:ring-[#6C3BFF]"
              />
              Publish sanitized roadmap to portfolio Learning Area
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={started}
                onChange={(e) => setStarted(e.target.checked)}
                className="rounded border-[#EAEAEA] text-[#6C3BFF] focus:ring-[#6C3BFF]"
              />
              Mark as actively started
            </label>
          </div>

          <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Learning Path' : 'Save Learning Path'}
          </button>
        </div>
      </form>

      {/* Saved Roadmaps */}
      <div className={ADMIN_CARD_CLASS}>
        <h3 className="text-lg font-bold text-[#111111] mb-4">
          Learning Paths ({paths.length})
        </h3>
        {paths.length === 0 ? (
          <p className="text-sm text-[#666666]">
            No learning paths created yet. Add a subject roadmap above to organize modules, topics,
            and tasks.
          </p>
        ) : (
          <div className="space-y-4">
            {paths.map((path) => {
              const summary = computeLearningPathProgress(path)
              return (
                <div
                  key={path.id}
                  className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#111111]">
                          <BookOpen className="w-4 h-4 text-[#6C3BFF]" />
                          {path.subject}
                        </span>
                        <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-white border border-[#EAEAEA] text-[#444444]">
                          {path.difficulty}
                        </span>
                        <VisibilityBadge isPublic={path.isPublic} />
                      </div>
                      {path.description && (
                        <p className="text-sm text-[#666666]">{path.description}</p>
                      )}
                      <p className="text-xs text-[#444444]">
                        Progress: {summary.completedTopics}/{summary.totalTopics} topics (
                        {summary.progressPct}%)
                        {summary.nextIncompleteTopicTitle
                          ? ` · Next up: ${summary.nextIncompleteTopicTitle}`
                          : summary.totalTopics > 0
                            ? ' · All topics completed'
                            : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {summary.totalTopics > 0 && summary.nextIncompleteTopicTitle && (
                        <button
                          type="button"
                          onClick={() => handleResumeNextTopic(path)}
                          className={ADMIN_BTN_PRIMARY}
                        >
                          <Play className="w-3.5 h-3.5" />
                          {path.started ? 'Resume Learning' : 'Start Learning'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleTogglePublic(path)}
                        className={ADMIN_BTN_SECONDARY}
                      >
                        {path.isPublic ? 'Make Private' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(path)}
                        className={ADMIN_BTN_SECONDARY}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePath(path)}
                        className={ADMIN_BTN_DANGER}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#EAEAEA] overflow-hidden">
                    <div
                      className="h-full bg-[#6C3BFF] transition-all duration-300"
                      style={{ width: `${summary.progressPct}%` }}
                    />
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
