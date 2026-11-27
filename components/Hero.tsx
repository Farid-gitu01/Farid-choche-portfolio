'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Download, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import {
  parseProjectsCollection,
  parseSkillsCollection,
  type ProfileData,
} from '@/lib/portfolio-data'

const DEFAULT_HERO_PROFILE: ProfileData = {
  name: SITE_CONFIG.name,
  title: 'Frontend Developer',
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
          title: DEFAULT_HERO_PROFILE.title,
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
      const parsed = parseProjectsCollection(raw)
      setProjectsCount(parsed.length)
    })

    const unsubscribeSkills = db.subscribe('skills', (raw) => {
      const parsed = parseSkillsCollection(raw)
      setSkillsCount(parsed.length)
    })

    return () => {
      if (unsubscribeProfile) unsubscribeProfile()
      if (unsubscribeProjects) unsubscribeProjects()
      if (unsubscribeSkills) unsubscribeSkills()
    }
  }, [])

  const displayName = profile.name || SITE_CONFIG.name
  const githubUrl = profile.github || SITE_CONFIG.github
  const linkedinUrl = profile.linkedin || SITE_CONFIG.linkedin

  const handleExploreWork = () => {
    const element = document.querySelector('#projects')
    element?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="home" className="bg-white pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Two-column Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-base sm:text-lg font-medium text-[#666666]">
                Hi, I&apos;m
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111111] leading-[1.1]">
                {displayName}
              </h1>
              <p className="text-2xl sm:text-3xl font-semibold text-[#6C3BFF] tracking-tight">
                Frontend Developer
              </p>
            </div>

            <p className="text-base sm:text-lg text-[#666666] leading-relaxed max-w-xl">
              {profile.summary || DEFAULT_HERO_PROFILE.summary}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleExploreWork}
                className="px-7 py-3.5 rounded-xl bg-[#6C3BFF] hover:bg-[#592EE0] text-white font-semibold text-sm sm:text-base transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Explore My Work
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <Link
                href="/resume"
                className="px-7 py-3.5 rounded-xl bg-white hover:bg-[#F1EDFF] text-[#111111] hover:text-[#6C3BFF] border border-[#EAEAEA] hover:border-[#6C3BFF]/30 font-semibold text-sm sm:text-base transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download CV
              </Link>
            </div>
          </div>

          {/* Right Content — Tilted Rounded Portrait Frame */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative p-3 sm:p-4">
              {/* Light Lavender Decorative Shape Behind Portrait */}
              <div
                aria-hidden="true"
                className="absolute inset-3 sm:inset-4 rounded-3xl bg-[#F1EDFF] border border-[#6C3BFF]/15 -rotate-3"
              />

              {/* Tilted Portrait Frame */}
              <div className="relative w-64 sm:w-72 md:w-80 aspect-[4/5] rounded-3xl overflow-hidden border border-[#EAEAEA] bg-white shadow-[0_20px_50px_rgba(17,17,17,0.08)] rotate-2">
                {profile.profileImage ? (
                  <Image
                    src={profile.profileImage}
                    alt={`${displayName} — Frontend Developer`}
                    fill
                    sizes="(max-width: 640px) 256px, (max-width: 768px) 288px, 320px"
                    className="object-cover object-[50%_38%]"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-[#F1EDFF] flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-3xl font-bold text-[#6C3BFF] mb-2">
                      {SITE_CONFIG.shortName}
                    </span>
                    <span className="text-sm text-[#666666]">
                      Portrait image needed
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hero Bar: Verified Statistics + Social Icons */}
        <div className="mt-14 pt-8 border-t border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          {/* Compact Statistics Row (Only verified data) */}
          <div className="flex flex-wrap items-center gap-8 sm:gap-10">
            {projectsCount > 0 && (
              <div>
                <p className="text-2xl font-bold text-[#111111]">{projectsCount}</p>
                <p className="text-xs font-medium text-[#666666] uppercase tracking-wider mt-0.5">
                  Projects
                </p>
              </div>
            )}
            {skillsCount > 0 && (
              <div>
                <p className="text-2xl font-bold text-[#111111]">{skillsCount}</p>
                <p className="text-xs font-medium text-[#666666] uppercase tracking-wider mt-0.5">
                  Technologies
                </p>
              </div>
            )}
            <div>
              <p className="text-base sm:text-lg font-bold text-[#111111]">
                Frontend Development
              </p>
              <p className="text-xs font-medium text-[#666666] uppercase tracking-wider mt-0.5">
                Primary Focus
              </p>
            </div>
            <div>
              <p className="text-base sm:text-lg font-bold text-[#111111]">
                React · Next.js · TypeScript
              </p>
              <p className="text-xs font-medium text-[#666666] uppercase tracking-wider mt-0.5">
                Core Stack
              </p>
            </div>
          </div>

          {/* Social Links (Bottom-Right) */}
          <div className="flex items-center gap-3">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="w-10 h-10 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F1EDFF] hover:text-[#6C3BFF] hover:border-[#6C3BFF]/30 transition-colors inline-flex items-center justify-center"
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
                className="w-10 h-10 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F1EDFF] hover:text-[#6C3BFF] hover:border-[#6C3BFF]/30 transition-colors inline-flex items-center justify-center"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Email ${profile.email}`}
                title="Email"
                className="w-10 h-10 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F1EDFF] hover:text-[#6C3BFF] hover:border-[#6C3BFF]/30 transition-colors inline-flex items-center justify-center"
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
