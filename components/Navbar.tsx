'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Menu, Send, X } from 'lucide-react'
import AdminProfileIcon from '@/components/AdminProfileIcon'
import { BrandLogoMark } from '@/components/BrandLogoMark'

const NAV_LINKS = [
  { name: 'Home', href: '/#home', id: 'home' },
  { name: 'About', href: '/#about', id: 'about' },
  { name: 'Projects', href: '/#projects', id: 'projects' },
  { name: 'Skills', href: '/#skills', id: 'skills' },
  { name: 'Experience', href: '/#experience', id: 'experience' },
  { name: 'Contact', href: '/#contact', id: 'contact' },
]

export default function Navbar() {
  const prefersReducedMotion = useReducedMotion()
  const [isOpen, setIsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const pathname = usePathname()

  useEffect(() => {
    if (pathname !== '/') return

    const sectionIds = NAV_LINKS.map((l) => l.id)
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4] }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  const isLinkActive = (linkId: string) => {
    if (pathname === '/projects') return linkId === 'projects'
    if (pathname === '/') return activeSection === linkId
    return false
  }

  const handleContactNavigation = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setIsOpen(false)
    if (pathname === '/') {
      e.preventDefault()
      if (window.location.hash !== '#contact') {
        window.history.replaceState(null, '', '/#contact')
      }
      window.dispatchEvent(new CustomEvent('portfolio:open-contact'))
      return
    }
    try {
      window.sessionStorage.setItem('openContactForm', '1')
    } catch {
      // Ignore storage access errors
    }
  }

  return (
    <header className="no-print fixed top-0 inset-x-0 z-50 bg-[#070707]/85 backdrop-blur-md border-b border-white/[0.07]">
      <nav aria-label="Primary navigation" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Left: Custom Angular F Mark + Name */}
          <Link href="/#home" className="inline-flex items-center gap-2.5 shrink-0 group">
            <BrandLogoMark className="w-8 h-8 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-bold text-base tracking-tight">
              <span className="text-white">Farid </span>
              <span className="text-[#FFD600]">Choche</span>
            </span>
          </Link>

          {/* Center: Editorial Navigation Links */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.id)
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={link.id === 'contact' ? handleContactNavigation : undefined}
                  className={`text-sm font-medium transition-colors whitespace-nowrap relative py-1.5 ${
                    active ? 'text-[#FFD600]' : 'text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  {link.name}
                  {active &&
                    (prefersReducedMotion ? (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#FFD600] rounded-full shadow-[0_0_10px_rgba(255,214,0,0.85)]" />
                    ) : (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#FFD600] rounded-full shadow-[0_0_10px_rgba(255,214,0,0.85)]"
                      />
                    ))}
                </Link>
              )
            })}
          </div>

          {/* Right: Let's Talk Pill + Admin/Learner Auth Icon */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              href="/#contact"
              onClick={handleContactNavigation}
              className="px-5 py-2 rounded-full bg-[#121212] hover:bg-[#FFD600] text-white hover:text-[#090909] border border-[#FFD600]/45 hover:border-[#FFD600] font-semibold text-sm transition-all duration-300 inline-flex items-center gap-2 whitespace-nowrap shadow-[0_0_20px_rgba(255,214,0,0.12)] hover:shadow-[0_0_26px_rgba(255,214,0,0.34)] hover:-translate-y-0.5"
            >
              Let&apos;s Talk
              <Send className="w-3.5 h-3.5 text-[#FFD600] group-hover:text-current" aria-hidden="true" />
            </Link>
            <AdminProfileIcon />
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-2">
            <AdminProfileIcon />
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className="p-2 rounded-xl border border-white/10 bg-[#141414] text-white hover:border-[#FFD600]/45 hover:text-[#FFD600] transition-colors cursor-pointer"
            >
              {isOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="lg:hidden overflow-hidden border-t border-white/10 bg-[#070707]"
            >
              <div className="pb-5 pt-3 space-y-1">
                {NAV_LINKS.map((link) => {
                  const active = isLinkActive(link.id)
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={
                        link.id === 'contact' ? handleContactNavigation : () => setIsOpen(false)
                      }
                      className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#FFD600]/10 text-[#FFD600] border border-[#FFD600]/30'
                          : 'text-[#A3A3A3] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {link.name}
                    </Link>
                  )
                })}
                <div className="pt-3">
                  <Link
                    href="/#contact"
                    onClick={handleContactNavigation}
                    className="w-full px-4 py-2.5 rounded-full bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-bold text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    Let&apos;s Talk
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
