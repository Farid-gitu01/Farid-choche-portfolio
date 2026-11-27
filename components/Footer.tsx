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
          title: data.title || 'Frontend Developer',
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
    <footer className="no-print bg-white border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Column 1: Profile */}
          <div className="space-y-4">
            <Link href="/#home" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#6C3BFF] text-white font-bold text-xs inline-flex items-center justify-center">
                {SITE_CONFIG.shortName}
              </span>
              <span className="font-semibold text-[#111111]">
                {profile.name || SITE_CONFIG.name}
              </span>
            </Link>
            <p className="text-[#666666] text-sm leading-relaxed">
              Frontend Developer building clean, responsive, and user-friendly web experiences.
            </p>
            <div className="flex gap-2.5">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="w-9 h-9 rounded-lg border border-[#EAEAEA] bg-white flex items-center justify-center text-[#666666] hover:text-[#6C3BFF] hover:bg-[#F1EDFF] hover:border-[#6C3BFF]/30 transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="w-9 h-9 rounded-lg border border-[#EAEAEA] bg-white flex items-center justify-center text-[#666666] hover:text-[#6C3BFF] hover:bg-[#F1EDFF] hover:border-[#6C3BFF]/30 transition-colors"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-semibold text-[#111111] mb-4 text-sm uppercase tracking-wider">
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
                    className="text-[#666666] hover:text-[#6C3BFF] transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Focus */}
          <div>
            <h3 className="font-semibold text-[#111111] mb-4 text-sm uppercase tracking-wider">
              Core Technologies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#666666]">
              <li>React.js</li>
              <li>Next.js</li>
              <li>TypeScript</li>
              <li>Tailwind CSS</li>
              <li>Firebase</li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h3 className="font-semibold text-[#111111] mb-4 text-sm uppercase tracking-wider">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#666666]">
              {profile.phone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 mt-0.5 text-[#6C3BFF] shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                    className="hover:text-[#6C3BFF] transition-colors"
                  >
                    {profile.phone}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[#6C3BFF] shrink-0" aria-hidden="true" />
                {profile.email ? (
                  <a
                    href={`mailto:${profile.email}`}
                    className="hover:text-[#6C3BFF] transition-colors break-all"
                  >
                    {profile.email}
                  </a>
                ) : (
                  <Link href="/#contact" className="hover:text-[#6C3BFF] transition-colors">
                    Send a message via Contact Form
                  </Link>
                )}
              </li>
              {profile.location && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 mt-0.5 text-[#6C3BFF] shrink-0" aria-hidden="true" />
                  <span>{profile.location}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#EAEAEA] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#666666]">
          <p>
            © {currentYear} {profile.name || SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>Frontend Developer Portfolio</p>
        </div>
      </div>
    </footer>
  )
}
