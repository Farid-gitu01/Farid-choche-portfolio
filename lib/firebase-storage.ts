import { storage } from '@/lib/firebase'
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'

/**
 * Safe Firebase Storage operations with error handling
 */

export const fileStorage = {
  /**
   * Upload a file to Firebase Storage
   */
  async upload(
    path: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    if (!storage) {
      throw new Error('Firebase Storage not initialized')
    }

    try {
      const storageRef = ref(storage, path)

      // Upload file
      const snapshot = await uploadBytes(storageRef, file)

      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref)

      return downloadURL
    } catch (error: any) {
      console.error(`[v0] Firebase Storage upload error at ${path}:`, error)
      throw new Error(`Failed to upload file: ${error.message}`)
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
    } catch (error: any) {
      console.error(`[v0] Firebase Storage URL error at ${path}:`, error)
      throw new Error(`Failed to get download URL: ${error.message}`)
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
    } catch (error: any) {
      console.error(`[v0] Firebase Storage delete error at ${path}:`, error)
      throw new Error(`Failed to delete file: ${error.message}`)
    }
  },
}
