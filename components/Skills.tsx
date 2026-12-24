'use client'

import { useEffect, useState, useMemo } from 'react'
import { BarChart3, Code2, Database, Layers, Server, Wrench } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { parseSkillsCollection, type SkillItem } from '@/lib/portfolio-data'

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
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsubscribe = db.subscribe(
      'skills',
      (data) => {
        window.clearTimeout(safetyTimer)
        setSkills(parseSkillsCollection(data))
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

    const priorityOrder = [
      'frontend',
      'backend',
      'database',
      'tools',
      'programming',
      'analytics',
      'other',
    ]
    return Object.values(grouped).sort((a, b) => {
      const ia = priorityOrder.indexOf(a.key)
      const ib = priorityOrder.indexOf(b.key)
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    })
  }, [filteredSkills, activeFilter])

  return (
    <section id="skills" className="bg-[#090909] py-20 lg:py-24 border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <p className="text-xs font-mono uppercase tracking-widest text-[#FFD600]">
                  Technical Capabilities
                </p>
                <span
                  aria-hidden="true"
                  className="h-px w-16 bg-gradient-to-r from-[#FFD600]/75 to-transparent"
                />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Skills &amp; <span className="text-[#FFD600]">Technologies</span>
              </h2>
              <p className="text-base text-[#A3A3A3] max-w-xl">
                Verified skills published from your portfolio Admin CMS.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:shrink-0">
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.id
                return (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => setActiveFilter(option.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] ${
                      isActive
                        ? 'bg-[#FFD600] text-[#090909] shadow-[0_0_18px_rgba(255,214,0,0.28)]'
                        : 'bg-[#141414] border border-white/10 text-[#A3A3A3] hover:border-[#FFD600]/45 hover:text-[#FFD600]'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#A3A3A3]">Loading skills...</div>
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
                      className="p-6 sm:p-7 rounded-2xl border border-white/10 bg-[#121212] yellow-card-interactive space-y-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span className="w-10 h-10 rounded-xl bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                            {renderCategoryIcon(group.key)}
                          </span>
                          <div>
                            <h3 className="text-lg font-bold text-white">{group.title}</h3>
                            <p className="text-xs text-[#A3A3A3]">{group.description}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#FFD600] bg-[#FFD600]/10 border border-[#FFD600]/25 px-2.5 py-1 rounded-full shrink-0">
                          {group.items.length}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                        {group.items.map((skill, idx) => (
                          <span
                            key={`${skill}-${idx}`}
                            className="px-3.5 py-1.5 rounded-xl border border-white/10 bg-[#1B1B1B] text-sm font-medium text-[#F5F5F5] hover:border-[#FFD600]/40 hover:text-[#FFD600] transition-colors"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="col-span-full p-8 rounded-2xl border border-white/10 bg-[#121212] text-center text-sm text-[#A3A3A3]">
                  {skills.length === 0
                    ? 'No skills published yet.'
                    : 'No skills found for this category.'}
                </div>
              )}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
