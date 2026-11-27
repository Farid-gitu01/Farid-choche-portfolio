'use client'

import { useEffect, useState } from 'react'
import { Briefcase } from 'lucide-react'
import { db } from '@/lib/firebase-db'
import { parseExperienceCollection, type ExperienceItem } from '@/lib/portfolio-data'

export default function Experience() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = db.subscribe('experience', (data) => {
      setExperiences(parseExperienceCollection(data))
      setLoading(false)
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <section id="experience" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
            Career &amp; Practical Work
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            Experience
          </h2>
          <p className="text-base text-[#666666] max-w-xl">
            Work history, internships, and practical engineering experience.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#666666]">
            Loading experience...
          </div>
        ) : experiences.length === 0 ? (
          <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white text-sm text-[#666666]">
            No experience entries added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="p-6 sm:p-7 rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] inline-flex items-center justify-center">
                    <Briefcase className="w-4 h-4" aria-hidden="true" />
                  </span>
                  {exp.duration && (
                    <span className="px-3 py-1 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                      {exp.duration}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#111111]">{exp.role}</h3>
                  {exp.company && (
                    <p className="text-sm font-medium text-[#6C3BFF] mt-0.5">
                      {exp.company}
                    </p>
                  )}
                </div>

                {exp.description && (
                  <p className="text-sm text-[#666666] leading-relaxed pt-1">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
