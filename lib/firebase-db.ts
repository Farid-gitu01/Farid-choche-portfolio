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

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown database error'
}

/**
 * Safe Firebase database operations with error handling
 */
export const db = {
  /**
   * Read a single value from database
   */
  async read<T = unknown>(path: string): Promise<T | null> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      const snapshot = await get(ref(database, path))
      return snapshot.val() as T | null
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase read error at ${path}:`, error)
      throw new Error(`Failed to read data: ${getErrorMessage(error)}`)
    }
  },

  /**
   * Write/create data to database
   */
  async create<T>(path: string, data: T): Promise<T> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await firebaseSet(ref(database, path), data)
      return data
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase create error at ${path}:`, error)
      throw new Error(`Failed to create data: ${getErrorMessage(error)}`)
    }
  },

  /**
   * Update existing data in database
   */
  async update<T extends object>(path: string, data: T): Promise<T> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await update(ref(database, path), data)
      return data
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase update error at ${path}:`, error)
      throw new Error(`Failed to update data: ${getErrorMessage(error)}`)
    }
  },

  /**
   * Delete data from database
   */
  async delete(path: string): Promise<boolean> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await remove(ref(database, path))
      return true
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase delete error at ${path}:`, error)
      throw new Error(`Failed to delete data: ${getErrorMessage(error)}`)
    }
  },

  /**
   * Set or remove data dynamically based on content value
   */
  async set<T>(path: string, data: T | null): Promise<T | null> {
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
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase set error at ${path}:`, error)
      throw new Error(`Failed to set data: ${getErrorMessage(error)}`)
    }
  },

  /**
   * Listen to real-time changes (returns unsubscribe function)
   */
  subscribe(path: string, callback: (data: unknown) => void): Unsubscribe | null {
    if (!database) {
      console.warn('[Portfolio] Firebase database not initialized')
      callback(null)
      return null
    }
    try {
      return onValue(
        ref(database, path),
        (snapshot) => {
          callback(snapshot.val())
        },
        (error) => {
          console.error(`[Portfolio] Firebase subscribe error at ${path}:`, error)
          callback(null)
        }
      )
    } catch (error: unknown) {
      console.error(`[Portfolio] Firebase subscribe setup error at ${path}:`, error)
      return null
    }
  },
}
