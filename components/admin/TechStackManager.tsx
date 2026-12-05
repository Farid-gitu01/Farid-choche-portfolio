'use client'

import { useMemo, useState } from 'react'
import { db } from '@/lib/firebase-db'
import {
  SKILL_LEVELS,
  TECH_STACK_CATEGORIES,
  TECH_STACK_STATUSES,
  toPublicTechStack,
  type ResourceLink,
  type SkillLevel,
  type TechStackCategory,
  type TechStackEntry,
  type TechStackStatus,
} from '@/lib/growth-data'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  VisibilityBadge,
} from '@/components/admin/AdminUI'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'

interface TechStackManagerProps {
  items: TechStackEntry[]
  onStatus: (type: 'success' | 'error', text: string) => void
}

export default function TechStackManager({ items, onStatus }: TechStackManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [category, setCategory] = useState<TechStackCategory>('frontend')
  const [level, setLevel] = useState<SkillLevel>('Intermediate')
  const [status, setStatus] = useState<TechStackStatus>('Practiced')
  const [order, setOrder] = useState<number>(items.length + 1)
  const [description, setDescription] = useState('')
  const [learningNotes, setLearningNotes] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [resources, setResources] = useState<ResourceLink[]>([])
  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [saving, setSaving] = useState(false)

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false
      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [items, categoryFilter, searchQuery])

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setCategory('frontend')
    setLevel('Intermediate')
    setStatus('Practiced')
    setOrder(items.length + 1)
    setDescription('')
    setLearningNotes('')
    setIsPublic(true)
    setResources([])
    setResTitle('')
    setResUrl('')
  }

  const startEdit = (item: TechStackEntry) => {
    setEditingId(item.id)
    setName(item.name)
    setCategory(item.category)
    setLevel(item.level)
    setStatus(item.status)
    setOrder(item.order)
    setDescription(item.description)
    setLearningNotes(item.learningNotes)
    setIsPublic(item.isPublic)
    setResources(item.resources || [])
  }

  const addResource = () => {
    if (!resTitle.trim() || !resUrl.trim()) {
      onStatus('error', 'Provide both resource title and URL.')
      return
    }
    setResources((prev) => [...prev, { title: resTitle.trim(), url: resUrl.trim() }])
    setResTitle('')
    setResUrl('')
  }

  const removeResource = (idx: number) => {
    setResources((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      onStatus('error', 'Technology name is required.')
      return
    }
    setSaving(true)
    try {
      const id = editingId ?? `tech_${Date.now()}`
      const existing = items.find((t) => t.id === id)
      const now = new Date().toISOString()
      const entry: TechStackEntry = {
        id,
        name: name.trim(),
        category,
        description: description.trim(),
        learningNotes: learningNotes.trim(),
        level,
        status,
        resources,
        isPublic,
        order: Number.isFinite(order) ? order : items.length + 1,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }

      await db.set(`adminData/techStack/${id}`, entry)
      if (entry.isPublic) {
        await db.set(`techStack/${id}`, toPublicTechStack(entry))
      } else {
        await db.set(`techStack/${id}`, null)
      }

      onStatus('success', editingId ? 'Tech stack entry updated.' : 'Tech stack entry added.')
      resetForm()
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save tech stack item.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleVisibility = async (item: TechStackEntry) => {
    try {
      const updated: TechStackEntry = {
        ...item,
        isPublic: !item.isPublic,
        updatedAt: new Date().toISOString(),
      }
      await db.set(`adminData/techStack/${item.id}`, updated)
      if (updated.isPublic) {
        await db.set(`techStack/${item.id}`, toPublicTechStack(updated))
      } else {
        await db.set(`techStack/${item.id}`, null)
      }
      onStatus(
        'success',
        updated.isPublic ? 'Published to Tech Stack section.' : 'Hidden from public Tech Stack.'
      )
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to toggle visibility.')
    }
  }

  const handleDelete = async (item: TechStackEntry) => {
    if (!window.confirm(`Delete "${item.name}" from Tech Stack?`)) return
    try {
      await db.set(`adminData/techStack/${item.id}`, null)
      await db.set(`techStack/${item.id}`, null)
      if (editingId === item.id) resetForm()
      onStatus('success', 'Tech stack entry deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete entry.')
    }
  }

  const getCategoryLabel = (catId: TechStackCategory) =>
    TECH_STACK_CATEGORIES.find((c) => c.id === catId)?.label ?? catId

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className={ADMIN_CARD_CLASS}>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              {editingId ? 'Edit Tech Stack Item' : 'Add Tech Stack Item'}
            </h2>
            <p className="text-sm text-[#666666]">
              Manage categorized technical skills, real skill levels, learning status, resources,
              and private learning notes.
            </p>
          </div>
          {editingId && (
            <button type="button" onClick={resetForm} className={ADMIN_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Technology Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Next.js, PostgreSQL, Data Structures"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TechStackCategory)}
              className={ADMIN_INPUT_CLASS}
            >
              {TECH_STACK_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Proficiency Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel)}
              className={ADMIN_INPUT_CLASS}
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Learning Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TechStackStatus)}
              className={ADMIN_INPUT_CLASS}
            >
              {TECH_STACK_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Public Description / Experience Summary
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="How you apply this technology in projects..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Display Order
            </label>
            <input
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value) || 1)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-[#111111] mb-1.5">
            Private Learning Notes (Never Published)
          </label>
          <textarea
            rows={2}
            value={learningNotes}
            onChange={(e) => setLearningNotes(e.target.value)}
            placeholder="Personal notes, areas to revise — automatically stripped from public data"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        {/* Learning Resources */}
        <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 mb-5">
          <label className="block text-sm font-medium text-[#111111] mb-2">
            Reference Resources
          </label>
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <input
              type="text"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="Resource title (e.g., Official Docs)"
              className={ADMIN_INPUT_CLASS}
            />
            <input
              type="url"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              placeholder="https://..."
              className={ADMIN_INPUT_CLASS}
            />
            <button
              type="button"
              onClick={addResource}
              className={`${ADMIN_BTN_SECONDARY} shrink-0`}
            >
              Add Link
            </button>
          </div>
          {resources.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {resources.map((res, idx) => (
                <span
                  key={`${res.url}-${idx}`}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#EAEAEA] text-xs text-[#111111]"
                >
                  {res.title}
                  <button
                    type="button"
                    onClick={() => removeResource(idx)}
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                    aria-label={`Remove ${res.title}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-[#EAEAEA] text-[#6C3BFF] focus:ring-[#6C3BFF]"
            />
            Show publicly in portfolio Tech Stack section
          </label>

          <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Tech Item' : 'Add Tech Item'}
          </button>
        </div>
      </form>

      {/* List */}
      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h3 className="text-lg font-bold text-[#111111]">
            Tech Stack Catalog ({filteredItems.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search technologies..."
              className="px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
            >
              <option value="ALL">All 4 Categories</option>
              {TECH_STACK_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <p className="text-sm text-[#666666]">No tech stack entries match the filter.</p>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#111111]">{item.name}</span>
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-[#F1EDFF] text-[#6C3BFF]">
                      {getCategoryLabel(item.category)}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-white border border-[#EAEAEA] text-[#444444]">
                      {item.level}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-white border border-[#EAEAEA] text-[#444444]">
                      {item.status}
                    </span>
                    <VisibilityBadge isPublic={item.isPublic} />
                  </div>
                  {item.description && (
                    <p className="text-sm text-[#666666]">{item.description}</p>
                  )}
                  {item.resources.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {item.resources.map((res, idx) => (
                        <a
                          key={`${res.url}-${idx}`}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#6C3BFF] hover:underline"
                        >
                          {res.title}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(item)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    {item.isPublic ? 'Make Private' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className={ADMIN_BTN_DANGER}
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
