'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion, Variants, AnimatePresence } from 'framer-motion'
import { db } from '@/lib/firebase-db'
import { parseSkillsCollection, type SkillItem } from '@/lib/portfolio-data'

const DEMO_SKILLS: SkillItem[] = [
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

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Skills' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'fullstack', label: 'Full Stack' },
  { id: 'database', label: 'Databases' },
  { id: 'tools', label: 'Tools' },
  { id: 'digitalmarketing', label: 'Digital Marketing' },
  { id: 'dataentry', label: 'Data Entry' },
]

export default function Skills() {
  const [skills, setSkills] = useState<SkillItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    const unsubscribe = db.subscribe('skills', (data) => {
      const parsed = parseSkillsCollection(data)
      if (parsed.length > 0) {
        setSkills(parsed)
      } else {
        setSkills(DEMO_SKILLS)
      }
      setLoading(false)
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  // Filter skills according to domain mapping rules before grouping
  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      if (activeFilter === 'all') return true
      const cat = (skill.category || '').toLowerCase().trim()

      switch (activeFilter) {
        case 'frontend':
          return cat === 'frontend' || cat === 'frontend development'
        case 'backend':
          return cat === 'backend'
        case 'fullstack':
          return (
            cat === 'frontend' ||
            cat === 'frontend development' ||
            cat === 'backend' ||
            cat === 'database' ||
            cat === 'backend & database'
          )
        case 'database':
          return cat === 'database'
        case 'tools':
          return cat === 'tools' || cat === 'tools & others'
        case 'digitalmarketing':
          return cat === 'digitalmarketing' || cat === 'socialmedia' || cat === 'digital marketing'
        case 'dataentry':
          return cat === 'dataentry' || cat === 'data entry'
        default:
          return cat === activeFilter
      }
    })
  }, [skills, activeFilter])

  // Group skills intelligently based on the active filtration layout context
  const displayGroups = useMemo(() => {
    // If a granular specific filter is chosen, collect everything inside one contextual semantic category card
    if (activeFilter !== 'all' && activeFilter !== 'fullstack') {
      const selectedOption = FILTER_OPTIONS.find(o => o.id === activeFilter)
      const groupLabel = selectedOption ? selectedOption.label : 'Filtered Skills'
      return {
        [activeFilter]: {
          title: groupLabel,
          icon: activeFilter === 'frontend' ? '</>' : activeFilter === 'backend' ? '⚙️' : activeFilter === 'database' ? '💾' : activeFilter === 'tools' ? '⚒️' : activeFilter === 'digitalmarketing' ? '📊' : '📝',
          description: `Custom curated entries under ${groupLabel}`,
          items: filteredSkills.map(s => s.name).filter(Boolean)
        }
      }
    }

    // Default multi-categorical breakdown for "All Skills" and "Full Stack" views
    return filteredSkills.reduce((acc, skill) => {
      const rawCategory = (skill.category || 'other').toLowerCase().trim()

      let groupKey = 'other technical categories'
      let title = 'Other Technologies'
      let icon = '⚡'
      let description = 'Technical Competencies'

      if (rawCategory === 'frontend' || rawCategory === 'frontend development') {
        groupKey = 'frontend'
        title = 'Frontend Development'
        icon = '</>'
        description = 'Web UI & Frameworks'
      } else if (rawCategory === 'backend' || rawCategory === 'backend & database') {
        groupKey = 'backend'
        title = 'Backend Systems'
        icon = '⚙️'
        description = 'Server & Microservices'
      } else if (rawCategory === 'database') {
        groupKey = 'database'
        title = 'Database Architecture'
        icon = '💾'
        description = 'Storage & Data Layers'
      } else if (rawCategory === 'tools' || rawCategory === 'tools & others') {
        groupKey = 'tools'
        title = 'Tools & Deployment'
        icon = '⚒️'
        description = 'Development Ecosystem'
      } else if (rawCategory === 'programming' || rawCategory === 'programming fundamentals') {
        groupKey = 'programming'
        title = 'Core Fundamentals'
        icon = '▲'
        description = 'Algorithms & Theory'
      } else if (rawCategory === 'data & analytics') {
        groupKey = 'analytics'
        title = 'Data Analytics'
        icon = '📊'
        description = 'Data Science & Metrics'
      } else if (rawCategory === 'digitalmarketing' || rawCategory === 'socialmedia' || rawCategory === 'digital marketing') {
        groupKey = 'digitalmarketing'
        title = 'Digital Marketing'
        icon = '📈'
        description = 'Growth & SEO'
      } else if (rawCategory === 'dataentry' || rawCategory === 'data entry') {
        groupKey = 'dataentry'
        title = 'Data Administration'
        icon = '📝'
        description = 'Management & Operations'
      }

      if (!acc[groupKey]) {
        acc[groupKey] = { title, icon, description, items: [] }
      }

      if (skill.name) {
        acc[groupKey].items.push(skill.name)
      }
      return acc
    }, {} as Record<string, { title: string; icon: string; description: string; items: string[] }>)
  }, [filteredSkills, activeFilter])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: 'spring', stiffness: 260, damping: 25 },
    },
  }

  return (
    <section id="skills" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">Technical Portfolio</h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">Verified technologies, architectures, and systems I manage.</p>
        </motion.div>

        {/* Minimalist Asymmetric Premium Filter Navigation */}
        <div className="flex justify-center mb-16">
          <div className="p-1 rounded-xl border border-white/5 bg-zinc-900/60 backdrop-blur-xl shadow-2xl flex flex-wrap gap-1 items-center max-w-full justify-center">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id
              return (
                <button
                  key={option.id}
                  onClick={() => setActiveFilter(option.id)}
                  className={`relative px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 select-none tracking-wide uppercase ${
                    isActive
                      ? 'text-white font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="premiumFilterGlance"
                      className="absolute inset-0 bg-white/10 rounded-lg border border-white/10"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Dynamic Display Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="relative w-10 h-10 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className={`grid gap-6 ${
                activeFilter !== 'all' && activeFilter !== 'fullstack'
                  ? 'grid-cols-1 max-w-2xl mx-auto'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {Object.entries(displayGroups).length > 0 ? (
                Object.entries(displayGroups).map(([key, value]) => {
                  if (value.items.length === 0) return null
                  return (
                    <motion.div
                      key={key}
                      variants={itemVariants}
                      whileHover={{ y: -5, borderColor: 'rgba(255,255,255,0.15)' }}
                      className="group relative p-8 rounded-2xl border border-white/[0.06] bg-zinc-950/40 backdrop-blur-md hover:shadow-2xl transition-all duration-300"
                    >
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                      
                      <div className="relative z-10 space-y-6">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl p-2.5 rounded-xl bg-white/[0.03] border border-white/5 font-mono text-white">
                            {value.icon}
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 bg-zinc-900/80 px-2.5 py-1 rounded-full border border-white/5">
                            {value.items.length} {value.items.length === 1 ? 'Item' : 'Items'}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-white tracking-tight mb-1">
                            {value.title}
                          </h3>
                          <p className="text-xs text-zinc-500 font-medium">{value.description}</p>
                        </div>

                        {/* Interactive items grid inside the card */}
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                          {value.items.map((skill, i) => (
                            <div 
                              key={i} 
                              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.01] border border-white/[0.03] group-hover:border-white/[0.05] transition-colors"
                            >
                              <div className="w-1 h-1 rounded-full bg-blue-500/80 shadow-[0_0_8px_rgba(59,130,246,1)]" />
                              <p className="text-sm text-zinc-300 font-medium truncate">{skill}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )
                })
              ) : (
                <div className="col-span-full text-center text-zinc-500 py-16 bg-zinc-900/20 border border-white/5 rounded-2xl backdrop-blur-md font-medium text-sm">
                  No registered operational parameters found for this sequence.
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  )
}