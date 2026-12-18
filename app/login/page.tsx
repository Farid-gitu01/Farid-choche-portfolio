'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { authService, FirebaseAuthClientError } from '@/lib/firebase-auth'
import { LockKeyhole } from 'lucide-react'

export default function CommonLoginPage() {
  const router = useRouter()
  const [checkingSession, setCheckingSession] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')

  useEffect(() => {
    let isMounted = true
    let latestEventId = 0
    let unsubscribe: (() => void) | undefined

    const safetyTimer = window.setTimeout(() => {
      if (isMounted) {
        setCheckingSession(false)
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
          setCheckingSession(false)
          return
        }

        const resolved = await authService.resolveUserRole(currentUser)
        if (!isMounted || eventId !== latestEventId) return

        if (resolved.authorized && resolved.role === 'admin') {
          router.replace('/admin/dashboard')
          return
        }
        if (resolved.authorized && resolved.role === 'learner') {
          router.replace('/learner/dashboard')
          return
        }

        // Clear invalid or conflicting persisted auth state safely
        await authService.signOut().catch(() => undefined)
        if (!isMounted || eventId !== latestEventId) return
        setError(resolved.message || 'This account is not authorized.')
        setErrorCode(resolved.reasonCode || 'auth/unauthorized-role')
        setCheckingSession(false)
      })
    }

    void init()

    return () => {
      isMounted = false
      window.clearTimeout(safetyTimer)
      if (unsubscribe) unsubscribe()
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setErrorCode('')

    try {
      const { role } = await authService.signInAuto(email, password)
      router.replace(role === 'admin' ? '/admin/dashboard' : '/learner/dashboard')
    } catch (err: unknown) {
      if (err instanceof FirebaseAuthClientError) {
        setError(err.message)
        setErrorCode(err.code)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to sign in')
      }
      console.error('[Portfolio] Login error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0B0F]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-4 border-white/10 border-t-[#B4FF39] animate-spin" />
          <p className="text-[#9CA3AF] text-sm">Checking session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0B0F] bg-editorial-grid px-4">
      <div className="w-full max-w-md">
        <div className="bg-[#12141C] border border-white/10 rounded-2xl p-8 neon-glow-surface space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 text-[#B4FF39] flex items-center justify-center mx-auto">
              <LockKeyhole className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Sign In</h1>
            <p className="text-sm text-[#9CA3AF]">
              Sign in with your account credentials to open your authorized workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-white mb-2"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
                placeholder="you@domain.com"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-white mb-2"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm space-y-1"
              >
                <p>{error}</p>
                {errorCode && (
                  <p className="text-xs font-mono text-red-400">
                    Firebase code: {errorCode}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-3 rounded-xl bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-[#9CA3AF]">
            <Link href="/" className="text-[#B4FF39] font-semibold hover:underline">
              ← Back to Portfolio
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
