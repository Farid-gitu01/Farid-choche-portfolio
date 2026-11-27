'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { db } from '@/lib/firebase-db'
import { parseProjectsCollection, type ProjectItem } from '@/lib/portfolio-data'
import ProjectCard from '@/components/ProjectCard'

const DEMO_PROJECTS: ProjectItem[] = [
  {
    id: '1',
    title: 'E-Commerce Platform',
    description:
      'Full-stack e-commerce solution with real-time inventory management, payment processing, and admin dashboard.',
    technologies: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'Stripe'],
    featured: true,
  },
  {
    id: '2',
    title: 'Task Management App',
    description:
      'Collaborative task management application with real-time updates, team collaboration features, and analytics.',
    technologies: ['React', 'Firebase', 'Tailwind CSS', 'TypeScript'],
    featured: true,
  },
  {
    id: '3',
    title: 'AI Content Generator',
    description:
      'AI-powered content generation tool leveraging GPT-4 API for creating blog posts, social media content, and more.',
    technologies: ['Next.js', 'OpenAI API', 'React', 'Node.js'],
  },
]

export default function Projects() {
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = db.subscribe('projects', (data) => {
      const parsed = parseProjectsCollection(data)
      if (parsed.length > 0) {
        setProjects(parsed)
      } else {
        setProjects(DEMO_PROJECTS)
      }
      setLoading(false)
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <section id="projects" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
              Selected Work
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              Projects
            </h2>
            <p className="text-base text-[#666666]">
              Applications and interfaces I&apos;ve built.
            </p>
          </div>

          <Link
            href="/projects"
            className="text-[#6C3BFF] hover:text-[#592EE0] font-semibold text-sm inline-flex items-center gap-1.5 transition-colors"
          >
            View All Projects
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#666666]">
            Loading projects...
          </div>
        ) : projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} maxTechnologies={4} />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white text-center text-sm text-[#666666]">
            No projects available yet.
          </div>
        )}
      </div>
    </section>
  )
}
