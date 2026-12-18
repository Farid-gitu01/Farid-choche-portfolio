'use client'

import { useEffect, useMemo, useState } from 'react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { parseProgressList, type ProgressEntry } from '@/lib/growth-data'
import { CheckCircle2, Clock, Target, TrendingUp } from 'lucide-react'

const STATUS_FILTERS = ['ALL', 'Learning', 'In Progress', 'Practicing', 'Completed'] as const

export default function MyProgressSection() {
  const [items, setItems] = useState<ProgressEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsub = db.subscribe(
      'publicProgress',
      (raw) => {
        window.clearTimeout(safetyTimer)
        setItems(parseProgressList(raw))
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

  const stats = useMemo(() => {
    const total = items.length
    const completed = items.filter((i) => i.status === 'Completed').length
    const active = items.filter(
      (i) => i.status === 'Learning' || i.status === 'In Progress' || i.status === 'Practicing'
    ).length
    const overallPct =
      total > 0 ? Math.round(items.reduce((sum, i) => sum + i.progressPct, 0) / total) : 0
    const activeTechs = Array.from(
      new Set(items.filter((i) => i.status !== 'Completed' && i.technology).map((i) => i.technology))
    )
    return { total, completed, active, overallPct, activeTechs }
  }, [items])

  const filteredItems = useMemo(() => {
    if (statusFilter === 'ALL') return items
    return items.filter((item) => item.status === statusFilter)
  }, [items, statusFilter])

  return (
    <section id="progress" className="bg-[#0A0B0F] py-20 lg:py-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
                Continuous Growth
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Learning Progress
              </h2>
              <p className="text-base text-[#9CA3AF]">
                Technologies I am actively studying, structured practice goals, and published
                milestones.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="rounded-2xl border border-white/10 bg-[#12141C] p-5">
              <div className="flex items-center justify-between text-[#B4FF39] mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">Goals Tracked</span>
                <Target className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#12141C] p-5">
              <div className="flex items-center justify-between text-[#B4FF39] mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">In Focus</span>
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#12141C] p-5">
              <div className="flex items-center justify-between text-emerald-400 mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">Completed</span>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-white">{stats.completed}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#12141C] p-5">
              <div className="flex items-center justify-between text-[#B4FF39] mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">
                  Overall Progress
                </span>
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-white mb-2">{stats.overallPct}%</p>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#B4FF39] transition-all duration-300"
                  style={{ width: `${stats.overallPct}%` }}
                />
              </div>
            </div>
          </div>

          {stats.activeTechs.length > 0 && (
            <div className="mb-8 rounded-2xl border border-[#B4FF39]/25 bg-[#B4FF39]/5 p-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#B4FF39] mr-2">
                Currently Learning:
              </span>
              {stats.activeTechs.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full bg-[#12141C] border border-white/10 text-xs font-medium text-white"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {items.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B4FF39] text-[#0A0B0F]'
                        : 'bg-[#12141C] border border-white/10 text-[#9CA3AF] hover:border-[#B4FF39]/40 hover:text-white'
                    }`}
                  >
                    {st === 'ALL' ? 'All Updates' : st}
                  </button>
                )
              })}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-sm text-[#9CA3AF]">
              Loading progress milestones...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#12141C] p-8 text-center">
              <p className="text-sm text-[#9CA3AF]">
                {items.length === 0
                  ? 'No public learning milestones published yet.'
                  : 'No milestones match the selected status filter.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#12141C] p-6 flex flex-col justify-between hover:border-[#B4FF39]/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#B4FF39]/10 text-[#B4FF39] text-xs font-mono font-semibold">
                        {item.technology}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#181B25] border border-white/10 text-[#D1D5DB] text-xs font-medium">
                        {item.skillLevel}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0A0B0F] border border-white/10 text-[#9CA3AF] text-xs">
                        {item.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white">{item.taskTitle}</h3>
                      {item.category && (
                        <p className="text-xs text-[#9CA3AF] mt-0.5">
                          {item.category} · {item.difficulty}
                        </p>
                      )}
                    </div>

                    {item.description && (
                      <p className="text-sm text-[#9CA3AF] leading-relaxed">{item.description}</p>
                    )}

                    {item.toUnderstand && (
                      <p className="text-xs text-[#D1D5DB] bg-[#181B25] border border-white/10 rounded-xl p-3">
                        <span className="font-semibold text-[#B4FF39]">Core focus: </span>
                        {item.toUnderstand}
                      </p>
                    )}

                    {item.learningObjectives.length > 0 && (
                      <ul className="space-y-1 pt-1">
                        {item.learningObjectives.slice(0, 3).map((obj, idx) => (
                          <li key={idx} className="text-xs text-[#9CA3AF] flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#B4FF39] mt-1.5 shrink-0" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-5 mt-5 border-t border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#9CA3AF]">
                        {item.targetDate ? `Target: ${item.targetDate}` : 'Ongoing milestone'}
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {item.progressPct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#B4FF39] transition-all duration-300"
                        style={{ width: `${item.progressPct}%` }}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
