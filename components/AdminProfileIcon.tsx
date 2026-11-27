'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/components/AdminAuthProvider'
import { authService } from '@/lib/firebase-auth'
import { UserCircle, LogOut, LayoutDashboard } from 'lucide-react'

export default function AdminProfileIcon() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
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
      // Not authenticated - go to login
      router.push('/admin/login')
    } else {
      // Authenticated - toggle dropdown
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
      console.error('[v0] Logout error:', error)
    }
  }

  return (
    <div ref={dropdownRef} className="relative">
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleProfileClick}
        disabled={loading}
        aria-label={user ? 'Open admin menu' : 'Admin login'}
        className="relative p-2 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title={user ? 'Admin Menu' : 'Admin Login'}
      >
        <UserCircle
          size={24}
          className={`${user ? 'text-blue-400' : 'text-gray-400'} transition-colors`}
        />
        {user && (
          <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full" />
        )}
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && user && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-48 bg-card border border-white/10 rounded-lg shadow-xl z-50"
          >
            <div className="p-3 border-b border-white/5">
              <p className="text-xs text-gray-400">Logged in as</p>
              <p className="text-sm font-medium text-white truncate">{user.email}</p>
            </div>

            <button
              onClick={handleDashboard}
              className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2 border-b border-white/5"
            >
              <LayoutDashboard size={16} />
              Admin Dashboard
            </button>

            <button
              onClick={handleLogout}
              className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-red-400 hover:bg-red-500/5 transition-colors flex items-center gap-2"
            >
              <LogOut size={16} />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
