'use client'

import { useEffect, useState } from 'react'
import { Briefcase } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { parseExperienceCollection, type ExperienceItem } from '@/lib/portfolio-data'

export default function Experience() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsubscribe = db.subscribe(
      'experience',
      (data) => {
        window.clearTimeout(safetyTimer)
        setExperiences(parseExperienceCollection(data))
        setLoading(false)
      },
      {
        onError: () => {
          window.clearTimeout(safetyTimer)
          setLoading(false)
        },
      }
    )

    return () => {
      window.clearTimeout(safetyTimer)
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <section id="experience" className="bg-[#0A0B0F] py-20 lg:py-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="space-y-2 mb-12">
            <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
              Career &amp; Practical Work
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Experience
            </h2>
            <p className="text-base text-[#9CA3AF] max-w-xl">
              Work history, internships, and practical engineering experience.
            </p>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#9CA3AF]">
              Loading experience...
            </div>
          ) : experiences.length === 0 ? (
            <div className="p-6 rounded-2xl border border-white/10 bg-[#12141C] text-sm text-[#9CA3AF]">
              No experience entries added yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="p-6 sm:p-7 rounded-2xl border border-white/10 bg-[#12141C] hover:border-[#B4FF39]/40 transition-colors space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-[#B4FF39]/10 text-[#B4FF39] inline-flex items-center justify-center">
                      <Briefcase className="w-4 h-4" aria-hidden="true" />
                    </span>
                    {exp.duration && (
                      <span className="px-3 py-1 rounded-full bg-[#B4FF39]/10 text-[#B4FF39] text-xs font-mono font-semibold">
                        {exp.duration}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                    {exp.company && (
                      <p className="text-sm font-medium text-[#B4FF39] mt-0.5">{exp.company}</p>
                    )}
                  </div>

                  {exp.description && (
                    <p className="text-sm text-[#9CA3AF] leading-relaxed pt-1">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
