'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '@/lib/firebase-auth'
import type { User } from 'firebase/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  authError: string | null
  authErrorCode: string | null
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  authError: null,
  authErrorCode: null,
})

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    let latestEventId = 0
    let unsubscribe: (() => void) | undefined

    const safetyTimer = window.setTimeout(() => {
      if (isMounted) {
        setLoading(false)
      }
    }, 10000)

    const init = async () => {
      await authService.initializePersistence()
      await authService.waitForAuthReady()
      if (!isMounted) return

      unsubscribe = authService.onAuthStateChanged(async (currentUser) => {
        const eventId = ++latestEventId
        if (!isMounted) return
        window.clearTimeout(safetyTimer)

        if (!currentUser) {
          setUser(null)
          setAuthError(null)
          setAuthErrorCode(null)
          setLoading(false)
          return
        }

        const authz = await authService.verifyRoleAuthorization(currentUser, 'admin')
        if (!isMounted || eventId !== latestEventId) return

        if (authz.authorized) {
          setUser(currentUser)
          setAuthError(null)
          setAuthErrorCode(null)
        } else {
          setUser(null)
          setAuthError(
            authz.message || 'Signed-in account is not authorized as an administrator.'
          )
          setAuthErrorCode(authz.reasonCode || 'auth/unauthorized-admin')
        }
        setLoading(false)
      })
    }

    void init()

    return () => {
      isMounted = false
      window.clearTimeout(safetyTimer)
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, authError, authErrorCode }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AdminAuthProvider')
  }
  return context
}
