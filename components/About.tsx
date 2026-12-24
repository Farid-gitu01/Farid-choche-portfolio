'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import {
  parseSkillsCollection,
  type EducationData,
  type ProfileData,
  type SkillItem,
} from '@/lib/portfolio-data'

const DEFAULT_ABOUT_BIO =
  "I'm a dedicated Frontend Developer focused on turning ideas into clean, responsive web applications using React, Next.js, TypeScript, and modern web technologies."

function renderSkillBadge(name: string) {
  const key = name.trim().toLowerCase()

  if (key.includes('react')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 inline-flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      </span>
    )
  }
  if (key === 'js' || key.includes('javascript')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-[#F7DF1E] text-[#111111] font-black text-xs inline-flex items-center justify-center">
        JS
      </span>
    )
  }
  if (key.includes('typescript') || key === 'ts') {
    return (
      <span className="w-8 h-8 rounded-lg bg-[#3178C6] text-white font-black text-xs inline-flex items-center justify-center">
        TS
      </span>
    )
  }
  if (key.includes('next')) {
    return (
      <span className="w-8 h-8 rounded-full bg-black border border-white/25 text-white font-extrabold text-xs inline-flex items-center justify-center">
        N
      </span>
    )
  }
  if (key.includes('node')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 font-extrabold text-[11px] inline-flex items-center justify-center">
        Node
      </span>
    )
  }
  if (key.includes('mongo')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-green-500/15 text-green-400 inline-flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="currentColor" aria-hidden="true">
          <path d="M12 2C9.4 6.1 7.5 9.4 7.5 13.1c0 3.2 1.8 5.6 4.1 6.7V22h.8v-2.2c2.3-1.1 4.1-3.5 4.1-6.7C16.5 9.4 14.6 6.1 12 2z" />
        </svg>
      </span>
    )
  }
  if (key.includes('tailwind')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-400 inline-flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.84 14.53 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.16 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.84 9.53 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.16 9.47 12 7 12z" />
        </svg>
      </span>
    )
  }
  if (key.includes('html')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-orange-500/15 text-orange-400 font-black text-[11px] inline-flex items-center justify-center">
        HTML
      </span>
    )
  }
  if (key === 'css' || key.includes('css3')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 font-black text-[11px] inline-flex items-center justify-center">
        CSS
      </span>
    )
  }
  if (key.includes('c++') || key === 'cpp') {
    return (
      <span className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 font-black text-xs inline-flex items-center justify-center">
        C++
      </span>
    )
  }
  if (key.includes('python')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-amber-400/15 text-amber-300 font-black text-xs inline-flex items-center justify-center">
        Py
      </span>
    )
  }
  if (key.includes('sql') || key.includes('mysql') || key.includes('postgres')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-300 font-black text-[11px] inline-flex items-center justify-center">
        SQL
      </span>
    )
  }
  if (key.includes('express')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-white/10 text-white font-bold text-xs inline-flex items-center justify-center">
        Ex
      </span>
    )
  }
  if (key.includes('git')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-400 font-bold text-[11px] inline-flex items-center justify-center">
        Git
      </span>
    )
  }
  if (key.includes('firebase')) {
    return (
      <span className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 font-bold text-[11px] inline-flex items-center justify-center">
        FB
      </span>
    )
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')

  return (
    <span className="w-8 h-8 rounded-lg bg-[#FFD600]/15 text-[#FFD600] font-bold text-xs inline-flex items-center justify-center">
      {initials || 'DEV'}
    </span>
  )
}

