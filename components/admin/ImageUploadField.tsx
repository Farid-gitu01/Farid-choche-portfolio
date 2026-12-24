'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { fileStorage } from '@/lib/firebase-storage'
import {
  ALLOWED_IMAGE_EXTENSIONS,
  MAX_IMAGE_SIZE_LABEL,
  formatBytes,
  getFileSignature,
  validateImageFile,
} from '@/lib/image-upload'
import type { ProjectImageItem } from '@/lib/portfolio-data'

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#090909] border border-[#303030] rounded-xl text-sm text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all'

let clientImageSequence = 0
function nextImageId(prefix: string): string {
  clientImageSequence += 1
  return `${prefix}-${Date.now()}-${clientImageSequence}`
}

interface StagedImageItem {
  id: string
  file: File
  signature: string
  previewUrl: string
  progress: number
  status: 'queued' | 'uploading' | 'uploaded' | 'failed'
  error?: string
  result?: {
    url: string
    storagePath: string
    originalSize: number
    finalSize: number
    optimized: boolean
  }
}

export interface SingleImageFieldProps {
  label?: string
  folder: string
  value: string
  storagePath?: string
  onChange: (next: { url: string; storagePath?: string }) => void
  placeholder?: string
  helperText?: string
  urlInputId?: string
  previewShape?: 'square' | 'circle' | 'wide'
  disabled?: boolean
}

