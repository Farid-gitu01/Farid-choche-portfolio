import { database } from '@/lib/firebase'
import {
  ref,
  get,
  set as firebaseSet,
  update,
  remove,
  onValue,
  Unsubscribe,
} from 'firebase/database'

/**
 * Safe Firebase database operations with error handling
 */

export const db = {
  /**
   * Read a single value from database
   */
  async read(path: string) {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      const snapshot = await get(ref(database, path))
      return snapshot.val()
    } catch (error: any) {
      console.error(`[v0] Firebase read error at ${path}:`, error)
      throw new Error(`Failed to read data: ${error.message}`)
    }
  },

  /**
   * Write/create data to database
   */
  async create(path: string, data: any) {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await firebaseSet(ref(database, path), data)
      return data
    } catch (error: any) {
      console.error(`[v0] Firebase create error at ${path}:`, error)
      throw new Error(`Failed to create data: ${error.message}`)
    }
  },

  /**
   * Update existing data in database
   */
  async update(path: string, data: any) {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await update(ref(database, path), data)
      return data
    } catch (error: any) {
      console.error(`[v0] Firebase update error at ${path}:`, error)
      throw new Error(`Failed to update data: ${error.message}`)
    }
  },

  /**
   * Delete data from database
   */
  async delete(path: string) {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await remove(ref(database, path))
      return true
    } catch (error: any) {
      console.error(`[v0] Firebase delete error at ${path}:`, error)
      throw new Error(`Failed to delete data: ${error.message}`)
    }
  },

  /**
   * Set or remove data dynamically based on content value
   */
  async set(path: string, data: any) {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      if (data === null) {
        await remove(ref(database, path))
      } else {
        await firebaseSet(ref(database, path), data)
      }
      return data
    } catch (error: any) {
      console.error(`[v0] Firebase set error at ${path}:`, error)
      throw new Error(`Failed to set data: ${error.message}`)
    }
  },

  /**
   * Listen to real-time changes (returns unsubscribe function)
   */
  subscribe(path: string, callback: (data: any) => void): Unsubscribe | null {
    if (!database) {
      console.warn('[v0] Firebase database not initialized')
      return null
    }
    try {
      return onValue(
        ref(database, path),
        (snapshot) => {
          callback(snapshot.val())
        },
        (error) => {
          console.error(`[v0] Firebase subscribe error at ${path}:`, error)
          callback(null)
        }
      )
    } catch (error: any) {
      console.error(`[v0] Firebase subscribe setup error at ${path}:`, error)
      return null
    }
  },
}