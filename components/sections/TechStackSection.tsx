'use client'

import { useEffect, useMemo, useState } from 'react'
import { db } from '@/lib/firebase-db'
import {
  parseTechStackList,
  SKILL_LEVELS,
  TECH_STACK_CATEGORIES,
  TECH_STACK_STATUSES,
  type TechStackCategory,
  type TechStackEntry,
} from '@/lib/growth-data'
import { Cpu, Database, ExternalLink, Globe, Search, Server } from 'lucide-react'

function getCategoryIcon(cat: TechStackCategory) {
  switch (cat) {
    case 'frontend':
      return <Globe className="w-4 h-4 text-[#6C3BFF]" aria-hidden="true" />
    case 'backend':
      return <Server className="w-4 h-4 text-[#6C3BFF]" aria-hidden="true" />
    case 'database':
      return <Database className="w-4 h-4 text-[#6C3BFF]" aria-hidden="true" />
    case 'cs_fundamentals':
      return <Cpu className="w-4 h-4 text-[#6C3BFF]" aria-hidden="true" />
  }
}

function getCategoryLabel(cat: TechStackCategory) {
  return TECH_STACK_CATEGORIES.find((c) => c.id === cat)?.label ?? cat
}

export default function TechStackSection() {
  const [items, setItems] = useState<TechStackEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [levelFilter, setLevelFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsub = db.subscribe(
      'techStack',
      (raw) => {
        window.clearTimeout(safetyTimer)
        setItems(parseTechStackList(raw))
        setLoading(false)
      },
      {
        onError: () => {
          window.clearTimeout(safetyTimer)
          setLoading(false)
        },
      }
    )
    if (!unsub) {
      window.clearTimeout(safetyTimer)
      const timer = window.setTimeout(() => setLoading(false), 0)
      return () => window.clearTimeout(timer)
    }
    return () => {
      window.clearTimeout(safetyTimer)
      if (unsub) unsub()
    }
  }, [])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false
      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [items, categoryFilter, statusFilter, levelFilter, searchQuery])

  const resetFilters = () => {
    setCategoryFilter('ALL')
    setStatusFilter('ALL')
    setLevelFilter('ALL')
    setSearchQuery('')
  }

  return (
    <section id="tech-stack" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
            Engineering Foundations
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            Tech Stack &amp; Core Fundamentals
          </h2>
          <p className="text-base text-[#666666]">
            Filter across Frontend Development, Backend Development, Database systems, and Computer
            Science Fundamentals by real proficiency level and learning stage.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-[#6C3BFF] text-white'
                : 'bg-white border border-[#EAEAEA] text-[#666666] hover:text-[#111111]'
            }`}
          >
            All Categories
          </button>
          {TECH_STACK_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#6C3BFF] text-white'
                    : 'bg-white border border-[#EAEAEA] text-[#666666] hover:text-[#111111]'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Advanced Secondary Filters */}
        <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search technologies..."
              aria-label="Search tech stack"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#EAEAEA] bg-white text-[#111111] placeholder:text-[#888888]"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter by skill level"
            className="w-full px-3 py-2 text-sm rounded-xl border border-[#EAEAEA] bg-white text-[#111111]"
          >
            <option value="ALL">All Skill Levels</option>
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by learning status"
            className="w-full px-3 py-2 text-sm rounded-xl border border-[#EAEAEA] bg-white text-[#111111]"
          >
            <option value="ALL">All Learning Statuses</option>
            {TECH_STACK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl border border-[#EAEAEA] bg-white hover:bg-[#F5F5F7] text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-[#666666]">Loading tech stack...</div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-8 text-center">
            <p className="text-sm text-[#666666]">
              {items.length === 0
                ? 'No public tech stack items configured yet.'
                : 'No technologies match the active filters.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#EAEAEA] bg-white p-5 flex flex-col justify-between hover:border-[#6C3BFF]/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-[#F1EDFF] flex items-center justify-center shrink-0">
                        {getCategoryIcon(item.category)}
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-[#111111]">{item.name}</h3>
                        <p className="text-xs text-[#666666]">{getCategoryLabel(item.category)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                      {item.level}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAFAFA] border border-[#EAEAEA] text-[#444444] text-xs font-medium">
                      {item.status}
                    </span>
                  </div>

                  {item.description && (
                    <p className="text-sm text-[#666666] leading-relaxed">{item.description}</p>
                  )}
                </div>

                {item.resources.length > 0 && (
                  <div className="pt-4 mt-4 border-t border-[#EAEAEA] flex flex-wrap gap-3">
                    {item.resources.map((res, idx) => (
                      <a
                        key={`${res.url}-${idx}`}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C3BFF] hover:underline"
                      >
                        {res.title}
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
