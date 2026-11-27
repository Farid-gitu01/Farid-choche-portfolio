'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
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
    <section id="experience" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Experience</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Work history, internships, and practical engineering experience
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-400">Loading experience...</div>
          </div>
        ) : experiences.length === 0 ? (
          <div className="text-center text-muted-foreground text-sm py-8 border border-border rounded-xl bg-card/30">
            No experience entries added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {experiences.map((exp, idx) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                className="group relative p-6 rounded-xl border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all"
              >
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-10 transition-opacity" />
                <div className="relative z-10 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                    {exp.duration && (
                      <span className="text-xs font-semibold text-primary uppercase tracking-widest">
                        {exp.duration}
                      </span>
                    )}
                  </div>
                  {exp.company && (
                    <p className="text-sm font-medium text-blue-400">{exp.company}</p>
                  )}
                  {exp.description && (
                    <p className="text-muted-foreground text-sm leading-relaxed pt-2">
                      {exp.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
