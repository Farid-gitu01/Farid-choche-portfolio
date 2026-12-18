'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { parseProjectsCollection, type ProjectItem } from '@/lib/portfolio-data'
import ProjectCard from '@/components/ProjectCard'

export default function Projects() {
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsubscribe = db.subscribe(
      'projects',
      (data) => {
        window.clearTimeout(safetyTimer)
        setProjects(parseProjectsCollection(data))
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
    <section id="projects" className="bg-[#0A0B0F] py-20 lg:py-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
                Selected Work
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Projects
              </h2>
              <p className="text-base text-[#9CA3AF]">
                Applications and interfaces published from Firebase CMS.
              </p>
            </div>

            <Link
              href="/projects"
              className="text-[#B4FF39] hover:text-[#C7FF66] font-semibold text-sm inline-flex items-center gap-1.5 transition-colors"
            >
              View All Projects
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#9CA3AF]">
              Loading projects...
            </div>
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} maxTechnologies={4} />
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl border border-white/10 bg-[#12141C] text-center text-sm text-[#9CA3AF]">
              No projects published yet.
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
