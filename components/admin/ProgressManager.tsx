'use client'

import { useState, useMemo } from 'react'
import { db } from '@/lib/firebase-db'
import {
  DIFFICULTY_LEVELS,
  PROGRESS_STATUSES,
  SKILL_LEVELS,
  toPublicProgress,
  type DifficultyLevel,
  type ProgressEntry,
  type ProgressStatus,
  type SkillLevel,
} from '@/lib/growth-data'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  VisibilityBadge,
} from '@/components/admin/AdminUI'

interface ProgressFormState {
  technology: string
  category: string
  taskTitle: string
  description: string
  learningObjectives: string
  toUnderstand: string
  difficulty: DifficultyLevel
  startDate: string
  targetDate: string
  progressPct: number
  status: ProgressStatus
  skillLevel: SkillLevel
  isPublic: boolean
}

const EMPTY_FORM: ProgressFormState = {
  technology: '',
  category: 'Frontend',
  taskTitle: '',
  description: '',
  learningObjectives: '',
  toUnderstand: '',
  difficulty: 'Medium',
  startDate: '',
  targetDate: '',
  progressPct: 0,
  status: 'Learning',
  skillLevel: 'Beginner',
  isPublic: true,
}

export default function ProgressManager({
  items,
  onStatus,
}: {
  items: ProgressEntry[]
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const [form, setForm] = useState<ProgressFormState>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filterTech, setFilterTech] = useState('all')
  const [saving, setSaving] = useState(false)

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category).filter(Boolean))
    return ['all', ...Array.from(set)]
  }, [items])

  const filtered = useMemo(() => {
    if (filterTech === 'all') return items
    return items.filter((i) => i.category === filterTech)
  }, [items, filterTech])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.technology.trim() || !form.taskTitle.trim()) {
      onStatus('error', 'Technology name and task title are required.')
      return
    }

    setSaving(true)
    const now = new Date().toISOString()
    const id = editingId || Date.now().toString()
    const existing = editingId ? items.find((i) => i.id === editingId) : undefined

    const record: ProgressEntry = {
      id,
      technology: form.technology.trim(),
      category: form.category.trim() || 'General',
      taskTitle: form.taskTitle.trim(),
      description: form.description.trim(),
      learningObjectives: form.learningObjectives
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      toUnderstand: form.toUnderstand.trim(),
      difficulty: form.difficulty,
      startDate: form.startDate,
      targetDate: form.targetDate,
      progressPct: form.status === 'Completed' ? 100 : Math.min(100, Math.max(0, Number(form.progressPct) || 0)),
      status: form.status,
      skillLevel: form.skillLevel,
      isPublic: form.isPublic,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    }

    try {
      await db.set(`adminData/progress/${id}`, record)
      await db.set(
        `publicProgress/${id}`,
        record.isPublic ? toPublicProgress(record) : null
      )
      onStatus('success', editingId ? 'Progress goal updated.' : 'Learning goal added.')
      resetForm()
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Failed to save progress goal.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item: ProgressEntry) => {
    setEditingId(item.id)
    setForm({
      technology: item.technology,
      category: item.category,
      taskTitle: item.taskTitle,
      description: item.description,
      learningObjectives: item.learningObjectives.join('\n'),
      toUnderstand: item.toUnderstand,
      difficulty: item.difficulty,
      startDate: item.startDate,
      targetDate: item.targetDate,
      progressPct: item.progressPct,
      status: item.status,
      skillLevel: item.skillLevel,
      isPublic: item.isPublic,
    })
  }

  const handleMarkCompleted = async (item: ProgressEntry) => {
    const updated: ProgressEntry = {
      ...item,
      status: 'Completed',
      progressPct: 100,
      updatedAt: new Date().toISOString(),
    }
    try {
      await db.set(`adminData/progress/${item.id}`, updated)
      if (updated.isPublic) {
        await db.set(`publicProgress/${item.id}`, toPublicProgress(updated))
      }
      onStatus('success', `Marked "${item.taskTitle}" as Completed.`)
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Failed to update status.')
    }
  }

  const handleDelete = async (item: ProgressEntry) => {
    if (!confirm(`Delete learning goal "${item.taskTitle}"?`)) return
    try {
      await db.set(`adminData/progress/${item.id}`, null)
      await db.set(`publicProgress/${item.id}`, null)
      if (editingId === item.id) resetForm()
      onStatus('success', 'Learning goal deleted.')
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Failed to delete learning goal.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111111] tracking-tight">My Progress Management</h2>
        <p className="text-sm text-[#666666]">
          Track technologies, learning tasks, skill levels, and choose what appears publicly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className={`${ADMIN_CARD_CLASS} space-y-4`}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#111111]">
            {editingId ? 'Edit Learning Goal' : 'Add New Learning Goal'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className={ADMIN_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prog-tech" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Technology / Skill *
            </label>
            <input
              id="prog-tech"
              type="text"
              required
              value={form.technology}
              onChange={(e) => setForm({ ...form, technology: e.target.value })}
              placeholder="e.g. TypeScript, Next.js"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prog-category" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Category
            </label>
            <input
              id="prog-category"
              type="text"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Frontend / Backend / CS"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prog-title" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Task Title *
            </label>
            <input
              id="prog-title"
              type="text"
              required
              value={form.taskTitle}
              onChange={(e) => setForm({ ...form, taskTitle: e.target.value })}
              placeholder="Master Server Actions & Caching"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prog-desc" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Task Description
            </label>
            <textarea
              id="prog-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What this learning goal covers..."
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>
          <div>
            <label htmlFor="prog-objectives" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Learning Objectives (One per line)
            </label>
            <textarea
              id="prog-objectives"
              rows={3}
              value={form.learningObjectives}
              onChange={(e) => setForm({ ...form, learningObjectives: e.target.value })}
              placeholder={'Understand data revalidation\nBuild validated form mutations'}
              className={`${ADMIN_INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="prog-understand" className="block text-xs font-semibold text-[#111111] mb-1.5">
            What I Need to Understand
          </label>
          <input
            id="prog-understand"
            type="text"
            value={form.toUnderstand}
            onChange={(e) => setForm({ ...form, toUnderstand: e.target.value })}
            placeholder="Key concepts, edge cases, or mental models..."
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label htmlFor="prog-difficulty" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Difficulty
            </label>
            <select
              id="prog-difficulty"
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value as DifficultyLevel })}
              className={ADMIN_INPUT_CLASS}
            >
              {DIFFICULTY_LEVELS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prog-status" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Status
            </label>
            <select
              id="prog-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProgressStatus })}
              className={ADMIN_INPUT_CLASS}
            >
              {PROGRESS_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prog-level" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Skill Level (Manual)
            </label>
            <select
              id="prog-level"
              value={form.skillLevel}
              onChange={(e) => setForm({ ...form, skillLevel: e.target.value as SkillLevel })}
              className={ADMIN_INPUT_CLASS}
            >
              {SKILL_LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prog-pct" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Progress (%)
            </label>
            <input
              id="prog-pct"
              type="number"
              min={0}
              max={100}
              value={form.progressPct}
              onChange={(e) => setForm({ ...form, progressPct: Number(e.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prog-start" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Start Date
            </label>
            <input
              id="prog-start"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prog-target" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Target Date
            </label>
            <input
              id="prog-target"
              type="date"
              value={form.targetDate}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            id="prog-public"
            type="checkbox"
            checked={form.isPublic}
            onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
            className="w-4 h-4 accent-[#6C3BFF] cursor-pointer"
          />
          <label htmlFor="prog-public" className="text-xs font-medium text-[#111111] cursor-pointer">
            Visible on public portfolio (&ldquo;My Progress&rdquo; section)
          </label>
        </div>

        <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
          {saving ? 'Saving...' : editingId ? 'Update Goal' : 'Add Learning Goal'}
        </button>
      </form>

      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-[#111111]">Learning Goals ({filtered.length})</h3>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setFilterTech(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  filterTech === cat
                    ? 'bg-[#6C3BFF] text-white'
                    : 'bg-[#F7F7F9] text-[#666666] border border-[#EAEAEA]'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#666666] py-4">No learning goals recorded yet.</p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-[#F7F7F9] border border-[#EAEAEA] rounded-xl flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#6C3BFF] bg-[#F1EDFF] px-2.5 py-0.5 rounded">
                      {item.technology}
                    </span>
                    <span className="text-xs font-medium text-[#111111] bg-white border border-[#EAEAEA] px-2 py-0.5 rounded">
                      {item.status} · {item.progressPct}%
                    </span>
                    <span className="text-xs text-[#666666]">Level: {item.skillLevel}</span>
                    <VisibilityBadge isPublic={item.isPublic} />
                  </div>
                  <h4 className="font-bold text-[#111111] text-base">{item.taskTitle}</h4>
                  {item.description && (
                    <p className="text-xs text-[#666666]">{item.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                  {item.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => handleMarkCompleted(item)}
                      className={ADMIN_BTN_SECONDARY}
                    >
                      Mark Completed
                    </button>
                  )}
                  <button type="button" onClick={() => handleEdit(item)} className={ADMIN_BTN_SECONDARY}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(item)} className={ADMIN_BTN_DANGER}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
