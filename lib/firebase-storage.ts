import { storage } from '@/lib/firebase'
import {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  getBlob,
  deleteObject,
} from 'firebase/storage'
import {
  optimizeImageForUpload,
  validateImageFile,
} from '@/lib/image-upload'

function getStorageErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return 'Unknown storage error'
  const fbErr = error as { code?: string; message?: string }
  if (fbErr.code === 'storage/unauthorized') {
    return 'Permission denied by Firebase Storage rules. Verify storage.rules allows authenticated writes under /public.'
  }
  if (fbErr.code === 'storage/object-not-found') {
    return 'File or Storage bucket not found (ensure Firebase Storage is enabled for this project).'
  }
  if (fbErr.code === 'storage/canceled') {
    return 'Upload was canceled.'
  }
  return error instanceof Error ? error.message : 'Unknown storage error'
}

const MAX_AUDIO_BYTES = 25 * 1024 * 1024 // 25 MB

export interface UploadImageOptions {
  onProgress?: (percent: number) => void
}

export interface UploadedImageMetadata {
  url: string
  storagePath: string
  fileName: string
  originalSize: number
  finalSize: number
  optimized: boolean
}

/**
 * Safe Firebase Storage operations with explicit public/private separation,
 * 2 MB image validation (PNG/JPG/JPEG/WebP), crisp optimization, and progress callbacks.
 */
export const fileStorage = {
  async upload(path: string, file: File): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    try {
      const storageRef = ref(storage, path)
      const snapshot = await uploadBytes(storageRef, file)
      return await getDownloadURL(snapshot.ref)
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase Storage upload error at ${path}:`, error)
      throw new Error(`Failed to upload file: ${getStorageErrorMessage(error)}`)
    }
  },

  async uploadPublicImage(
    folder: string,
    file: File,
    options?: UploadImageOptions
  ): Promise<UploadedImageMetadata> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    const validation = validateImageFile(file)
    if (!validation.valid || !validation.normalizedMime) {
      throw new Error(validation.error || 'Invalid image file.')
    }

    const prepared = await optimizeImageForUpload(file, validation.normalizedMime)
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const uniqueSuffix = Math.random().toString(36).slice(2, 7)
    const storagePath = `public/${folder}/${Date.now()}-${uniqueSuffix}-${safeName}`
    const storageRef = ref(storage, storagePath)

    return await new Promise<UploadedImageMetadata>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, prepared.blob, {
        contentType: prepared.contentType,
        cacheControl: 'public, max-age=31536000',
      })

      task.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0 && options?.onProgress) {
            const pct = Math.min(
              99,
              Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
            )
            options.onProgress(pct)
          }
        },
        (error) => {
          console.error(`[Portfolio] Public image upload error at ${storagePath}:`, error)
          reject(new Error(`Failed to upload image "${file.name}": ${getStorageErrorMessage(error)}`))
        },
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref)
            options?.onProgress?.(100)
            resolve({
              url,
              storagePath,
              fileName: file.name,
              originalSize: prepared.originalSize,
              finalSize: prepared.finalSize,
              optimized: prepared.optimized,
            })
          } catch (urlErr) {
            reject(
              new Error(
                `Image "${file.name}" uploaded but failed to resolve download URL: ${getStorageErrorMessage(urlErr)}`
              )
            )
          }
        }
      )
    })
  },

  /**
   * Uploads private audio/media without generating a tokenized public download URL.
   */
  async uploadPrivateBlob(
    storagePath: string,
    blob: Blob,
    contentType?: string
  ): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }
    if (blob.size > MAX_AUDIO_BYTES) {
      throw new Error('Audio recording exceeds the 25 MB limit.')
    }
    if (!storagePath.startsWith('private/')) {
      throw new Error('Private uploads must be stored under the private/ prefix.')
    }

    try {
      const storageRef = ref(storage, storagePath)
      await uploadBytes(storageRef, blob, {
        contentType: contentType || blob.type || 'audio/webm',
      })
      return storagePath
    } catch (error: unknown) {
      console.error(`[Portfolio] Private upload error at ${storagePath}:`, error)
      throw new Error(`Failed to save private recording: ${getStorageErrorMessage(error)}`)
    }
  },

  /**
   * Downloads a private file using authenticated Firebase credentials and creates a local Object URL.
   * Callers must revoke the returned Object URL via URL.revokeObjectURL().
   */
  async getPrivateBlobUrl(storagePath: string): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    try {
      const blob = await getBlob(ref(storage, storagePath))
      return URL.createObjectURL(blob)
    } catch (error: unknown) {
      console.error(`[Portfolio] Private download error at ${storagePath}:`, error)
      throw new Error(`Failed to load recording: ${getStorageErrorMessage(error)}`)
    }
  },

  async getDownloadURL(path: string): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    try {
      return await getDownloadURL(ref(storage, path))
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase Storage URL error at ${path}:`, error)
      throw new Error(`Failed to get download URL: ${getStorageErrorMessage(error)}`)
    }
  },

  async delete(path: string): Promise<void> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }
    if (!path.trim()) return

    try {
      await deleteObject(ref(storage, path))
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code
      if (code === 'storage/object-not-found') {
        return
      }
      console.error(`[Portfolio] Firebase Storage delete error at ${path}:`, error)
      throw new Error(`Failed to delete file: ${getStorageErrorMessage(error)}`)
    }
  },
}
