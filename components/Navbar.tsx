'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Download, Menu, X } from 'lucide-react'
import AdminProfileIcon from '@/components/AdminProfileIcon'
import { SITE_CONFIG } from '@/lib/site-config'

const NAV_LINKS = [
  { name: 'Home', href: '/#home', id: 'home' },
  { name: 'About', href: '/#about', id: 'about' },
  { name: 'Skills', href: '/#skills', id: 'skills' },
  { name: 'Projects', href: '/#projects', id: 'projects' },
  { name: 'Experience', href: '/#experience', id: 'experience' },
  { name: 'Contact', href: '/#contact', id: 'contact' },
]

export default function Navbar() {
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

  return (
    <header className="no-print fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[#EAEAEA]">
      <nav aria-label="Primary navigation" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Left: FC Monogram / Name */}
          <Link href="/#home" className="inline-flex items-center gap-2.5 shrink-0 group">
            <span className="w-9 h-9 rounded-lg bg-[#6C3BFF] text-white font-bold text-sm inline-flex items-center justify-center tracking-tight">
              {SITE_CONFIG.shortName}
            </span>
            <span className="font-semibold text-base text-[#111111] group-hover:text-[#6C3BFF] transition-colors">
              {SITE_CONFIG.name}
            </span>
          </Link>

          {/* Center / Right: Navigation Links */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.id)
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors whitespace-nowrap relative py-1 ${
                    active
                      ? 'text-[#6C3BFF]'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#6C3BFF] rounded-full" />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Far Right: Download CV + Admin */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              href="/resume"
              className="px-5 py-2.5 rounded-lg bg-[#6C3BFF] hover:bg-[#592EE0] text-white font-medium text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download CV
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
              className="p-2 rounded-lg border border-[#EAEAEA] text-[#111111] hover:bg-[#F1EDFF] hover:text-[#6C3BFF] transition-colors"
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
        {isOpen && (
          <div className="lg:hidden pb-5 pt-3 border-t border-[#EAEAEA] space-y-1 bg-white">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.id)
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#F1EDFF] text-[#6C3BFF]'
                      : 'text-[#666666] hover:text-[#111111] hover:bg-[#F7F7F9]'
                  }`}
                >
                  {link.name}
                </Link>
              )
            })}
            <div className="pt-3">
              <Link
                href="/resume"
                onClick={() => setIsOpen(false)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#6C3BFF] hover:bg-[#592EE0] text-white font-medium text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download CV
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
