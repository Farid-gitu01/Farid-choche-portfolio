export const MAX_IMAGE_BYTES = 2 * 1024 * 1024 // 2 MB
export const MAX_IMAGE_SIZE_LABEL = '2 MB'

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const

export const ALLOWED_IMAGE_EXTENSIONS =
  '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp'

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number]

const EXTENSION_MIME_MAP: Record<string, AllowedImageMimeType> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

export interface ImageValidationResult {
  valid: boolean
  normalizedMime?: AllowedImageMimeType
  error?: string
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function getFileSignature(file: Pick<File, 'name' | 'size' | 'lastModified'>): string {
  return `${file.name.toLowerCase()}::${file.size}::${file.lastModified}`
}

export function validateImageFile(file: File): ImageValidationResult {
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  const rawType = (file.type || '').toLowerCase()
  const mimeFromType =
    rawType === 'image/jpg'
      ? 'image/jpeg'
      : ALLOWED_IMAGE_MIME_TYPES.includes(rawType as AllowedImageMimeType)
        ? (rawType as AllowedImageMimeType)
        : undefined
  const mimeFromExt = EXTENSION_MIME_MAP[ext]

  // Reject when explicit MIME type is unsupported (e.g., image/gif, image/svg+xml, application/pdf)
  if (rawType && !mimeFromType) {
    return {
      valid: false,
      error: `"${file.name}" has unsupported format (${rawType}). Supported formats: PNG, JPG, JPEG, WebP.`,
    }
  }

  const normalizedMime = mimeFromType || mimeFromExt
  if (!normalizedMime) {
    return {
      valid: false,
      error: `"${file.name}" is not a supported image format. Supported formats: PNG, JPG, JPEG, WebP.`,
    }
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: `"${file.name}" is empty (0 bytes).`,
    }
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" (${formatBytes(file.size)}) exceeds the 2 MB maximum size limit.`,
    }
  }

  return { valid: true, normalizedMime }
}

export interface OptimizedImageResult {
  blob: Blob
  contentType: AllowedImageMimeType
  fileName: string
  originalSize: number
  finalSize: number
  optimized: boolean
}

const MAX_SCREENSHOT_DIMENSION = 2560

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error(`Unable to decode "${file.name}" as a valid image.`))
    }
    img.src = objectUrl
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: AllowedImageMimeType,
  quality?: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality)
  })
}

/**
 * Gently optimizes large local images while preserving crisp screenshot text clarity:
 * - PNG screenshots remain lossless PNG (never converted to blurry JPEG).
 * - Only downscales images exceeding 2560px on their longest edge.
 * - Uses high-quality canvas smoothing and keeps original bytes if re-encoding is larger.
 */
export async function optimizeImageForUpload(
  file: File,
  mime: AllowedImageMimeType
): Promise<OptimizedImageResult> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      blob: file,
      contentType: mime,
      fileName: file.name,
      originalSize: file.size,
      finalSize: file.size,
      optimized: false,
    }
  }

  let img: HTMLImageElement
  try {
    img = await loadImageElement(file)
  } catch (err) {
    throw err
  }

  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height
  const needsScale = width > MAX_SCREENSHOT_DIMENSION || height > MAX_SCREENSHOT_DIMENSION
  const shouldCompressLossy =
    mime !== 'image/png' && (needsScale || file.size > 900 * 1024)

  if (!needsScale && !shouldCompressLossy) {
    return {
      blob: file,
      contentType: mime,
      fileName: file.name,
      originalSize: file.size,
      finalSize: file.size,
      optimized: false,
    }
  }

  const scale = needsScale
    ? MAX_SCREENSHOT_DIMENSION / Math.max(width, height)
    : 1
  const targetW = Math.max(1, Math.round(width * scale))
  const targetH = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return {
      blob: file,
      contentType: mime,
      fileName: file.name,
      originalSize: file.size,
      finalSize: file.size,
      optimized: false,
    }
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, targetW, targetH)

  const quality = mime === 'image/png' ? undefined : 0.9
  const candidate = await canvasToBlob(canvas, mime, quality)

  if (candidate && candidate.size > 0 && candidate.size < file.size && candidate.size <= MAX_IMAGE_BYTES) {
    return {
      blob: candidate,
      contentType: mime,
      fileName: file.name,
      originalSize: file.size,
      finalSize: candidate.size,
      optimized: true,
    }
  }

  return {
    blob: file,
    contentType: mime,
    fileName: file.name,
    originalSize: file.size,
    finalSize: file.size,
    optimized: false,
  }
}
