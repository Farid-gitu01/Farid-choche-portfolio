'use client'

import { useEffect, useState } from 'react'
import { motion, Variants } from 'framer-motion'
import { db } from '@/lib/firebase-db'
import Image from 'next/image'

interface Project {
  id: string
  title: string
  description: string
  image?: string
  technologies: string[]
  link?: string
  github?: string
  featured?: boolean
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const demoProjects: Project[] = [
    {
      id: '1',
      title: 'E-Commerce Platform',
      description: 'Full-stack e-commerce solution with real-time inventory management, payment processing, and admin dashboard.',
      technologies: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'Stripe'],
      link: 'https://example.com',
      github: 'https://github.com',
      featured: true,
    },
    {
      id: '2',
      title: 'Task Management App',
      description: 'Collaborative task management application with real-time updates, team collaboration features, and analytics.',
      technologies: ['React', 'Firebase', 'Tailwind CSS', 'TypeScript'],
      link: 'https://example.com',
      github: 'https://github.com',
      featured: true,
    },
    {
      id: '3',
      title: 'AI Content Generator',
      description: 'AI-powered content generation tool leveraging GPT-4 API for creating blog posts, social media content, and more.',
      technologies: ['Next.js', 'OpenAI API', 'React', 'Node.js'],
      link: 'https://example.com',
      github: 'https://github.com',
    },
  ]

  useEffect(() => {
    const unsubscribe = db.subscribe('projects', (data) => {
      if (data) {
        const projectsArray = Object.entries(data)
          .map(([id, projectData]: [string, any]) => ({
            id,
            ...projectData,
          }))
          .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
        setProjects(projectsArray)
      } else {
        setProjects(demoProjects)
      }
      setLoading(false)
    })

    if (!unsubscribe) {
      setProjects(demoProjects)
      setLoading(false)
    }

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <section id="projects" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-start mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl md:text-6xl font-bold text-white mb-4">Projects</h2>
            <p className="text-gray-400 text-lg">Some of my recent work</p>
          </motion.div>
          <motion.a
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            href="/projects"
            className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-2 transition-colors"
          >
            View All Projects →
          </motion.a>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-400">Loading projects...</div>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {projects.length > 0 ? (
              projects.map((project) => (
                <motion.div
                  key={project.id}
                  variants={itemVariants}
                  whileHover={{ y: -8, boxShadow: '0 20px 60px rgba(59, 130, 246, 0.2)' }}
                  className="group relative rounded-2xl overflow-hidden border border-white/10 bg-white/[0.02] backdrop-blur-xl hover:border-white/20 transition-all duration-300"
                >
                  {/* Project Image */}
                  <div className="relative h-56 overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/10">
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">
                        Project Image
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                  </div>

                  {/* Project Info */}
                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed line-clamp-3">
                      {project.description}
                    </p>

                    {/* Technologies */}
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {project.technologies.slice(0, 4).map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 text-xs font-medium text-gray-300 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Link Icon */}
                    {(project.link || project.github) && (
                      <div className="pt-4">
                        <motion.a
                          whileHover={{ scale: 1.1, x: 4 }}
                          whileTap={{ scale: 0.95 }}
                          href={project.link || project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-blue-600 text-gray-300 hover:text-white transition-all"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.658 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                        </motion.a>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-400 py-12">
                No projects available yet
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  )
}