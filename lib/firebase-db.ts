import { auth, database } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import {
  ref,
  get,
  set as firebaseSet,
  update,
  remove,
  onValue,
  Unsubscribe,
} from 'firebase/database'

export interface SubscribeOptions {
  onError?: (error: Error) => void
}

interface ChannelState {
  subscribers: Set<{
    callback: (data: unknown) => void
    onError?: (error: Error) => void
  }>
  firebaseUnsub: Unsubscribe | null
  hasLatest: boolean
  latestValue: unknown
}

const activeChannels = new Map<string, ChannelState>()
const permissionDeniedPaths = new Set<string>()
const warnedDeniedPaths = new Set<string>()
let authResetListenerAttached = false
let lastAuthUid: string | null | undefined = undefined

export function isPermissionDeniedError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const maybe = error as { code?: unknown; message?: unknown }
  const code = typeof maybe.code === 'string' ? maybe.code.toLowerCase() : ''
  const msg = typeof maybe.message === 'string' ? maybe.message.toLowerCase() : ''
  return (
    code === 'permission_denied' ||
    code === 'database/permission-denied' ||
    msg.includes('permission_denied') ||
    msg.includes('permission denied')
  )
}

function getErrorMessage(error: unknown): string {
  if (isPermissionDeniedError(error)) {
    return 'Permission denied by Firebase Realtime Database security rules.'
  }
  return error instanceof Error ? error.message : 'Unknown database error'
}

/**
 * Recursively omit own properties whose value is `undefined` before writing to Firebase RTDB.
 * Preserves explicit `null` values (used by `db.update` / `db.set` to delete keys) and valid primitives.
 */
export function sanitizeFirebasePayload<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeFirebasePayload(item)) as unknown as T
  }
  const clean: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (val !== undefined) {
      clean[key] = sanitizeFirebasePayload(val)
    }
  }
  return clean as T
}

function ensureAuthStateResetListener() {
  if (authResetListenerAttached || !auth || typeof window === 'undefined') return
  authResetListenerAttached = true
  onAuthStateChanged(auth, (user) => {
    const nextUid = user?.uid ?? null
    if (lastAuthUid !== undefined && lastAuthUid !== nextUid) {
      permissionDeniedPaths.clear()
      warnedDeniedPaths.clear()
      for (const channel of activeChannels.values()) {
        if (channel.firebaseUnsub) {
          channel.firebaseUnsub()
          channel.firebaseUnsub = null
        }
        channel.hasLatest = false
      }
    }
    lastAuthUid = nextUid
  })
}

function teardownChannelIfEmpty(path: string, channel: ChannelState) {
  if (channel.subscribers.size > 0) return
  if (channel.firebaseUnsub) {
    channel.firebaseUnsub()
    channel.firebaseUnsub = null
  }
  activeChannels.delete(path)
}

/**
 * Safe Firebase database operations with explicit PERMISSION_DENIED handling
 * and shared listener multiplexing per path.
 */
export const db = {
  async read<T = unknown>(path: string): Promise<T | null> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      const snapshot = await get(ref(database, path))
      permissionDeniedPaths.delete(path)
      return snapshot.val() as T | null
    } catch (error: unknown) {
      if (isPermissionDeniedError(error)) {
        permissionDeniedPaths.add(path)
      }
      throw new Error(`Failed to read data at ${path}: ${getErrorMessage(error)}`)
    }
  },

  async create<T>(path: string, data: T): Promise<T> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      const sanitized = sanitizeFirebasePayload(data)
      await firebaseSet(ref(database, path), sanitized)
      return sanitized
    } catch (error: unknown) {
      throw new Error(`Failed to create data at ${path}: ${getErrorMessage(error)}`)
    }
  },

  async update<T extends object>(path: string, data: T): Promise<T> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      const sanitized = sanitizeFirebasePayload(data)
      await update(ref(database, path), sanitized)
      return sanitized
    } catch (error: unknown) {
      throw new Error(`Failed to update data at ${path}: ${getErrorMessage(error)}`)
    }
  },

  async delete(path: string): Promise<boolean> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      await remove(ref(database, path))
      return true
    } catch (error: unknown) {
      throw new Error(`Failed to delete data at ${path}: ${getErrorMessage(error)}`)
    }
  },

  async set<T>(path: string, data: T | null): Promise<T | null> {
    if (!database) {
      throw new Error('Firebase database not initialized')
    }
    try {
      if (data === null) {
        await remove(ref(database, path))
        return null
      }
      const sanitized = sanitizeFirebasePayload(data)
      await firebaseSet(ref(database, path), sanitized)
      return sanitized
    } catch (error: unknown) {
      throw new Error(`Failed to set data at ${path}: ${getErrorMessage(error)}`)
    }
  },

  /**
   * Subscribe to real-time updates with shared per-path listeners and
   * circuit-breaking on PERMISSION_DENIED so public fallback data does not loop or spam console errors.
   */
  subscribe(
    path: string,
    callback: (data: unknown) => void,
    options?: SubscribeOptions
  ): Unsubscribe | null {
    if (!database) {
      callback(null)
      return null
    }

    ensureAuthStateResetListener()

    if (permissionDeniedPaths.has(path)) {
      callback(null)
      if (options?.onError) {
        options.onError(new Error(`Permission denied reading /${path}`))
      }
      return () => {}
    }

    let channel = activeChannels.get(path)
    if (!channel) {
      channel = {
        subscribers: new Set(),
        firebaseUnsub: null,
        hasLatest: false,
        latestValue: null,
      }
      activeChannels.set(path, channel)
    }

    const entry = { callback, onError: options?.onError }
    channel.subscribers.add(entry)

    if (channel.hasLatest) {
      callback(channel.latestValue)
    }

    if (!channel.firebaseUnsub) {
      try {
        const currentChannel = channel
        currentChannel.firebaseUnsub = onValue(
          ref(database, path),
          (snapshot) => {
            const val = snapshot.val()
            currentChannel.hasLatest = true
            currentChannel.latestValue = val
            permissionDeniedPaths.delete(path)
            for (const sub of currentChannel.subscribers) {
              sub.callback(val)
            }
          },
          (error) => {
            const denied = isPermissionDeniedError(error)
            if (denied) {
              permissionDeniedPaths.add(path)
              if (!warnedDeniedPaths.has(path)) {
                warnedDeniedPaths.add(path)
                console.warn(
                  `[Portfolio] Firebase read at "/${path}" denied by security rules; using fallback content.`
                )
              }
            } else {
              console.error(`[Portfolio] Firebase subscribe error at ${path}:`, error)
            }

            if (currentChannel.firebaseUnsub) {
              currentChannel.firebaseUnsub()
              currentChannel.firebaseUnsub = null
            }
            currentChannel.hasLatest = false

            const errObj =
              error instanceof Error ? error : new Error(getErrorMessage(error))
            for (const sub of currentChannel.subscribers) {
              sub.callback(null)
              if (sub.onError) {
                sub.onError(errObj)
              }
            }
          }
        )
      } catch (error: unknown) {
        console.error(`[Portfolio] Firebase subscribe setup error at ${path}:`, error)
        callback(null)
        if (options?.onError) {
          options.onError(
            error instanceof Error ? error : new Error(getErrorMessage(error))
          )
        }
        channel.subscribers.delete(entry)
        teardownChannelIfEmpty(path, channel)
        return null
      }
    }

    return () => {
      const existing = activeChannels.get(path)
      if (!existing) return
      existing.subscribers.delete(entry)
      teardownChannelIfEmpty(path, existing)
    }
  },
}
