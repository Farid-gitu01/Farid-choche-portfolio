'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Download, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import type { ProfileData } from '@/lib/portfolio-data'

const HERO_PORTRAIT_SRC = '/cinematic-developer-portrait.webp'

const DEFAULT_HERO_PROFILE: ProfileData = {
  name: 'Farid Muhammad',
  title: SITE_CONFIG.defaultTitle,
  summary:
    'A passionate developer crafting modern, responsive web experiences with React, Next.js & modern technologies.',
  profileImage: HERO_PORTRAIT_SRC,
  github: SITE_CONFIG.github,
  linkedin: SITE_CONFIG.linkedin,
}

export default function Hero() {
  const prefersReducedMotion = useReducedMotion()
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_HERO_PROFILE)

  useEffect(() => {
    const unsubscribeProfile = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfile({
          name: DEFAULT_HERO_PROFILE.name,
          title: DEFAULT_HERO_PROFILE.title,
          summary: data.summary || DEFAULT_HERO_PROFILE.summary,
          profileImage: HERO_PORTRAIT_SRC,
          email: data.email || undefined,
          github: data.github || DEFAULT_HERO_PROFILE.github,
          linkedin: data.linkedin || DEFAULT_HERO_PROFILE.linkedin,
        })
      } else {
        setProfile(DEFAULT_HERO_PROFILE)
      }
    })

    return () => {
      if (unsubscribeProfile) unsubscribeProfile()
    }
  }, [])

  const githubUrl = profile.github || SITE_CONFIG.github
  const linkedinUrl = profile.linkedin || SITE_CONFIG.linkedin

  const handleExploreWork = () => {
    const element = document.querySelector('#projects')
    element?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#070707] pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-32 lg:pb-14"
    >
      {/* Atmospheric golden radial aura & subtle curved golden wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-[10%] w-[520px] h-[520px] rounded-full bg-[#FFD600]/[0.14] blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-[-5%] w-[440px] h-[300px] rounded-full bg-[#FFD600]/[0.08] blur-[140px]"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-36 sm:h-48 opacity-45"
      >
        <path
          d="M-60 190 C 260 95, 580 220, 940 135 C 1180 78, 1340 120, 1500 50"
          stroke="url(#hero-wave-stroke)"
          strokeWidth="1.5"
        />
        <defs>
          <linearGradient id="hero-wave-stroke" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFD600" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#FFD600" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFD600" stopOpacity="0.15" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Typography & Actions */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 xl:col-span-7 space-y-5 z-10"
          >
            {/* Reference green-dot Frontend Developer pill */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#FFD600]/35 bg-[#121212]/90 text-[#F5F5F5] text-xs font-medium shadow-[0_0_24px_rgba(255,214,0,0.08)]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ADE80]" />
              {DEFAULT_HERO_PROFILE.title}
            </div>

            {/* Reference Bold Display Headline */}
            <div className="space-y-2.5">
              <h1 className="text-4xl sm:text-5xl lg:text-[60px] xl:text-[64px] font-extrabold tracking-tight text-white leading-[1.04]">
                Turning Ideas
                <br />
                Into{' '}
                <span className="relative inline-block text-[#FFD600]">
                  Reality
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 18"
                    fill="none"
                    className="absolute -bottom-2 left-0 w-full h-3.5 text-[#FFD600]"
                  >
                    <path
                      d="M3 12 C 62 3, 148 3, 217 10"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M36 15 C 94 10, 152 10, 198 14"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeOpacity="0.7"
                    />
                  </svg>
                </span>
              </h1>
            </div>

            <p className="text-lg sm:text-xl font-bold text-white pt-1">
              Hi, I&apos;m <span className="text-[#FFD600]">Farid Muhammad</span>
            </p>

            <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed max-w-md">
              {profile.summary || DEFAULT_HERO_PROFILE.summary}
            </p>

            {/* Primary + Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={handleExploreWork}
                className="group px-6 py-3 rounded-full bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-bold text-sm transition-all duration-300 inline-flex items-center gap-2 cursor-pointer shadow-[0_0_28px_rgba(255,214,0,0.34)] hover:shadow-[0_0_38px_rgba(255,214,0,0.5)] hover:-translate-y-0.5"
              >
                Explore My Work
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <Link
                href="/resume"
                className="px-6 py-3 rounded-full bg-[#111111]/85 hover:bg-[#1A1A1A] text-white hover:text-[#FFD600] border border-[#FFD600]/50 hover:border-[#FFD600] font-semibold text-sm transition-all duration-300 inline-flex items-center gap-2 hover:-translate-y-0.5"
              >
                Download CV
                <Download className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
              </Link>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  title="GitHub"
                  className="w-9 h-9 rounded-full border border-white/15 bg-[#181818] text-white hover:text-[#FFD600] hover:border-[#FFD600]/60 hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
              )}
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  className="w-9 h-9 rounded-full border border-white/15 bg-[#181818] text-white hover:text-[#FFD600] hover:border-[#FFD600]/60 hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center"
                >
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  aria-label={`Email ${profile.email}`}
                  title="Email"
                  className="w-9 h-9 rounded-full border border-white/15 bg-[#181818] text-white hover:text-[#FFD600] hover:border-[#FFD600]/60 hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>

          {/* Right Prominent Tilted Neon-Yellow Framed Portrait */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative pt-4 pb-2 px-4 sm:px-8 flex items-center justify-center">
              {/* Faint floating </> code badge top-left */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -top-2 left-2 w-12 h-10 rounded-xl border border-white/10 bg-[#141414]/60 -rotate-12 items-center justify-center text-white/25 font-mono text-sm select-none"
              >
                &lt;/&gt;
              </div>

              {/* Subtle italic corner signature top-right */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-2 -right-2 text-right italic font-serif text-sm leading-tight text-white/85 -rotate-6 select-none"
              >
                <div>Code</div>
                <div className="text-[#FFD600]">Create</div>
                <div>Innovate</div>
                <div className="mt-1 ml-auto w-12 h-0.5 rounded-full bg-gradient-to-r from-[#FFD600] to-transparent" />
              </div>

              {/* Tilted neon-yellow glowing rectangular outline behind portrait */}
              <div
                aria-hidden="true"
                className="absolute inset-x-7 sm:inset-x-10 top-7 bottom-3 rounded-3xl border-2 border-[#FFD600]/85 bg-gradient-to-br from-[#FFD600]/12 via-transparent to-[#FFD600]/5 shadow-[0_0_52px_rgba(255,214,0,0.3)] -rotate-6"
              />

              {/* Actual workspace portrait */}
              <div className="relative w-[265px] sm:w-[310px] lg:w-[345px] aspect-[3/4] rounded-3xl overflow-hidden border border-white/15 bg-[#111111] shadow-[0_28px_64px_-20px_rgba(0,0,0,0.95)] group">
                <Image
                  src={profile.profileImage || HERO_PORTRAIT_SRC}
                  alt="Farid Muhammad — Frontend Developer workspace portrait"
                  fill
                  sizes="(max-width: 640px) 265px, (max-width: 1024px) 310px, 345px"
                  className="object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-[1.02]"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070707] via-[#070707]/45 to-transparent"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
