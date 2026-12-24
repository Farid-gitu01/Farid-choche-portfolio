'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUp, Mail } from 'lucide-react'
import { BrandLogoMark } from '@/components/BrandLogoMark'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import type { ProfileData } from '@/lib/portfolio-data'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const [profile, setProfile] = useState<ProfileData>({})

  useEffect(() => {
    const unsubscribe = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfile({
          name: data.name || SITE_CONFIG.name,
          email: data.email || undefined,
          github: data.github || SITE_CONFIG.github,
          linkedin: data.linkedin || SITE_CONFIG.linkedin,
        })
      }
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const githubUrl = profile.github || SITE_CONFIG.github
  const linkedinUrl = profile.linkedin || SITE_CONFIG.linkedin

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="no-print bg-[#070707] border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left: Logo */}
          <Link href="/#home" className="inline-flex items-center gap-2.5 group">
            <BrandLogoMark className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-bold text-sm tracking-tight">
              <span className="text-white">Farid </span>
              <span className="text-[#FFD600]">Choche</span>
            </span>
          </Link>

          {/* Center: Copyright + Quick Workspace & Resume Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-[#9CA3AF]">
            <span>© {currentYear} {SITE_CONFIG.name}. All rights reserved.</span>
            <span className="text-white/20 hidden sm:inline">•</span>
            <div className="flex items-center gap-4">
              <Link href="/projects" className="hover:text-[#FFD600] transition-colors">
                Projects
              </Link>
              <Link href="/resume" className="hover:text-[#FFD600] transition-colors">
                Resume
              </Link>
              <Link href="/admin/login" className="hover:text-[#FFD600] transition-colors">
                Admin
              </Link>
              <Link href="/learner/login" className="hover:text-[#FFD600] transition-colors">
                Learner
              </Link>
            </div>
          </div>

          {/* Right: Circular Social Icons + Back to Top */}
          <div className="flex items-center gap-2.5">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="w-8 h-8 rounded-full border border-white/10 bg-[#141414] flex items-center justify-center text-[#D4D4D8] hover:text-[#FFD600] hover:border-[#FFD600]/45 transition-colors"
            >
              <GitHubIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="w-8 h-8 rounded-full border border-white/10 bg-[#141414] flex items-center justify-center text-[#D4D4D8] hover:text-[#FFD600] hover:border-[#FFD600]/45 transition-colors"
            >
              <LinkedInIcon className="w-3.5 h-3.5" />
            </a>
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Email ${profile.email}`}
                title="Email"
                className="w-8 h-8 rounded-full border border-white/10 bg-[#141414] flex items-center justify-center text-[#D4D4D8] hover:text-[#FFD600] hover:border-[#FFD600]/45 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              title="Back to top"
              className="w-8 h-8 rounded-full bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] flex items-center justify-center shadow-[0_0_16px_rgba(255,214,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ml-1"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
