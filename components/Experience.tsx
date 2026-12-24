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
    <section id="experience" className="bg-[#090909] py-20 lg:py-24 border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="space-y-2 mb-12">
            <div className="flex items-center gap-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#FFD600]">
                Career &amp; Practical Work
              </p>
              <span
                aria-hidden="true"
                className="h-px w-16 bg-gradient-to-r from-[#FFD600]/75 to-transparent"
              />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              <span className="text-[#FFD600]">Experience</span>
            </h2>
            <p className="text-base text-[#A3A3A3] max-w-xl">
              Work history, internships, and practical engineering experience.
            </p>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#A3A3A3]">
              Loading experience...
            </div>
          ) : experiences.length === 0 ? (
            <div className="p-6 rounded-2xl border border-white/10 bg-[#121212] text-sm text-[#A3A3A3]">
              No experience entries added yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="p-6 sm:p-7 rounded-2xl border border-white/10 bg-[#121212] yellow-card-interactive space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center">
                      <Briefcase className="w-4 h-4" aria-hidden="true" />
                    </span>
                    {exp.duration && (
                      <span className="px-3 py-1 rounded-full bg-[#FFD600]/10 border border-[#FFD600]/25 text-[#FFD600] text-xs font-mono font-semibold">
                        {exp.duration}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                    {exp.company && (
                      <p className="text-sm font-medium text-[#FFD600] mt-0.5">{exp.company}</p>
                    )}
                  </div>

                  {exp.description && (
                    <p className="text-sm text-[#A3A3A3] leading-relaxed pt-1">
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
