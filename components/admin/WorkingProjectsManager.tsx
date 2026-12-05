'use client'

import { useState, useMemo } from 'react'
import { db } from '@/lib/firebase-db'
import { fileStorage } from '@/lib/firebase-storage'
import {
  WORKING_PROJECT_CATEGORIES,
  WORKING_PROJECT_STATUSES,
  toPublicWorkingProject,
  type WorkingProjectCategory,
  type WorkingProjectItem,
  type WorkingProjectStatus,
} from '@/lib/growth-data'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  VisibilityBadge,
} from '@/components/admin/AdminUI'

interface WorkingProjectFormState {
  category: WorkingProjectCategory
  title: string
  description: string
  imageUrl: string
  imageStoragePath: string
  technologies: string
  githubUrl: string
  liveUrl: string
  status: WorkingProjectStatus
  featured: boolean
  isPublic: boolean
  order: number
}

const EMPTY_FORM: WorkingProjectFormState = {
  category: 'landing_page',
  title: '',
  description: '',
  imageUrl: '',
  imageStoragePath: '',
  technologies: '',
  githubUrl: '',
  liveUrl: '',
  status: 'Completed',
  featured: false,
  isPublic: true,
  order: 0,
}

export default function WorkingProjectsManager({
  items,
  onStatus,
}: {
  items: WorkingProjectItem[]
  onStatus: (type: 'success' | 'error', text: string) => void
}) {
  const [form, setForm] = useState<WorkingProjectFormState>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeCatFilter, setActiveCatFilter] = useState<'all' | WorkingProjectCategory>('all')

  const filtered = useMemo(() => {
    if (activeCatFilter === 'all') return items
    return items.filter((i) => i.category === activeCatFilter)
  }, [items, activeCatFilter])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const { url, storagePath } = await fileStorage.uploadPublicImage('working-projects', file)
      setForm((prev) => ({ ...prev, imageUrl: url, imageStoragePath: storagePath }))
      onStatus('success', 'Thumbnail uploaded to Firebase Storage.')
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Image upload failed.')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      onStatus('error', 'Project title is required.')
      return
    }
    setSaving(true)
    const now = new Date().toISOString()
    const id = editingId || Date.now().toString()
    const existing = editingId ? items.find((i) => i.id === editingId) : undefined

    const record: WorkingProjectItem = {
      id,
      category: form.category,
      title: form.title.trim(),
      description: form.description.trim(),
      ...(form.imageUrl.trim() ? { imageUrl: form.imageUrl.trim() } : {}),
      ...(form.imageStoragePath ? { imageStoragePath: form.imageStoragePath } : {}),
      technologies: form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      ...(form.githubUrl.trim() ? { githubUrl: form.githubUrl.trim() } : {}),
      ...(form.liveUrl.trim() ? { liveUrl: form.liveUrl.trim() } : {}),
      status: form.status,
      featured: form.featured,
      isPublic: form.isPublic,
      order: Number(form.order) || 0,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    }

    try {
      await db.set(`adminData/workingProjects/${id}`, record)
      await db.set(
        `workingProjects/${id}`,
        record.isPublic ? toPublicWorkingProject(record) : null
      )
      onStatus('success', editingId ? 'Working project updated.' : 'Working project added.')
      resetForm()
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Failed to save working project.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item: WorkingProjectItem) => {
    setEditingId(item.id)
    setForm({
      category: item.category,
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl || '',
      imageStoragePath: item.imageStoragePath || '',
      technologies: item.technologies.join(', '),
      githubUrl: item.githubUrl || '',
      liveUrl: item.liveUrl || '',
      status: item.status,
      featured: item.featured,
      isPublic: item.isPublic,
      order: item.order,
    })
  }

  const handleMoveOrder = async (item: WorkingProjectItem, delta: number) => {
    const updated: WorkingProjectItem = {
      ...item,
      order: item.order + delta,
      updatedAt: new Date().toISOString(),
    }
    try {
      await db.set(`adminData/workingProjects/${item.id}`, updated)
      if (updated.isPublic) {
        await db.set(`workingProjects/${item.id}`, toPublicWorkingProject(updated))
      }
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Failed to reorder project.')
    }
  }

  const handleDelete = async (item: WorkingProjectItem) => {
    if (!confirm(`Delete working project "${item.title}"?`)) return
    try {
      await db.set(`adminData/workingProjects/${item.id}`, null)
      await db.set(`workingProjects/${item.id}`, null)
      if (item.imageStoragePath) {
        await fileStorage.delete(item.imageStoragePath).catch(() => undefined)
      }
      if (editingId === item.id) resetForm()
      onStatus('success', 'Working project deleted.')
    } catch (err) {
      onStatus('error', err instanceof Error ? err.message : 'Failed to delete project.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111111] tracking-tight">Working Projects Management</h2>
        <p className="text-sm text-[#666666]">
          Manage Landing Page Projects (L→R marquee) and Product &amp; Service-Based Projects (R→L marquee).
        </p>
      </div>

      <form onSubmit={handleSubmit} className={`${ADMIN_CARD_CLASS} space-y-4`}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#111111]">
            {editingId ? 'Edit Working Project' : 'Add Working Project'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className={ADMIN_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="wp-category" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Category *
            </label>
            <select
              id="wp-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as WorkingProjectCategory })}
              className={ADMIN_INPUT_CLASS}
            >
              {WORKING_PROJECT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wp-title" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Project Name *
            </label>
            <input
              id="wp-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Agency Landing Page"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="wp-status" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Status
            </label>
            <select
              id="wp-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as WorkingProjectStatus })}
              className={ADMIN_INPUT_CLASS}
            >
              {WORKING_PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="wp-desc" className="block text-xs font-semibold text-[#111111] mb-1.5">
            Description
          </label>
          <textarea
            id="wp-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe what the project solves and key features..."
            className={`${ADMIN_INPUT_CLASS} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="wp-image-url" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Thumbnail URL / Path
            </label>
            <input
              id="wp-image-url"
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="/car-selling-platform.png or https://..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="wp-image-file" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Or Upload Screenshot (Max 5 MB)
            </label>
            <input
              id="wp-image-file"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploadingImage}
              className="w-full text-xs text-[#666666] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-[#EAEAEA] file:text-xs file:font-semibold file:bg-[#F1EDFF] file:text-[#6C3BFF] cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="wp-tech" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Tech Stack (Comma Separated)
            </label>
            <input
              id="wp-tech"
              type="text"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              placeholder="Next.js, Tailwind CSS, TypeScript"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="wp-github" className="block text-xs font-semibold text-[#111111] mb-1.5">
              GitHub URL
            </label>
            <input
              id="wp-github"
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="wp-live" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Live Demo URL
            </label>
            <input
              id="wp-live"
              type="url"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              placeholder="https://..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <div className="w-28">
            <label htmlFor="wp-order" className="block text-xs font-semibold text-[#111111] mb-1">
              Display Order
            </label>
            <input
              id="wp-order"
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4 accent-[#6C3BFF]"
            />
            Featured Project
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              className="w-4 h-4 accent-[#6C3BFF]"
            />
            Visible on Public Portfolio
          </label>
        </div>

        <button type="submit" disabled={saving || uploadingImage} className={ADMIN_BTN_PRIMARY}>
          {saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}
        </button>
      </form>

      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-[#111111]">Working Projects ({filtered.length})</h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCatFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                activeCatFilter === 'all'
                  ? 'bg-[#6C3BFF] text-white'
                  : 'bg-[#F7F7F9] text-[#666666] border border-[#EAEAEA]'
              }`}
            >
              All
            </button>
            {WORKING_PROJECT_CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => setActiveCatFilter(c.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  activeCatFilter === c.id
                    ? 'bg-[#6C3BFF] text-white'
                    : 'bg-[#F7F7F9] text-[#666666] border border-[#EAEAEA]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#666666] py-4">No working projects added yet.</p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-[#F7F7F9] border border-[#EAEAEA] rounded-xl flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#6C3BFF] bg-[#F1EDFF] px-2.5 py-0.5 rounded">
                      {item.category === 'landing_page' ? 'Landing Page' : 'Product & Service'}
                    </span>
                    <span className="text-xs text-[#666666] bg-white border border-[#EAEAEA] px-2 py-0.5 rounded">
                      {item.status} · #{item.order}
                    </span>
                    <VisibilityBadge isPublic={item.isPublic} />
                  </div>
                  <h4 className="font-bold text-[#111111] text-base">{item.title}</h4>
                  {item.description && <p className="text-xs text-[#666666]">{item.description}</p>}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.technologies.map((t, i) => (
                      <span key={i} className="text-[11px] bg-white px-2 py-0.5 rounded border border-[#EAEAEA] text-[#666666]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                  <button type="button" onClick={() => handleMoveOrder(item, -1)} className={ADMIN_BTN_SECONDARY} title="Move earlier">
                    ↑
                  </button>
                  <button type="button" onClick={() => handleMoveOrder(item, 1)} className={ADMIN_BTN_SECONDARY} title="Move later">
                    ↓
                  </button>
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
