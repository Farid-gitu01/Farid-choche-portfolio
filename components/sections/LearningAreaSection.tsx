'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/firebase-db'
import { parsePublicLearningPathsList, type PublicLearningPath } from '@/lib/growth-data'
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Circle, ExternalLink } from 'lucide-react'

export default function LearningAreaSection() {
  const [paths, setPaths] = useState<PublicLearningPath[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsub = db.subscribe(
      'publicLearningPaths',
      (raw) => {
        window.clearTimeout(safetyTimer)
        setPaths(parsePublicLearningPathsList(raw))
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

  return (
    <section id="learning-area" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
            Structured Roadmaps
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            Learning Area
          </h2>
          <p className="text-base text-[#666666]">
            Modular learning paths with verified topic progress, core objectives, and curated
            technical study resources.
          </p>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-[#666666]">
            Loading learning roadmaps...
          </div>
        ) : paths.length === 0 ? (
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-8 text-center">
            <p className="text-sm text-[#666666]">
              No public learning roadmaps have been published yet.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {paths.map((path) => {
              const isOpen = expandedId === path.id
              return (
                <article
                  key={path.id}
                  className="rounded-2xl border border-[#EAEAEA] bg-white overflow-hidden"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            {path.difficulty}
                          </span>
                          {path.targetDate && (
                            <span className="text-xs text-[#666666]">
                              Target: {path.targetDate}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-[#111111]">{path.subject}</h3>
                        {path.description && (
                          <p className="text-sm text-[#666666] leading-relaxed">
                            {path.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-sm font-bold text-[#111111]">
                          {path.completedTopics}/{path.totalTopics} topics ({path.progressPct}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : path.id)}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] hover:bg-white text-xs font-semibold text-[#111111] cursor-pointer"
                        >
                          {isOpen ? (
                            <>
                              Hide Modules
                              <ChevronUp className="w-4 h-4" aria-hidden="true" />
                            </>
                          ) : (
                            <>
                              Explore Curriculum
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
                      <div
                        className="h-full bg-[#6C3BFF] transition-all duration-300"
                        style={{ width: `${path.progressPct}%` }}
                      />
                    </div>

                    {path.objectives.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {path.objectives.map((obj, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 rounded-full bg-[#FAFAFA] border border-[#EAEAEA] text-xs text-[#444444]"
                          >
                            {obj}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {isOpen && path.modules.length > 0 && (
                    <div className="border-t border-[#EAEAEA] bg-[#FAFAFA] p-6 space-y-4">
                      {path.modules.map((mod, mIdx) => (
                        <div
                          key={mod.id}
                          className="rounded-xl border border-[#EAEAEA] bg-white p-4 space-y-3"
                        >
                          <h4 className="text-sm font-bold text-[#111111]">
                            Module {mIdx + 1}: {mod.title}
                          </h4>
                          {mod.topics.length === 0 ? (
                            <p className="text-xs text-[#666666]">No topics listed yet.</p>
                          ) : (
                            <div className="space-y-2.5">
                              {mod.topics.map((topic) => (
                                <div
                                  key={topic.id}
                                  className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                >
                                  <div className="flex items-start gap-2.5">
                                    {topic.completed ? (
                                      <CheckCircle2
                                        className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Circle
                                        className="w-4 h-4 text-[#666666] mt-0.5 shrink-0"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <div>
                                      <p className="text-sm font-medium text-[#111111]">
                                        {topic.title}
                                      </p>
                                      {topic.tasksTotal > 0 && (
                                        <p className="text-xs text-[#666666]">
                                          Tasks: {topic.tasksCompleted}/{topic.tasksTotal}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {topic.resources.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {topic.resources.map((res) => (
                                        <a
                                          key={res.id}
                                          href={res.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#EAEAEA] text-xs font-medium text-[#6C3BFF] hover:underline"
                                        >
                                          {res.title}
                                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                        </a>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
