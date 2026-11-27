'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'
import { db } from '@/lib/firebase-db'
import { parseProjectsCollection, type ProjectItem } from '@/lib/portfolio-data'

const DEMO_PROJECTS: ProjectItem[] = [
  {
    id: '1',
    title: 'E-Commerce Platform',
    description: 'Full-stack e-commerce solution with real-time inventory management, payment processing, and admin dashboard.',
    technologies: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'Stripe'],
    featured: true,
  },
  {
    id: '2',
    title: 'Task Management App',
    description: 'Collaborative task management application with real-time updates, team collaboration features, and analytics.',
    technologies: ['React', 'Firebase', 'Tailwind CSS', 'TypeScript'],
    featured: true,
  },
  {
    id: '3',
    title: 'AI Content Generator',
    description: 'AI-powered content generation tool leveraging GPT-4 API for creating blog posts, social media content, and more.',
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
      <main className="w-full min-h-screen flex flex-col overflow-x-clip">
        <Navbar />
        <section className="flex-1 pt-32 pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">All Projects</h1>
                <p className="text-gray-400 text-lg">Complete showcase of my development work</p>
              </div>
              <Link
                href="/#projects"
                className="text-blue-400 hover:text-blue-300 font-semibold text-sm flex items-center gap-2 transition-colors"
              >
                <span aria-hidden="true">←</span> Back to Home
              </Link>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="text-gray-400">Loading projects...</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {projects.map((project) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -6, boxShadow: '0 20px 60px rgba(59, 130, 246, 0.2)' }}
                    className="group relative rounded-2xl overflow-hidden border border-white/10 bg-white/[0.02] backdrop-blur-xl hover:border-white/20 transition-all duration-300 flex flex-col"
                  >
                    <div className="relative h-56 overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/10">
                      {project.image ? (
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
                          {project.title}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                    </div>

                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-4">
                        <h2 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                          {project.title}
                        </h2>
                        <p className="text-gray-400 text-sm leading-relaxed">
                          {project.description}
                        </p>
                        {project.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {project.technologies.map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 text-xs font-medium text-gray-300 bg-white/5 rounded-full border border-white/10"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {(project.link || project.github) && (
                        <div className="pt-4 flex items-center gap-3">
                          {project.link && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open live demo for ${project.title}`}
                              title="Live Demo"
                              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-blue-600 text-gray-300 hover:text-white transition-all"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.658 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                            </a>
                          )}
                          {project.github && (
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View GitHub repository for ${project.title}`}
                              title="GitHub Repository"
                              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-blue-600 text-gray-300 hover:text-white transition-all"
                            >
                              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.6.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                              </svg>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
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
