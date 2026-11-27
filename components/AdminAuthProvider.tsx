'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '@/lib/firebase-auth'
import { User } from 'firebase/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    let unsubscribe: (() => void) | undefined

    const initAuth = async () => {
      await authService.initializePersistence()
      if (!isMounted) return

      unsubscribe = authService.onAuthStateChanged((currentUser) => {
        if (!isMounted) return
        setUser(currentUser)
        setLoading(false)
      })
    }

    void initAuth()

    return () => {
      isMounted = false
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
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
