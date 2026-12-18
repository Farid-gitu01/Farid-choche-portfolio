'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Download, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import HeroCanvas from '@/components/HeroCanvas'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import {
  parseProjectsCollection,
  parseSkillsCollection,
  type ProfileData,
} from '@/lib/portfolio-data'

const DEFAULT_HERO_PROFILE: ProfileData = {
  name: SITE_CONFIG.name,
  title: SITE_CONFIG.defaultTitle,
  summary:
    'I build clean, responsive and user-friendly web experiences with modern technologies and a focus on practical problem-solving.',
  profileImage: '/profile.jpg',
  github: SITE_CONFIG.github,
  linkedin: SITE_CONFIG.linkedin,
}

export default function Hero() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_HERO_PROFILE)
  const [projectsCount, setProjectsCount] = useState<number>(0)
  const [skillsCount, setSkillsCount] = useState<number>(0)

  useEffect(() => {
    const unsubscribeProfile = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfile({
          name: data.name || DEFAULT_HERO_PROFILE.name,
          title: data.title || DEFAULT_HERO_PROFILE.title,
          summary: data.summary || DEFAULT_HERO_PROFILE.summary,
          profileImage: data.profileImage || DEFAULT_HERO_PROFILE.profileImage,
          email: data.email || undefined,
          github: data.github || DEFAULT_HERO_PROFILE.github,
          linkedin: data.linkedin || DEFAULT_HERO_PROFILE.linkedin,
        })
      } else {
        setProfile(DEFAULT_HERO_PROFILE)
      }
    })

    const unsubscribeProjects = db.subscribe('projects', (raw) => {
      setProjectsCount(parseProjectsCollection(raw).length)
    })

    const unsubscribeSkills = db.subscribe('skills', (raw) => {
      setSkillsCount(parseSkillsCollection(raw).length)
    })

    return () => {
      if (unsubscribeProfile) unsubscribeProfile()
      if (unsubscribeProjects) unsubscribeProjects()
      if (unsubscribeSkills) unsubscribeSkills()
    }
  }, [])

  const displayName = profile.name || SITE_CONFIG.name
  const displayTitle = profile.title || SITE_CONFIG.defaultTitle
  const githubUrl = profile.github || SITE_CONFIG.github
  const linkedinUrl = profile.linkedin || SITE_CONFIG.linkedin

  const handleExploreWork = () => {
    const element = document.querySelector('#projects')
    element?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#0A0B0F] bg-editorial-grid pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24"
    >
      {/* Controlled radial lime spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full bg-[#B4FF39]/10 blur-[140px]"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Intro */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#B4FF39]/30 bg-[#B4FF39]/10 text-[#B4FF39] text-xs font-mono uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-[#B4FF39] animate-pulse" />
              Available for Frontend / Full-Stack Roles
            </div>

            <div className="space-y-3">
              <p className="text-base sm:text-lg font-medium text-[#9CA3AF]">
                Hi, I&apos;m
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.06]">
                {displayName}
              </h1>
              <p className="text-2xl sm:text-3xl font-semibold text-[#B4FF39] tracking-tight">
                {displayTitle}
              </p>
            </div>

            <p className="text-base sm:text-lg text-[#9CA3AF] leading-relaxed max-w-xl">
              {profile.summary || DEFAULT_HERO_PROFILE.summary}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleExploreWork}
                className="px-7 py-3.5 rounded-xl bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold text-sm sm:text-base transition-all inline-flex items-center gap-2 cursor-pointer shadow-[0_0_28px_rgba(180,255,57,0.2)]"
              >
                Explore My Work
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <Link
                href="/resume"
                className="px-7 py-3.5 rounded-xl bg-[#12141C] hover:bg-[#181B25] text-white hover:text-[#B4FF39] border border-white/15 hover:border-[#B4FF39]/40 font-semibold text-sm sm:text-base transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download CV
              </Link>
            </div>
          </motion.div>

          {/* Right Spatial 3D Wireframe + Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative p-5 sm:p-7 flex items-center justify-center">
              <HeroCanvas />

              <div
                aria-hidden="true"
                className="absolute inset-5 sm:inset-7 rounded-3xl bg-[#B4FF39]/10 border border-[#B4FF39]/30 -rotate-3"
              />

              <div className="relative w-64 sm:w-72 md:w-80 aspect-[4/5] rounded-3xl overflow-hidden border border-white/15 bg-[#12141C] neon-glow-surface rotate-2">
                {profile.profileImage ? (
                  <Image
                    src={profile.profileImage}
                    alt={`${displayName} — ${displayTitle}`}
                    fill
                    sizes="(max-width: 640px) 256px, (max-width: 768px) 288px, 320px"
                    className="object-cover object-[50%_38%]"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-[#12141C] flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-3xl font-bold text-[#B4FF39] mb-2">
                      {SITE_CONFIG.shortName}
                    </span>
                    <span className="text-sm text-[#9CA3AF]">Portrait image needed</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Hero Bar */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-8 sm:gap-10">
            {projectsCount > 0 && (
              <div>
                <p className="text-2xl font-bold text-white">{projectsCount}</p>
                <p className="text-xs font-mono text-[#9CA3AF] uppercase tracking-wider mt-0.5">
                  Projects
                </p>
              </div>
            )}
            {skillsCount > 0 && (
              <div>
                <p className="text-2xl font-bold text-white">{skillsCount}</p>
                <p className="text-xs font-mono text-[#9CA3AF] uppercase tracking-wider mt-0.5">
                  Technologies
                </p>
              </div>
            )}
            <div>
              <p className="text-base sm:text-lg font-bold text-white">{displayTitle}</p>
              <p className="text-xs font-mono text-[#9CA3AF] uppercase tracking-wider mt-0.5">
                Primary Focus
              </p>
            </div>
            <div>
              <p className="text-base sm:text-lg font-bold text-[#B4FF39]">
                React · Next.js · TypeScript
              </p>
              <p className="text-xs font-mono text-[#9CA3AF] uppercase tracking-wider mt-0.5">
                Core Stack
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="w-10 h-10 rounded-xl border border-white/10 bg-[#12141C] text-[#9CA3AF] hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors inline-flex items-center justify-center"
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
                className="w-10 h-10 rounded-xl border border-white/10 bg-[#12141C] text-[#9CA3AF] hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors inline-flex items-center justify-center"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Email ${profile.email}`}
                title="Email"
                className="w-10 h-10 rounded-xl border border-white/10 bg-[#12141C] text-[#9CA3AF] hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors inline-flex items-center justify-center"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
