'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { parseProjectsCollection, type ProjectItem } from '@/lib/portfolio-data'
import { parseWorkingProjectsList, type WorkingProjectItem } from '@/lib/growth-data'
import ProjectCard from '@/components/ProjectCard'

function normalizeProjectKey(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function mergeDisplayProjects(
  primary: ProjectItem[],
  working: WorkingProjectItem[]
): ProjectItem[] {
  const seenTitles = new Set(primary.map((p) => normalizeProjectKey(p.title)))
  const mappedWorking: ProjectItem[] = []

  for (const w of working) {
    const key = normalizeProjectKey(w.title)
    if (!key || seenTitles.has(key)) continue
    seenTitles.add(key)
    mappedWorking.push({
      id: `working_${w.id}`,
      title: w.title,
      description: w.description,
      image: w.imageUrl,
      images: w.images,
      technologies: w.technologies,
      link: w.liveUrl,
      github: w.githubUrl,
      featured: w.featured,
    })
  }

  return [...primary, ...mappedWorking]
}

export default function Projects() {
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [workingProjects, setWorkingProjects] = useState<WorkingProjectItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsubscribeProjects = db.subscribe(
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

    const unsubscribeWorking = db.subscribe(
      'workingProjects',
      (data) => {
        setWorkingProjects(parseWorkingProjectsList(data))
      },
      { onError: () => undefined }
    )

    return () => {
      window.clearTimeout(safetyTimer)
      if (unsubscribeProjects) unsubscribeProjects()
      if (unsubscribeWorking) unsubscribeWorking()
    }
  }, [])

  const featuredProjects = useMemo(
    () => mergeDisplayProjects(projects, workingProjects).slice(0, 4),
    [projects, workingProjects]
  )

  return (
    <section id="projects" className="bg-[#070707] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4 flex-1 min-w-[240px]">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white shrink-0">
                My <span className="text-[#FFD600]">Projects</span>
              </h2>
              <span
                aria-hidden="true"
                className="hidden sm:block h-px flex-1 max-w-[220px] bg-gradient-to-r from-[#FFD600]/80 to-transparent"
              />
            </div>

            <Link
              href="/projects"
              className="px-4 py-2 rounded-full border border-[#FFD600]/50 bg-[#121212] hover:bg-[#FFD600] text-white hover:text-[#090909] font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all duration-200"
            >
              View All Projects
              <ArrowRight className="w-4 h-4 text-[#FFD600] group-hover:text-current" aria-hidden="true" />
            </Link>
          </div>

          {loading && featuredProjects.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#A3A3A3]">
              Loading projects...
            </div>
          ) : featuredProjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} maxTechnologies={3} />
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl border border-white/10 bg-[#121212] text-center text-sm text-[#A3A3A3]">
              No projects published yet.
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
