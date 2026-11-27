'use client'

import { useEffect, useState, useMemo } from 'react'
import { BarChart3, Code2, Database, Layers, Server, Wrench } from 'lucide-react'
import { db } from '@/lib/firebase-db'
import { parseSkillsCollection, type SkillItem } from '@/lib/portfolio-data'

const DEMO_SKILLS: SkillItem[] = [
  { id: '1', name: 'React', category: 'frontend' },
  { id: '2', name: 'Next.js', category: 'frontend' },
  { id: '3', name: 'TypeScript', category: 'frontend' },
  { id: '4', name: 'Tailwind CSS', category: 'frontend' },
  { id: '5', name: 'Node.js', category: 'backend' },
  { id: '6', name: 'Firebase', category: 'backend' },
  { id: '7', name: 'PostgreSQL', category: 'database' },
  { id: '8', name: 'MongoDB', category: 'database' },
  { id: '9', name: 'Git', category: 'tools' },
  { id: '10', name: 'Docker', category: 'tools' },
]

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Skills' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'fullstack', label: 'Full Stack' },
  { id: 'database', label: 'Databases' },
  { id: 'tools', label: 'Tools' },
]

function renderCategoryIcon(groupKey: string) {
  switch (groupKey) {
    case 'frontend':
      return <Code2 className="w-5 h-5" aria-hidden="true" />
    case 'backend':
      return <Server className="w-5 h-5" aria-hidden="true" />
    case 'database':
      return <Database className="w-5 h-5" aria-hidden="true" />
    case 'tools':
      return <Wrench className="w-5 h-5" aria-hidden="true" />
    case 'analytics':
      return <BarChart3 className="w-5 h-5" aria-hidden="true" />
    default:
      return <Layers className="w-5 h-5" aria-hidden="true" />
  }
}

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
        default:
          return cat === activeFilter
      }
    })
  }, [skills, activeFilter])

  const displayGroups = useMemo(() => {
    if (activeFilter !== 'all' && activeFilter !== 'fullstack') {
      const selectedOption = FILTER_OPTIONS.find((o) => o.id === activeFilter)
      const groupLabel = selectedOption ? selectedOption.label : 'Filtered Skills'
      return [
        {
          key: activeFilter,
          title: groupLabel,
          description: `Core skills in ${groupLabel.toLowerCase()}`,
          items: filteredSkills.map((s) => s.name).filter(Boolean),
        },
      ]
    }

    const grouped = filteredSkills.reduce((acc, skill) => {
      const rawCategory = (skill.category || 'other').toLowerCase().trim()

      let groupKey = 'other'
      let title = 'Other Technologies'
      let description = 'Technical competencies'

      if (rawCategory === 'frontend' || rawCategory === 'frontend development') {
        groupKey = 'frontend'
        title = 'Frontend Development'
        description = 'UI frameworks, styling & client architecture'
      } else if (rawCategory === 'backend' || rawCategory === 'backend & database') {
        groupKey = 'backend'
        title = 'Backend Systems'
        description = 'APIs, auth & server runtime'
      } else if (rawCategory === 'database') {
        groupKey = 'database'
        title = 'Databases'
        description = 'Relational & NoSQL data storage'
      } else if (rawCategory === 'tools' || rawCategory === 'tools & others') {
        groupKey = 'tools'
        title = 'Tools & Workflow'
        description = 'Version control, containers & tooling'
      } else if (rawCategory === 'programming' || rawCategory === 'programming fundamentals') {
        groupKey = 'programming'
        title = 'Core Fundamentals'
        description = 'Languages & problem solving'
      } else if (rawCategory === 'data & analytics') {
        groupKey = 'analytics'
        title = 'Data Analytics'
        description = 'Data analysis & visualization'
      }

      if (!acc[groupKey]) {
        acc[groupKey] = { key: groupKey, title, description, items: [] }
      }

      if (skill.name) {
        acc[groupKey].items.push(skill.name)
      }
      return acc
    }, {} as Record<string, { key: string; title: string; description: string; items: string[] }>)

    // Prioritize Frontend Development first
    const priorityOrder = ['frontend', 'backend', 'database', 'tools', 'programming', 'analytics', 'other']
    return Object.values(grouped).sort((a, b) => {
      const ia = priorityOrder.indexOf(a.key)
      const ib = priorityOrder.indexOf(b.key)
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    })
  }, [filteredSkills, activeFilter])

  return (
    <section id="skills" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
              Technical Stack
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              Skills &amp; Technologies
            </h2>
            <p className="text-base text-[#666666] max-w-xl">
              Technologies and tools I work with across frontend and full-stack development.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 lg:shrink-0">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id
              return (
                <button
                  type="button"
                  key={option.id}
                  onClick={() => setActiveFilter(option.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] ${
                    isActive
                      ? 'bg-[#6C3BFF] text-white'
                      : 'bg-white border border-[#EAEAEA] text-[#666666] hover:bg-[#F1EDFF] hover:text-[#6C3BFF]'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="py-12 text-center text-sm text-[#666666]">
            Loading skills...
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              activeFilter !== 'all' && activeFilter !== 'fullstack'
                ? 'grid-cols-1 max-w-2xl'
                : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {displayGroups.some((g) => g.items.length > 0) ? (
              displayGroups.map((group) => {
                if (group.items.length === 0) return null
                return (
                  <div
                    key={group.key}
                    className="p-6 sm:p-7 rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] space-y-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-10 h-10 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] inline-flex items-center justify-center shrink-0">
                          {renderCategoryIcon(group.key)}
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-[#111111]">
                            {group.title}
                          </h3>
                          <p className="text-xs text-[#666666]">{group.description}</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[#6C3BFF] bg-[#F1EDFF] px-2.5 py-1 rounded-full shrink-0">
                        {group.items.length}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EAEAEA]">
                      {group.items.map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="px-3.5 py-1.5 rounded-lg border border-[#EAEAEA] bg-[#F7F7F9] text-sm font-medium text-[#111111]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="col-span-full p-8 rounded-2xl border border-[#EAEAEA] bg-white text-center text-sm text-[#666666]">
                No skills found for this category.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
