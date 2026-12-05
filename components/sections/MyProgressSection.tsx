'use client'

import { useEffect, useMemo, useState } from 'react'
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
      new Set(
        items
          .filter((i) => i.status !== 'Completed' && i.technology)
          .map((i) => i.technology)
      )
    )
    return { total, completed, active, overallPct, activeTechs }
  }, [items])

  const filteredItems = useMemo(() => {
    if (statusFilter === 'ALL') return items
    return items.filter((item) => item.status === statusFilter)
  }, [items, statusFilter])

  return (
    <section id="progress" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
              Continuous Growth
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              Learning Progress
            </h2>
            <p className="text-base text-[#666666]">
              Technologies I am actively studying, structured practice goals, and verified
              milestones.
            </p>
          </div>
        </div>

        {/* Summary Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-5">
            <div className="flex items-center justify-between text-[#6C3BFF] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Goals Tracked</span>
              <Target className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#111111]">{stats.total}</p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-5">
            <div className="flex items-center justify-between text-[#6C3BFF] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">In Focus</span>
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#111111]">{stats.active}</p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-5">
            <div className="flex items-center justify-between text-emerald-600 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#111111]">{stats.completed}</p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-5">
            <div className="flex items-center justify-between text-[#6C3BFF] mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Overall Progress</span>
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#111111] mb-2">{stats.overallPct}%</p>
            <div className="w-full h-1.5 rounded-full bg-[#EAEAEA] overflow-hidden">
              <div
                className="h-full bg-[#6C3BFF] transition-all duration-300"
                style={{ width: `${stats.overallPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Active Technologies Banner */}
        {stats.activeTechs.length > 0 && (
          <div className="mb-8 rounded-2xl border border-[#EAEAEA] bg-[#FAF8FF] p-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6C3BFF] mr-2">
              Currently Learning:
            </span>
            {stats.activeTechs.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full bg-white border border-[#EAEAEA] text-xs font-medium text-[#111111]"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Filter Pills */}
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
                      ? 'bg-[#6C3BFF] text-white'
                      : 'bg-white border border-[#EAEAEA] text-[#666666] hover:border-[#6C3BFF]/40 hover:text-[#111111]'
                  }`}
                >
                  {st === 'ALL' ? 'All Updates' : st}
                </button>
              )
            })}
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center text-sm text-[#666666]">
            Loading progress milestones...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-8 text-center">
            <p className="text-sm text-[#666666]">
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
                className="rounded-2xl border border-[#EAEAEA] bg-white p-6 flex flex-col justify-between hover:border-[#6C3BFF]/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                      {item.technology}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAFAFA] border border-[#EAEAEA] text-[#444444] text-xs font-medium">
                      {item.skillLevel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#EAEAEA] text-[#666666] text-xs">
                      {item.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">{item.taskTitle}</h3>
                    {item.category && (
                      <p className="text-xs text-[#666666] mt-0.5">
                        {item.category} · {item.difficulty}
                      </p>
                    )}
                  </div>

                  {item.description && (
                    <p className="text-sm text-[#666666] leading-relaxed">{item.description}</p>
                  )}

                  {item.toUnderstand && (
                    <p className="text-xs text-[#444444] bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl p-3">
                      <span className="font-semibold text-[#111111]">Core focus: </span>
                      {item.toUnderstand}
                    </p>
                  )}

                  {item.learningObjectives.length > 0 && (
                    <ul className="space-y-1 pt-1">
                      {item.learningObjectives.slice(0, 3).map((obj, idx) => (
                        <li key={idx} className="text-xs text-[#666666] flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6C3BFF] mt-1.5 shrink-0" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-5 mt-5 border-t border-[#EAEAEA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#666666]">
                      {item.targetDate ? `Target: ${item.targetDate}` : 'Ongoing milestone'}
                    </span>
                    <span className="font-semibold text-[#111111]">{item.progressPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
                    <div
                      className="h-full bg-[#6C3BFF] transition-all duration-300"
                      style={{ width: `${item.progressPct}%` }}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
