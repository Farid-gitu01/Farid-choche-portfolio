'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '@/lib/firebase-auth'
import type { User } from 'firebase/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  authError: string | null
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  authError: null,
})

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    let unsubscribe: (() => void) | undefined

    const safetyTimer = window.setTimeout(() => {
      if (isMounted) {
        setLoading(false)
      }
    }, 3500)

    const initAuth = async () => {
      await authService.initializePersistence()
      if (!isMounted) return

      unsubscribe = authService.onAuthStateChanged(async (currentUser) => {
        if (!isMounted) return
        window.clearTimeout(safetyTimer)

        if (!currentUser) {
          setUser(null)
          setAuthError(null)
          setLoading(false)
          return
        }

        const authz = await authService.verifyAdminAuthorization(currentUser)
        if (!isMounted) return

        if (authz.authorized) {
          setUser(currentUser)
          setAuthError(null)
        } else {
          setUser(null)
          setAuthError(
            authz.message || 'Signed-in account is not authorized as an administrator.'
          )
          await authService.signOut().catch(() => undefined)
        }
        setLoading(false)
      })
    }

    void initAuth()

    return () => {
      isMounted = false
      window.clearTimeout(safetyTimer)
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, authError }}>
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
