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
    <section id="skills" className="bg-[#0A0B0F] py-20 lg:py-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
                Technical Capabilities
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Skills &amp; Technologies
              </h2>
              <p className="text-base text-[#9CA3AF] max-w-xl">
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
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4FF39] ${
                      isActive
                        ? 'bg-[#B4FF39] text-[#0A0B0F]'
                        : 'bg-[#12141C] border border-white/10 text-[#9CA3AF] hover:border-[#B4FF39]/40 hover:text-[#B4FF39]'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#9CA3AF]">Loading skills...</div>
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
                      className="p-6 sm:p-7 rounded-2xl border border-white/10 bg-[#12141C] hover:border-[#B4FF39]/35 transition-colors space-y-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span className="w-10 h-10 rounded-xl bg-[#B4FF39]/10 text-[#B4FF39] inline-flex items-center justify-center shrink-0">
                            {renderCategoryIcon(group.key)}
                          </span>
                          <div>
                            <h3 className="text-lg font-bold text-white">{group.title}</h3>
                            <p className="text-xs text-[#9CA3AF]">{group.description}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#B4FF39] bg-[#B4FF39]/10 px-2.5 py-1 rounded-full shrink-0">
                          {group.items.length}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                        {group.items.map((skill, idx) => (
                          <span
                            key={`${skill}-${idx}`}
                            className="px-3.5 py-1.5 rounded-lg border border-white/10 bg-[#181B25] text-sm font-medium text-[#F5F7FA]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="col-span-full p-8 rounded-2xl border border-white/10 bg-[#12141C] text-center text-sm text-[#9CA3AF]">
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
