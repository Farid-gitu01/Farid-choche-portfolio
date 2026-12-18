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

export default function ProjectsPage() {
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
    <AdminAuthProvider>
      <main className="w-full min-h-screen flex flex-col overflow-x-clip bg-[#0A0B0F] text-[#F5F7FA]">
        <Navbar />
        <section className="flex-1 pt-28 pb-20 lg:pt-32 lg:pb-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
              <div className="space-y-2">
                <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
                  Portfolio Archive
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                  All Projects
                </h1>
                <p className="text-base text-[#9CA3AF]">
                  Complete showcase of published development work.
                </p>
              </div>
              <Link
                href="/#projects"
                className="text-[#B4FF39] hover:text-[#C7FF66] font-semibold text-sm inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Home
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-[#9CA3AF]">
                Loading projects...
              </div>
            ) : projects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="p-10 rounded-2xl border border-white/10 bg-[#12141C] text-center text-sm text-[#9CA3AF]">
                No projects published yet.
              </div>
            )}
          </div>
        </section>
        <Footer />
      </main>
    </AdminAuthProvider>
  )
}
