'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '@/lib/firebase-auth'
import type { User } from 'firebase/auth'

interface LearnerAuthContextType {
  user: User | null
  loading: boolean
  authError: string | null
  authErrorCode: string | null
}

const LearnerAuthContext = createContext<LearnerAuthContextType>({
  user: null,
  loading: true,
  authError: null,
  authErrorCode: null,
})

export function LearnerAuthProvider({ children }: { children: React.ReactNode }) {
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

        const authz = await authService.verifyRoleAuthorization(currentUser, 'learner')
        if (!isMounted || eventId !== latestEventId) return

        if (authz.authorized) {
          setUser(currentUser)
          setAuthError(null)
          setAuthErrorCode(null)
        } else {
          setUser(null)
          setAuthError(
            authz.message || 'Signed-in account does not have Learner access.'
          )
          setAuthErrorCode(authz.reasonCode || 'auth/unauthorized-learner')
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
    <LearnerAuthContext.Provider value={{ user, loading, authError, authErrorCode }}>
      {children}
    </LearnerAuthContext.Provider>
  )
}

export function useLearnerAuth() {
  const context = useContext(LearnerAuthContext)
  if (!context) {
    throw new Error('useLearnerAuth must be used within LearnerAuthProvider')
  }
  return context
}
