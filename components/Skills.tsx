'use client'

import { useEffect, useState } from 'react'
import { motion, Variants } from 'framer-motion'
import { db } from '@/lib/firebase-db'

interface Skill {
  id: string
  name: string
  category: string
  level?: number
}

const categoryColors: { [key: string]: string } = {
  frontend: 'from-blue-500 to-blue-600',
  backend: 'from-purple-500 to-purple-600',
  tools: 'from-pink-500 to-pink-600',
  database: 'from-green-500 to-green-600',
  other: 'from-orange-500 to-orange-600',
}

export default function Skills() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)

  const demoSkills: Skill[] = [
    { id: '1', name: 'React', category: 'frontend', level: 95 },
    { id: '2', name: 'Next.js', category: 'frontend', level: 90 },
    { id: '3', name: 'TypeScript', category: 'frontend', level: 92 },
    { id: '4', name: 'Tailwind CSS', category: 'frontend', level: 95 },
    { id: '5', name: 'Node.js', category: 'backend', level: 88 },
    { id: '6', name: 'Firebase', category: 'backend', level: 85 },
    { id: '7', name: 'PostgreSQL', category: 'database', level: 85 },
    { id: '8', name: 'MongoDB', category: 'database', level: 80 },
    { id: '9', name: 'Git', category: 'tools', level: 95 },
    { id: '10', name: 'Docker', category: 'tools', level: 75 },
  ]

  useEffect(() => {
    const unsubscribe = db.subscribe('skills', (data) => {
      if (data) {
        const skillsArray = Object.entries(data).map(([id, skillData]: [string, any]) => ({
          id,
          ...skillData,
        }))
        setSkills(skillsArray)
      } else {
        setSkills(demoSkills)
      }
      setLoading(false)
    })

    if (!unsubscribe) {
      setSkills(demoSkills)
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
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5 },
    },
  }

  // Group skills by unified visual target categories to prevent layout separation
  const groupedSkills = skills.reduce((acc, skill) => {
    const rawCategory = (skill.category || 'other').toLowerCase().trim()
    
    // Map variant keys into unified UI layout categories
    let uiCategory = rawCategory
    if (rawCategory === 'frontend' || rawCategory === 'frontend development') {
      uiCategory = 'frontend'
    } else if (rawCategory === 'backend' || rawCategory === 'database' || rawCategory === 'backend & database') {
      uiCategory = 'backend'
    } else if (rawCategory === 'tools' || rawCategory === 'tools & others') {
      uiCategory = 'tools'
    } else if (rawCategory === 'programming' || rawCategory === 'programming fundamentals') {
      uiCategory = 'programming fundamentals'
    } else if (rawCategory === 'data & analytics') {
      uiCategory = 'data & analytics'
    }

    if (!acc[uiCategory]) {
      acc[uiCategory] = []
    }
    
    if (skill.name) {
      acc[uiCategory].push(skill.name)
    }
    return acc
  }, {} as Record<string, string[]>)

  const categoryIcons: Record<string, string> = {
    'frontend development': '</>',
    'backend & database': '⚙️',
    'programming fundamentals': '▲',
    'data & analytics': '📊',
    'tools & others': '✕',
    'frontend': '</>',
    'backend': '⚙️',
    'database': '💾',
    'tools': '⚒️',
  }

  const categoryDescriptions: Record<string, string> = {
    'frontend development': 'Web UI & Frameworks',
    'backend & database': 'Server & Data Layer',
    'programming fundamentals': 'Core Programming',
    'data & analytics': 'Data Science',
    'tools & others': 'Development Tools',
    'frontend': 'Web UI & Frameworks',
    'backend': 'Server & Data Layer',
    'database': 'Database Systems',
    'tools': 'Development Tools',
  }

  return (
    <section id="skills" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-4">My Skills</h2>
          <p className="text-gray-400 text-lg">Technologies and tools I work with</p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-400">Loading skills...</div>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6"
          >
            {Object.entries(groupedSkills).length > 0 ? (
              Object.entries(groupedSkills).map(([category, items]) => (
                <motion.div
                  key={category}
                  variants={itemVariants}
                  whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(59, 130, 246, 0.2)' }}
                  className="group relative p-6 rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl hover:border-white/20 transition-all"
                >
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                  <div className="relative z-10 space-y-4">
                    <div className="text-3xl">{categoryIcons[category.toLowerCase()] || '⚡'}</div>
                    <div>
                      <h3 className="text-lg font-bold text-white capitalize mb-1">
                        {category === 'frontend development' && 'Frontend Development'}
                        {category === 'backend' && 'Backend & Database'}
                        {category === 'database' && 'Backend & Database'}
                        {category === 'programming fundamentals' && 'Programming'}
                        {category === 'data & analytics' && 'Data & Analytics'}
                        {category === 'tools' && 'Tools & Others'}
                        {category === 'tools & others' && 'Tools & Others'}
                        {category === 'frontend' && 'Frontend Development'}
                        {!['frontend development', 'backend', 'database', 'programming fundamentals', 'data & analytics', 'tools', 'tools & others', 'frontend'].includes(category) && category}
                      </h3>
                      <p className="text-xs text-gray-500">{categoryDescriptions[category.toLowerCase()] || 'Technical Skills'}</p>
                    </div>
                    <div className="space-y-2 pt-2">
                      {items.slice(0, 5).map((skill, i) => (
                        <p key={i} className="text-sm text-gray-300">{skill}</p>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-400 py-8">
                No skills data available yet
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  )
}