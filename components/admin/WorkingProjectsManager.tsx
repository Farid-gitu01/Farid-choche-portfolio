'use client'

import { useState, useMemo } from 'react'
import { db } from '@/lib/firebase-db'
import { fileStorage } from '@/lib/firebase-storage'
import { parseProjectImages, type ProjectImageItem } from '@/lib/portfolio-data'
import {
  WORKING_PROJECT_CATEGORIES,
  WORKING_PROJECT_STATUSES,
  toPublicWorkingProject,
  type WorkingProjectCategory,
  type WorkingProjectItem,
  type WorkingProjectStatus,
} from '@/lib/growth-data'
import { MultiImageManager } from '@/components/admin/ImageUploadField'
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
  images: ProjectImageItem[]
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
  images: [],
  technologies: '',
  githubUrl: '',
  liveUrl: '',
  status: 'Completed',
  featured: false,
  isPublic: true,
  order: 0,
}

function sanitizeWorkingProjectImages(items: ProjectImageItem[]): ProjectImageItem[] {
  return items.map((item, idx) => {
    const clean: ProjectImageItem = {
      id: item.id,
      url: item.url,
      source: item.source,
      order: idx,
    }
    if (item.storagePath) clean.storagePath = item.storagePath
    if (item.fileName) clean.fileName = item.fileName
    return clean
  })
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
    const cleanImages = sanitizeWorkingProjectImages(form.images)
    const primaryUrl = cleanImages[0]?.url || form.imageUrl.trim()
    const primaryStoragePath = cleanImages[0]?.storagePath || form.imageStoragePath

    const record: WorkingProjectItem = {
      id,
      category: form.category,
      title: form.title.trim(),
      description: form.description.trim(),
      ...(primaryUrl ? { imageUrl: primaryUrl } : {}),
      ...(primaryStoragePath ? { imageStoragePath: primaryStoragePath } : {}),
      ...(cleanImages.length > 0 ? { images: cleanImages } : {}),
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
    const parsedImages = parseProjectImages(item.images, item.imageUrl).map((img, idx) =>
      idx === 0 && !img.storagePath && item.imageStoragePath
        ? { ...img, storagePath: item.imageStoragePath, source: 'upload' as const }
        : img
    )
    setForm({
      category: item.category,
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl || parsedImages[0]?.url || '',
      imageStoragePath: item.imageStoragePath || parsedImages[0]?.storagePath || '',
      images: parsedImages,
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
      const paths = new Set<string>()
      if (item.imageStoragePath) paths.add(item.imageStoragePath)
      for (const img of parseProjectImages(item.images, item.imageUrl)) {
        if (img.storagePath) paths.add(img.storagePath)
      }
      for (const path of paths) {
        await fileStorage.delete(path).catch(() => undefined)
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
        <h2 className="text-2xl font-bold text-white tracking-tight">Working Projects Management</h2>
        <p className="text-sm text-[#A3A3A3]">
          Manage Landing Page Projects (L→R marquee) and Product &amp; Service-Based Projects (R→L marquee).
        </p>
      </div>

      <form onSubmit={handleSubmit} className={`${ADMIN_CARD_CLASS} space-y-4`}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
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
            <label htmlFor="wp-category" className="block text-xs font-semibold text-white mb-1.5">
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
            <label htmlFor="wp-title" className="block text-xs font-semibold text-white mb-1.5">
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
            <label htmlFor="wp-status" className="block text-xs font-semibold text-white mb-1.5">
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
          <label htmlFor="wp-desc" className="block text-xs font-semibold text-white mb-1.5">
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

        <MultiImageManager
          label="Project Screenshots & Thumbnail Images"
          folder="working-projects"
          images={form.images}
          disabled={saving}
          urlPlaceholder="/car-selling-platform.png or https://..."
          onStatus={onStatus}
          onChange={(nextImages) =>
            setForm((prev) => ({
              ...prev,
              images: nextImages,
              imageUrl: nextImages[0]?.url || '',
              imageStoragePath: nextImages[0]?.storagePath || '',
            }))
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="wp-tech" className="block text-xs font-semibold text-white mb-1.5">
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
            <label htmlFor="wp-github" className="block text-xs font-semibold text-white mb-1.5">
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
            <label htmlFor="wp-live" className="block text-xs font-semibold text-white mb-1.5">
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
            <label htmlFor="wp-order" className="block text-xs font-semibold text-white mb-1">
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

          <label className="flex items-center gap-2 text-xs font-medium text-white cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4 accent-[#FFD600]"
            />
            Featured Project
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-white cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              className="w-4 h-4 accent-[#FFD600]"
            />
            Visible on Public Portfolio
          </label>
        </div>

        <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
          {saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}
        </button>
      </form>

      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-white">Working Projects ({filtered.length})</h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCatFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                activeCatFilter === 'all'
                  ? 'bg-[#FFD600] text-[#090909]'
                  : 'bg-[#090909] text-[#A3A3A3] border border-[#303030]'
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
                    ? 'bg-[#FFD600] text-[#090909]'
                    : 'bg-[#090909] text-[#A3A3A3] border border-[#303030]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#A3A3A3] py-4">No working projects added yet.</p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-[#090909] border border-[#303030] rounded-xl flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#FFD600] bg-[#FFD600]/15 px-2.5 py-0.5 rounded">
                      {item.category === 'landing_page' ? 'Landing Page' : 'Product & Service'}
                    </span>
                    <span className="text-xs text-[#A3A3A3] bg-[#242424] border border-[#303030] px-2 py-0.5 rounded">
                      {item.status} · #{item.order}
                    </span>
                    <VisibilityBadge isPublic={item.isPublic} />
                  </div>
                  <h4 className="font-bold text-white text-base">{item.title}</h4>
                  {item.description && <p className="text-xs text-[#A3A3A3]">{item.description}</p>}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.technologies.map((t, i) => (
                      <span key={i} className="text-[11px] bg-[#242424] px-2 py-0.5 rounded border border-[#303030] text-[#A3A3A3]">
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