export function SingleImageField({
  label = 'Image',
  folder,
  value,
  storagePath,
  onChange,
  placeholder = 'https://... or /image.png',
  helperText,
  urlInputId,
  previewShape = 'square',
  disabled = false,
}: SingleImageFieldProps) {
  const generatedId = useId()
  const inputId = urlInputId || `${generatedId}-url`
  const fileInputId = `${generatedId}-file`
  const fileInputRef = useRef<HTMLInputElement>(null)
  const lastSignatureRef = useRef<string | null>(null)

  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError(null)
    setStatusMessage(null)

    const validation = validateImageFile(file)
    if (!validation.valid) {
      setError(validation.error || 'Invalid image file.')
      return
    }

    const signature = getFileSignature(file)
    if (lastSignatureRef.current === signature && value) {
      setStatusMessage(`"${file.name}" is already uploaded as the current image.`)
      return
    }

    setUploading(true)
    setProgress(0)
    const previousStoragePath = storagePath

    try {
      const uploaded = await fileStorage.uploadPublicImage(folder, file, {
        onProgress: (pct) => setProgress(pct),
      })

      if (previousStoragePath && previousStoragePath !== uploaded.storagePath) {
        try {
          await fileStorage.delete(previousStoragePath)
        } catch (cleanupErr) {
          console.warn('Previous image cleanup warning:', cleanupErr)
        }
      }

      lastSignatureRef.current = signature
      onChange({ url: uploaded.url, storagePath: uploaded.storagePath })
      setStatusMessage(
        `Uploaded ${uploaded.fileName} (${formatBytes(uploaded.finalSize)}${uploaded.optimized ? ', optimized' : ''}).`
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = async () => {
    setError(null)
    setStatusMessage(null)

    if (storagePath) {
      setDeleting(true)
      try {
        await fileStorage.delete(storagePath)
      } catch (err) {
        setDeleting(false)
        setError(err instanceof Error ? err.message : 'Failed to delete stored image from Firebase Storage.')
        return
      }
      setDeleting(false)
    }

    lastSignatureRef.current = null
    onChange({ url: '', storagePath: undefined })
    setStatusMessage('Image removed.')
  }

  const previewSizeClass =
    previewShape === 'circle'
      ? 'w-14 h-14 rounded-full'
      : previewShape === 'wide'
        ? 'w-28 h-16 rounded-xl'
        : 'w-16 h-16 rounded-xl'

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-xs font-semibold text-white">
          {label}
        </label>
        <span className="text-[11px] text-[#A3A3A3]">
          PNG, JPG, JPEG, WebP · Max {MAX_IMAGE_SIZE_LABEL}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          id={inputId}
          type="text"
          value={value}
          disabled={disabled || uploading || deleting}
          onChange={(e) => {
            setError(null)
            setStatusMessage(null)
            onChange({ url: e.target.value, storagePath })
          }}
          placeholder={placeholder}
          className={`${INPUT_CLASS} flex-1`}
        />

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept={ALLOWED_IMAGE_EXTENSIONS}
            onChange={handleFileSelect}
            disabled={disabled || uploading || deleting}
            className="sr-only"
          />
          <button
            type="button"
            disabled={disabled || uploading || deleting}
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-[#FFD600]/15 text-white hover:text-[#FFD600] border border-[#303030] hover:border-[#FFD600]/40 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {uploading ? `Uploading ${progress}%` : 'Upload Local Image'}
          </button>

          {value && (
            <button
              type="button"
              disabled={disabled || uploading || deleting}
              onClick={handleRemoveImage}
              className="px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Remove'}
            </button>
          )}
        </div>
      </div>

      {uploading && (
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#FFD600] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-[#A3A3A3]">Uploading to Firebase Storage... {progress}%</p>
        </div>
      )}

      {helperText && !error && !statusMessage && (
        <p className="text-[11px] text-[#A3A3A3]">{helperText}</p>
      )}

      {error && (
        <div role="alert" className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
          {error}
        </div>
      )}

      {statusMessage && !error && (
        <div className="text-xs text-[#FFD600] bg-[#FFD600]/15 border border-[#FFD600]/30 rounded-xl px-3 py-2">
          {statusMessage}
        </div>
      )}

      {value && (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#090909] border border-[#303030]">
          <img
            src={value}
            alt={label}
            loading="lazy"
            className={`${previewSizeClass} object-cover border border-[#303030] bg-[#1B1B1B] shrink-0`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-white/5 text-[#A3A3A3] border border-[#303030]">
                {storagePath ? 'Firebase Storage' : 'Image URL'}
              </span>
            </div>
            <p className="text-[11px] text-[#A3A3A3] truncate mt-1">{value}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export interface MultiImageManagerProps {
  label?: string
  folder: string
  images: ProjectImageItem[]
  onChange: (nextImages: ProjectImageItem[]) => void
  urlPlaceholder?: string
  disabled?: boolean
  onStatus?: (type: 'success' | 'error', message: string) => void
}

function normalizeImageOrder(items: ProjectImageItem[]): ProjectImageItem[] {
  return items.map((item, index) => ({
    ...item,
    order: index,
  }))
}

export function MultiImageManager({
  label = 'Project Screenshots & Images',
  folder,
  images,
  onChange,
  urlPlaceholder = 'https://... or /car-selling-platform.png',
  disabled = false,
  onStatus,
}: MultiImageManagerProps) {
  const generatedId = useId()
  const fileInputId = `${generatedId}-multi-files`
  const urlInputId = `${generatedId}-add-url`
  const fileInputRef = useRef<HTMLInputElement>(null)

  const latestImagesRef = useRef<ProjectImageItem[]>(images)
  useEffect(() => {
    latestImagesRef.current = images
  }, [images])

  const stagedRef = useRef<StagedImageItem[]>([])
  const uploadedSignaturesRef = useRef<Map<string, string>>(new Map())

  const [stagedItems, setStagedItems] = useState<StagedImageItem[]>([])
  const [urlInput, setUrlInput] = useState('')
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [isUploadingBatch, setIsUploadingBatch] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    stagedRef.current = stagedItems
  }, [stagedItems])

  useEffect(() => {
    return () => {
      for (const item of stagedRef.current) {
        URL.revokeObjectURL(item.previewUrl)
      }
    }
  }, [])

  const stageSelectedFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList)
    if (incoming.length === 0) return

    const nextErrors: string[] = []
    const existingStagedSignatures = new Set(stagedRef.current.map((s) => s.signature))
    const newStaged: StagedImageItem[] = []

    for (const file of incoming) {
      const validation = validateImageFile(file)
      if (!validation.valid) {
        nextErrors.push(validation.error || `"${file.name}" failed validation.`)
        continue
      }

      const signature = getFileSignature(file)
      if (existingStagedSignatures.has(signature) || uploadedSignaturesRef.current.has(signature)) {
        nextErrors.push(`"${file.name}" is already queued or uploaded (duplicate skipped).`)
        continue
      }

      existingStagedSignatures.add(signature)
      newStaged.push({
        id: nextImageId('staged'),
        file,
        signature,
        previewUrl: URL.createObjectURL(file),
        progress: 0,
        status: 'queued',
      })
    }

    setValidationErrors(nextErrors)
    if (newStaged.length > 0) {
      setStagedItems((prev) => [...prev, ...newStaged])
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      stageSelectedFiles(e.target.files)
    }
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled || isUploadingBatch) return
    if (e.dataTransfer.files?.length) {
      stageSelectedFiles(e.dataTransfer.files)
    }
  }

  const handleRemoveStaged = (id: string) => {
    setStagedItems((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
  }

  const handleUploadBatch = async () => {
    const candidates = stagedRef.current.filter(
      (item) => item.status === 'queued' || item.status === 'failed'
    )
    if (candidates.length === 0) return

    setIsUploadingBatch(true)
    setValidationErrors([])

    let successCount = 0
    let failureCount = 0

    for (const candidate of candidates) {
      setStagedItems((prev) =>
        prev.map((item) =>
          item.id === candidate.id
            ? { ...item, status: 'uploading', progress: 0, error: undefined }
            : item
        )
      )

      try {
        const uploaded = await fileStorage.uploadPublicImage(folder, candidate.file, {
          onProgress: (pct) => {
            setStagedItems((prev) =>
              prev.map((item) =>
                item.id === candidate.id ? { ...item, progress: pct } : item
              )
            )
          },
        })

        const newImageItem: ProjectImageItem = {
          id: nextImageId('img'),
          url: uploaded.url,
          storagePath: uploaded.storagePath,
          source: 'upload',
          fileName: uploaded.fileName,
          order: latestImagesRef.current.length,
        }

        const nextImages = normalizeImageOrder([...latestImagesRef.current, newImageItem])
        latestImagesRef.current = nextImages
        uploadedSignaturesRef.current.set(candidate.signature, newImageItem.id)
        onChange(nextImages)

        setStagedItems((prev) =>
          prev.map((item) =>
            item.id === candidate.id
              ? {
                  ...item,
                  status: 'uploaded',
                  progress: 100,
                  result: {
                    url: uploaded.url,
                    storagePath: uploaded.storagePath,
                    originalSize: uploaded.originalSize,
                    finalSize: uploaded.finalSize,
                    optimized: uploaded.optimized,
                  },
                }
              : item
          )
        )
        successCount += 1
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed.'
        setStagedItems((prev) =>
          prev.map((item) =>
            item.id === candidate.id
              ? { ...item, status: 'failed', error: msg }
              : item
          )
        )
        failureCount += 1
      }
    }

    setIsUploadingBatch(false)

    if (failureCount > 0 && successCount === 0) {
      onStatus?.('error', `All ${failureCount} image upload(s) failed. See status details below.`)
    } else if (failureCount > 0) {
      onStatus?.(
        'error',
        `${successCount} image(s) uploaded, ${failureCount} failed. Failed items were not skipped and can be retried.`
      )
    } else if (successCount > 0) {
      onStatus?.('success', `${successCount} image(s) uploaded successfully.`)
    }
  }

  const handleClearCompletedStaged = () => {
    setStagedItems((prev) => {
      const remaining: StagedImageItem[] = []
      for (const item of prev) {
        if (item.status === 'uploaded') {
          URL.revokeObjectURL(item.previewUrl)
        } else {
          remaining.push(item)
        }
      }
      return remaining
    })
  }

  const handleAddUrl = () => {
    const trimmed = urlInput.trim()
    setValidationErrors([])
    if (!trimmed) {
      setValidationErrors(['Enter an image URL or public path before adding.'])
      return
    }

    const isValidPathOrUrl =
      trimmed.startsWith('/') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://')

    if (!isValidPathOrUrl) {
      setValidationErrors(['Image URL must start with https://, http://, or /.'])
      return
    }

    if (images.some((img) => img.url === trimmed)) {
      setValidationErrors(['That image URL is already attached (duplicate skipped).'])
      return
    }

    const newItem: ProjectImageItem = {
      id: nextImageId('url'),
      url: trimmed,
      source: 'url',
      order: images.length,
    }

    onChange(normalizeImageOrder([...images, newItem]))
    setUrlInput('')
    onStatus?.('success', 'Image URL added.')
  }

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= images.length) return
    const next = [...images]
    const [moved] = next.splice(index, 1)
    next.splice(targetIndex, 0, moved)
    onChange(normalizeImageOrder(next))
  }

  const handleDeleteSavedImage = async (item: ProjectImageItem) => {
    setValidationErrors([])
    if (item.storagePath) {
      setDeletingId(item.id)
      try {
        await fileStorage.delete(item.storagePath)
      } catch (err) {
        setDeletingId(null)
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not remove file from Firebase Storage.'
        setValidationErrors([msg])
        onStatus?.('error', msg)
        return
      }
      setDeletingId(null)
    }

    for (const [sig, mappedId] of uploadedSignaturesRef.current.entries()) {
      if (mappedId === item.id) {
        uploadedSignaturesRef.current.delete(sig)
      }
    }

    onChange(normalizeImageOrder(images.filter((img) => img.id !== item.id)))
    onStatus?.('success', 'Image deleted.')
  }

  const pendingOrFailedCount = stagedItems.filter(
    (s) => s.status === 'queued' || s.status === 'failed'
  ).length
  const uploadedStagedCount = stagedItems.filter((s) => s.status === 'uploaded').length

  return (
    <div className="space-y-4 rounded-2xl bg-[#090909] border border-[#303030] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-white">{label}</p>
          <p className="text-[11px] text-[#A3A3A3]">
            Add unlimited screenshots via local upload (PNG, JPG, JPEG, WebP · max {MAX_IMAGE_SIZE_LABEL} each) or image URLs. First image acts as the cover.
          </p>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#1B1B1B] border border-[#303030] text-[#FFD600]">
          {images.length} saved
        </span>
      </div>

      {/* Add via URL */}
      <div className="space-y-1.5">
        <label htmlFor={urlInputId} className="block text-[11px] font-medium text-[#A3A3A3]">
          Option 1: Add Image URL or Path
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id={urlInputId}
            type="text"
            value={urlInput}
            disabled={disabled || isUploadingBatch}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddUrl()
              }
            }}
            placeholder={urlPlaceholder}
            className={`${INPUT_CLASS} flex-1`}
          />
          <button
            type="button"
            disabled={disabled || isUploadingBatch}
            onClick={handleAddUrl}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-[#FFD600]/15 text-white hover:text-[#FFD600] border border-[#303030] hover:border-[#FFD600]/40 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer shrink-0"
          >
            + Add Image URL
          </button>
        </div>
      </div>

      {/* Local Multi-File Dropzone */}
      <div className="space-y-2">
        <span className="block text-[11px] font-medium text-[#A3A3A3]">
          Option 2: Upload Multiple Images from Device
        </span>
        <input
          ref={fileInputRef}
          id={fileInputId}
          type="file"
          multiple
          accept={ALLOWED_IMAGE_EXTENSIONS}
          onChange={handleFileInputChange}
          disabled={disabled || isUploadingBatch}
          className="sr-only"
        />
        <div
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled && !isUploadingBatch) setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border border-dashed p-4 text-center transition-colors ${
            isDragging
              ? 'border-[#FFD600] bg-[#FFD600]/15'
              : 'border-[#303030] bg-[#1B1B1B]/60 hover:border-[#FFD600]/50'
          }`}
        >
          <p className="text-xs text-white font-medium">
            Drag and drop screenshots here, or select multiple files
          </p>
          <p className="text-[11px] text-[#A3A3A3] mt-1">
            PNG recommended for sharp UI screenshots · JPG, JPEG, WebP supported · Max {MAX_IMAGE_SIZE_LABEL} per image
          </p>
          <button
            type="button"
            disabled={disabled || isUploadingBatch}
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 px-4 py-2 rounded-xl bg-[#FFD600]/15 hover:bg-[#FFD600] text-[#FFD600] hover:text-[#090909] border border-[#FFD600]/40 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            Choose Local Images
          </button>
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-red-300">Image Validation / Upload Notice</p>
            <button
              type="button"
              onClick={() => setValidationErrors([])}
              className="text-[11px] text-red-300 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <ul className="space-y-1 text-xs text-red-200 list-disc pl-4">
            {validationErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Staged Pre-Upload Queue */}
      {stagedItems.length > 0 && (
        <div className="space-y-3 rounded-xl bg-[#1B1B1B] border border-[#303030] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-white">
                Selected Files Queue ({stagedItems.length})
              </p>
              <p className="text-[11px] text-[#A3A3A3]">
                Preview, remove unwanted screenshots, then click Upload Selected.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {uploadedStagedCount > 0 && !isUploadingBatch && (
                <button
                  type="button"
                  onClick={handleClearCompletedStaged}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#A3A3A3] hover:text-white border border-[#303030] text-[11px] font-medium cursor-pointer"
                >
                  Clear Completed ({uploadedStagedCount})
                </button>
              )}
              {pendingOrFailedCount > 0 && (
                <button
                  type="button"
                  disabled={disabled || isUploadingBatch}
                  onClick={handleUploadBatch}
                  className="px-3.5 py-1.5 rounded-lg bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isUploadingBatch
                    ? 'Uploading...'
                    : `Upload Selected (${pendingOrFailedCount})`}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stagedItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#090909] border border-[#303030] overflow-hidden flex flex-col"
              >
                <div className="relative h-28 bg-[#1B1B1B]">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider ${
                      item.status === 'uploaded'
                        ? 'bg-[#FFD600] text-[#090909]'
                        : item.status === 'failed'
                          ? 'bg-red-500 text-white'
                          : item.status === 'uploading'
                            ? 'bg-blue-500 text-white'
                            : 'bg-black/75 text-white border border-[#303030]'
                    }`}
                  >
                    {item.status === 'uploading'
                      ? `${item.progress}%`
                      : item.status}
                  </span>
                </div>

                <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-white font-medium truncate" title={item.file.name}>
                      {item.file.name}
                    </p>
                    <p className="text-[11px] text-[#A3A3A3]">
                      {formatBytes(item.result ? item.result.finalSize : item.file.size)}
                      {item.result?.optimized ? ' · optimized' : ''}
                    </p>
                  </div>

                  {item.status === 'uploading' && (
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#FFD600] transition-all duration-150"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}

                  {item.error && (
                    <p className="text-[11px] text-red-300 leading-snug">{item.error}</p>
                  )}

                  {item.status !== 'uploading' && (
                    <button
                      type="button"
                      onClick={() => handleRemoveStaged(item.id)}
                      className="w-full py-1 rounded-lg bg-white/5 hover:bg-red-500/15 text-[#A3A3A3] hover:text-red-300 border border-[#303030] text-[11px] font-medium transition-colors cursor-pointer"
                    >
                      {item.status === 'uploaded' ? 'Dismiss' : 'Remove Before Upload'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved / Attached Gallery with Reordering & Deletion */}
      {images.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
            Attached Images ({images.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {images.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#1B1B1B] border border-[#303030] overflow-hidden flex flex-col"
              >
                <div className="relative h-32 bg-[#090909]">
                  <img
                    src={item.url}
                    alt={item.fileName || `Screenshot ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      idx === 0
                        ? 'bg-[#FFD600] text-[#090909]'
                        : 'bg-black/75 text-white border border-[#303030]'
                    }`}
                  >
                    {idx === 0 ? '#1 Cover' : `#${idx + 1}`}
                  </span>
                  <span className="absolute top-2 right-2 text-[10px] font-mono px-2 py-0.5 rounded bg-black/75 text-[#A3A3A3] border border-[#303030]">
                    {item.source === 'upload' ? 'Upload' : 'URL'}
                  </span>
                </div>

                <div className="p-2.5 space-y-2">
                  <p
                    className="text-[11px] text-[#A3A3A3] truncate"
                    title={item.fileName || item.url}
                  >
                    {item.fileName || item.url}
                  </p>

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={disabled || idx === 0 || deletingId === item.id}
                        onClick={() => handleMoveImage(idx, -1)}
                        aria-label={`Move image ${idx + 1} earlier`}
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-[#303030] text-xs disabled:opacity-35 cursor-pointer"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={disabled || idx === images.length - 1 || deletingId === item.id}
                        onClick={() => handleMoveImage(idx, 1)}
                        aria-label={`Move image ${idx + 1} later`}
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-[#303030] text-xs disabled:opacity-35 cursor-pointer"
                      >
                        →
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={disabled || deletingId === item.id}
                      onClick={() => handleDeleteSavedImage(item)}
                      className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-[11px] font-medium disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === item.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-[#6B7280]">
          No images attached yet. Add a URL or upload local screenshots above.
        </p>
      )}
    </div>
  )
}
