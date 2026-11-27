'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProjectCard from '@/components/ProjectCard'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'
import { db } from '@/lib/firebase-db'
import { parseProjectsCollection, type ProjectItem } from '@/lib/portfolio-data'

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

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = db.subscribe('projects', (data) => {
      const parsed = parseProjectsCollection(data)
      setProjects(parsed.length > 0 ? parsed : DEMO_PROJECTS)
      setLoading(false)
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  return (
    <AdminAuthProvider>
      <main className="w-full min-h-screen flex flex-col overflow-x-clip bg-white text-[#111111]">
        <Navbar />
        <section className="flex-1 pt-28 pb-20 lg:pt-32 lg:pb-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
                  Portfolio Archive
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111111]">
                  All Projects
                </h1>
                <p className="text-base text-[#666666]">
                  Complete showcase of my development work.
                </p>
              </div>
              <Link
                href="/#projects"
                className="text-[#6C3BFF] hover:text-[#592EE0] font-semibold text-sm inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Home
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-[#666666]">
                Loading projects...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </section>
        <Footer />
      </main>
    </AdminAuthProvider>
  )
}