export default function About() {
  const [education, setEducation] = useState<EducationData | null>(null)
  const [profile, setProfile] = useState<ProfileData>({})
  const [skills, setSkills] = useState<SkillItem[]>([])
  const [showAllSkills, setShowAllSkills] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)

    const unsubEdu = db.subscribe(
      'education',
      (raw) => {
        setEducation((raw as EducationData | null) || null)
      },
      { onError: () => setLoading(false) }
    )

    const unsubProfile = db.subscribe(
      'profile',
      (raw) => {
        window.clearTimeout(safetyTimer)
        setProfile((raw as ProfileData | null) || {})
        setLoading(false)
      },
      {
        onError: () => {
          window.clearTimeout(safetyTimer)
          setLoading(false)
        },
      }
    )

    const unsubSkills = db.subscribe(
      'skills',
      (raw) => {
        setSkills(parseSkillsCollection(raw))
      },
      { onError: () => setLoading(false) }
    )

    return () => {
      window.clearTimeout(safetyTimer)
      if (unsubEdu) unsubEdu()
      if (unsubProfile) unsubProfile()
      if (unsubSkills) unsubSkills()
    }
  }, [])

  const bioCopy = profile.bioParagraph1 || DEFAULT_ABOUT_BIO
  const educationBadgeTitle = education?.bachelors?.degree || education?.diploma?.branch || 'B.E. / Tech'
  const educationBadgeSub = education?.bachelors?.branch || education?.bachelors?.college || 'Computer Science'
  const locationLabel = profile.location || 'India'

  const displayedSkills = showAllSkills ? skills : skills.slice(0, 9)

  const handleKnowMore = () => {
    window.dispatchEvent(new CustomEvent('portfolio:open-archive', { detail: { tab: 'experience' } }))
    const target = document.getElementById('experience')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section id="about" className="relative bg-[#070707] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-[#111111]/95 shadow-[0_24px_72px_-24px_rgba(0,0,0,0.95)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-white/10">
              {/* Left Half — About Me */}
              <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between gap-7">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white shrink-0">
                      About <span className="text-[#FFD600]">Me</span>
                    </h2>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-[#FFD600]/80 to-transparent"
                    />
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#C4C4C9] leading-relaxed">
                    {bioCopy}
                  </p>
                  {profile.bioParagraph2 && (
                    <p className="text-sm text-[#9CA3AF] leading-relaxed">
                      {profile.bioParagraph2}
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  {/* 3 Inline Highlight Items */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div className="flex items-start gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {educationBadgeTitle}
                        </p>
                        <p className="text-[11px] text-[#9CA3AF] truncate">
                          {educationBadgeSub}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate capitalize">
                          {locationLabel}
                        </p>
                        <p className="text-[11px] text-[#9CA3AF]">India</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                        <Briefcase className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">Open to</p>
                        <p className="text-[11px] text-[#9CA3AF]">Job Opportunities</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleKnowMore}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181818] hover:bg-[#FFD600] text-white hover:text-[#090909] border border-[#FFD600]/45 hover:border-[#FFD600] text-xs font-semibold transition-all duration-200 cursor-pointer"
                    >
                      Know More
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Half — My Skills 3x3 Icon Tile Grid */}
              <div id="skills" className="lg:col-span-6 p-7 sm:p-9 space-y-5 border-t lg:border-t-0 border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    My <span className="text-[#FFD600]">Skills</span>
                  </h2>
                  {skills.length > 9 && (
                    <button
                      type="button"
                      onClick={() => setShowAllSkills((v) => !v)}
                      className="px-3 py-1 rounded-full bg-[#1A1A1A] border border-white/10 hover:border-[#FFD600]/45 text-[11px] font-medium text-[#FFD600] transition-colors cursor-pointer"
                    >
                      {showAllSkills ? 'Show Top 9' : `All (${skills.length})`}
                    </button>
                  )}
                </div>

                {loading && skills.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#9CA3AF]">
                    Loading skills...
                  </div>
                ) : skills.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#171717] p-8 text-center text-sm text-[#9CA3AF]">
                    No skills published yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {displayedSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="rounded-xl bg-[#181818] border border-white/[0.08] hover:border-[#FFD600]/45 hover:-translate-y-0.5 p-3.5 flex flex-col items-center justify-center gap-2 text-center transition-all duration-200"
                      >
                        {renderSkillBadge(skill.name)}
                        <span className="text-xs font-medium text-[#E5E5E5] line-clamp-1">
                          {skill.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
