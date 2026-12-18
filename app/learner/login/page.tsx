'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { authService, FirebaseAuthClientError } from '@/lib/firebase-auth'
import { useLearnerAuth } from '@/components/LearnerAuthProvider'
import { BookOpen } from 'lucide-react'

export default function LearnerLoginPage() {
  const router = useRouter()
  const { user, loading: authLoading, authError, authErrorCode } = useLearnerAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/learner/dashboard')
    }
  }, [user, authLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setErrorCode('')

    try {
      await authService.signInLearner(email, password)
      router.replace('/learner/dashboard')
    } catch (err: unknown) {
      if (err instanceof FirebaseAuthClientError) {
        setError(err.message)
        setErrorCode(err.code)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to sign in')
      }
      console.error('[Portfolio] Learner login error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0B0F]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-4 border-white/10 border-t-[#B4FF39] animate-spin" />
          <p className="text-[#9CA3AF] text-sm">Checking learner session...</p>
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
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Learner Login</h1>
            <p className="text-sm text-[#9CA3AF]">
              Sign in with your <span className="font-medium text-white">@learner.in</span>{' '}
              account to access your private syllabus and progress workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="learner-email"
                className="block text-sm font-semibold text-white mb-2"
              >
                Learner Email
              </label>
              <input
                id="learner-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
                placeholder="farid@learner.in"
              />
            </div>

            <div>
              <label
                htmlFor="learner-password"
                className="block text-sm font-semibold text-white mb-2"
              >
                Password
              </label>
              <input
                id="learner-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
                placeholder="••••••••"
              />
            </div>

            {(error || authError) && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm space-y-1"
              >
                <p>{error || authError}</p>
                {(errorCode || authErrorCode) && (
                  <p className="text-xs font-mono text-red-400">
                    Firebase code: {errorCode || authErrorCode}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In as Learner'}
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
