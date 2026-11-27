'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AdminAuthProvider'
import { authService } from '@/lib/firebase-auth'
import { UserCircle, LogOut, LayoutDashboard } from 'lucide-react'

export default function AdminProfileIcon() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleProfileClick = () => {
    if (loading) return

    if (!user) {
      router.push('/admin/login')
    } else {
      setIsOpen(!isOpen)
    }
  }

  const handleDashboard = () => {
    setIsOpen(false)
    router.push('/admin/dashboard')
  }

  const handleLogout = async () => {
    try {
      await authService.signOut()
      setIsOpen(false)
      router.push('/admin/login')
    } catch (error) {
      console.error('[Portfolio] Logout error:', error)
    }
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={handleProfileClick}
        disabled={loading}
        aria-label={user ? 'Open admin menu' : 'Admin login'}
        className="relative p-2 rounded-lg border border-[#EAEAEA] hover:bg-[#F1EDFF] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title={user ? 'Admin Menu' : 'Admin Login'}
      >
        <UserCircle
          size={20}
          className={`${user ? 'text-[#6C3BFF]' : 'text-[#666666]'} transition-colors`}
        />
        {user && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />
        )}
      </button>

      {isOpen && user && (
        <div className="absolute right-0 mt-2 w-52 bg-white border border-[#EAEAEA] rounded-xl shadow-[0_10px_30px_rgba(17,17,17,0.08)] z-50 overflow-hidden">
          <div className="p-3 border-b border-[#EAEAEA] bg-[#F7F7F9]">
            <p className="text-xs text-[#666666]">Signed in as</p>
            <p className="text-sm font-medium text-[#111111] truncate">{user.email}</p>
          </div>

          <button
            type="button"
            onClick={handleDashboard}
            className="w-full px-4 py-2.5 text-left text-sm text-[#111111] hover:text-[#6C3BFF] hover:bg-[#F1EDFF]/50 transition-colors flex items-center gap-2 border-b border-[#EAEAEA]"
          >
            <LayoutDashboard size={16} />
            Admin Dashboard
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-4 py-2.5 text-left text-sm text-[#666666] hover:text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}
