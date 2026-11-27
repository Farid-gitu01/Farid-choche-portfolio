import { storage } from '@/lib/firebase'
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'

function getStorageErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown storage error'
}

/**
 * Safe Firebase Storage operations with error handling
 */
export const fileStorage = {
  /**
   * Upload a file to Firebase Storage
   */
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

  /**
   * Get download URL for a file
   */
  async getDownloadURL(path: string): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    try {
      const downloadURL = await getDownloadURL(ref(storage, path))
      return downloadURL
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase Storage URL error at ${path}:`, error)
      throw new Error(`Failed to get download URL: ${getStorageErrorMessage(error)}`)
    }
  },

  /**
   * Delete a file from Firebase Storage
   */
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
