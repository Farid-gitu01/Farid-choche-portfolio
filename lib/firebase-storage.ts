import { storage } from '@/lib/firebase'
import {
  ref,
  uploadBytes,
  getDownloadURL,
  getBlob,
  deleteObject,
} from 'firebase/storage'

function getStorageErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown storage error'
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const MAX_AUDIO_BYTES = 25 * 1024 * 1024 // 25 MB

/**
 * Safe Firebase Storage operations with explicit public/private separation.
 */
export const fileStorage = {
  async upload(path: string, file: File): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    try {
      const storageRef = ref(storage, path)
      const snapshot = await uploadBytes(storageRef, file)
      const downloadURL = await getDownloadURL(snapshot.ref)
      return downloadURL
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase Storage upload error at ${path}:`, error)
      throw new Error(`Failed to upload file: ${getStorageErrorMessage(error)}`)
    }
  },

  async uploadPublicImage(
    folder: string,
    file: File
  ): Promise<{ url: string; storagePath: string }> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }
    if (!file.type.startsWith('image/')) {
      throw new Error('Only image files are allowed.')
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Image size must be 5 MB or smaller.')
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `public/${folder}/${Date.now()}-${safeName}`

    try {
      const storageRef = ref(storage, storagePath)
      const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type,
      })
      const url = await getDownloadURL(snapshot.ref)
      return { url, storagePath }
    } catch (error: unknown) {
      console.error(`[Portfolio] Public image upload error at ${storagePath}:`, error)
      throw new Error(`Failed to upload image: ${getStorageErrorMessage(error)}`)
    }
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

    try {
      await deleteObject(ref(storage, path))
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase Storage delete error at ${path}:`, error)
      throw new Error(`Failed to delete file: ${getStorageErrorMessage(error)}`)
    }
  },
}
