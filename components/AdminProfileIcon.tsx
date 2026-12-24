'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authService, type AppRole } from '@/lib/firebase-auth'
import { UserCircle } from 'lucide-react'

export default function AdminProfileIcon() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [resolvedRole, setResolvedRole] = useState<AppRole | null>(null)

  useEffect(() => {
    let isMounted = true
    let latestEventId = 0
    let unsubscribe: (() => void) | undefined

    const init = async () => {
      await authService.waitForAuthReady()
      if (!isMounted) return

      unsubscribe = authService.onAuthStateChanged(async (currentUser) => {
        const eventId = ++latestEventId
        if (!isMounted) return

        if (!currentUser) {
          setResolvedRole(null)
          setLoading(false)
          return
        }

        const resolved = await authService.resolveUserRole(currentUser)
        if (!isMounted || eventId !== latestEventId) return

        setResolvedRole(resolved.authorized && resolved.role ? resolved.role : null)
        setLoading(false)
      })
    }

    void init()

    return () => {
      isMounted = false
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const handleProfileClick = () => {
    if (loading) return

    if (resolvedRole === 'admin') {
      router.push('/admin/dashboard')
      return
    }
    if (resolvedRole === 'learner') {
      router.push('/learner/dashboard')
      return
    }
    router.push('/login')
  }

  const label =
    resolvedRole === 'admin'
      ? 'Open Admin Dashboard'
      : resolvedRole === 'learner'
        ? 'Open Learner Dashboard'
        : 'Sign in'

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleProfileClick}
        disabled={loading}
        aria-label={label}
        title={label}
        className="relative p-2 rounded-xl border border-white/10 bg-[#141414] hover:border-[#FFD600]/45 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        <UserCircle
          size={20}
          className={`${resolvedRole ? 'text-[#FFD600]' : 'text-[#A3A3A3] hover:text-white'} transition-colors`}
        />
        {resolvedRole && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#FFD600] rounded-full shadow-[0_0_8px_#FFD600]" />
        )}
      </button>
    </div>
  )
}
