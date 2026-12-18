'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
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
          title: data.title || SITE_CONFIG.defaultTitle,
          email: data.email || undefined,
          phone: data.phone || undefined,
          location: data.location || undefined,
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

  return (
    <footer className="no-print bg-[#08090C] border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="space-y-4">
            <Link href="/#home" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#B4FF39] text-[#0A0B0F] font-extrabold text-xs inline-flex items-center justify-center">
                {SITE_CONFIG.shortName}
              </span>
              <span className="font-semibold text-white">
                {profile.name || SITE_CONFIG.name}
              </span>
            </Link>
            <p className="text-[#9CA3AF] text-sm leading-relaxed">
              Frontend Developer building clean, responsive, and futuristic web experiences.
            </p>
            <div className="flex gap-2.5">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="w-9 h-9 rounded-lg border border-white/10 bg-[#12141C] flex items-center justify-center text-[#9CA3AF] hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="w-9 h-9 rounded-lg border border-white/10 bg-[#12141C] flex items-center justify-center text-[#9CA3AF] hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-mono font-semibold text-white mb-4 text-xs uppercase tracking-widest">
              Navigation
            </h3>
            <ul className="space-y-2.5">
              {[
                { name: 'Home', href: '/#home' },
                { name: 'About', href: '/#about' },
                { name: 'Skills', href: '/#skills' },
                { name: 'Projects', href: '/#projects' },
                { name: 'Experience', href: '/#experience' },
                { name: 'Resume', href: '/resume' },
                { name: 'Contact', href: '/#contact' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-[#9CA3AF] hover:text-[#B4FF39] transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono font-semibold text-white mb-4 text-xs uppercase tracking-widest">
              Workspaces
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/admin/login"
                  className="text-[#9CA3AF] hover:text-[#B4FF39] transition-colors"
                >
                  Admin Console
                </Link>
              </li>
              <li>
                <Link
                  href="/learner/login"
                  className="text-[#9CA3AF] hover:text-[#B4FF39] transition-colors"
                >
                  Learner Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono font-semibold text-white mb-4 text-xs uppercase tracking-widest">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#9CA3AF]">
              {profile.phone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 mt-0.5 text-[#B4FF39] shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                    className="hover:text-[#B4FF39] transition-colors"
                  >
                    {profile.phone}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[#B4FF39] shrink-0" aria-hidden="true" />
                {profile.email ? (
                  <a
                    href={`mailto:${profile.email}`}
                    className="hover:text-[#B4FF39] transition-colors break-all"
                  >
                    {profile.email}
                  </a>
                ) : (
                  <Link href="/#contact" className="hover:text-[#B4FF39] transition-colors">
                    Send a message via Contact Form
                  </Link>
                )}
              </li>
              {profile.location && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 mt-0.5 text-[#B4FF39] shrink-0" aria-hidden="true" />
                  <span>{profile.location}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#6B7280]">
          <p>
            © {currentYear} {profile.name || SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>Frontend Developer Portfolio</p>
        </div>
      </div>
    </footer>
  )
}
