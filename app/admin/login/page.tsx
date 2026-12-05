'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { authService, FirebaseAuthClientError } from '@/lib/firebase-auth'
import { useAuth } from '@/components/AdminAuthProvider'

export default function LoginPage() {
  const router = useRouter()
  const { user, loading: authLoading, authError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/admin/dashboard')
    }
  }, [user, authLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setErrorCode('')

    try {
      await authService.signIn(email, password)
      router.push('/admin/dashboard')
    } catch (err: unknown) {
      if (err instanceof FirebaseAuthClientError) {
        setError(err.message)
        setErrorCode(err.code)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to sign in')
      }
      console.error('[Portfolio] Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-4 border-[#F1EDFF] border-t-[#6C3BFF] animate-spin" />
          <p className="text-[#666666] text-sm">Checking authentication...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-8 shadow-[0_4px_24px_rgba(17,17,17,0.04)] space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#111111]">Admin Login</h1>
            <p className="text-sm text-[#666666]">Sign in to manage your portfolio</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-semibold text-[#111111] mb-2">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#EAEAEA] text-[#111111] placeholder-[#999999] focus:outline-none focus:ring-2 focus:ring-[#6C3BFF] transition-all text-sm"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold text-[#111111] mb-2">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#EAEAEA] text-[#111111] placeholder-[#999999] focus:outline-none focus:ring-2 focus:ring-[#6C3BFF] transition-all text-sm"
                placeholder="••••••••"
              />
            </div>

            {(error || authError) && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm space-y-1"
              >
                <p>{error || authError}</p>
                {errorCode && (
                  <p className="text-xs font-mono text-red-600">
                    Firebase code: {errorCode}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-[#6C3BFF] hover:bg-[#592EE0] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-[#666666]">
            <Link href="/" className="text-[#6C3BFF] font-semibold hover:underline">
              ← Back to Portfolio
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
