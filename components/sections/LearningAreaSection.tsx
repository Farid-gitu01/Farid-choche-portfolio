'use client'

import { useEffect, useState } from 'react'
import { Reveal } from '@/components/Reveal'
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
    <section id="learning-area" className="bg-[#0B0B0B] py-20 lg:py-24 border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="space-y-2 max-w-2xl mb-10">
            <div className="flex items-center gap-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#FFD600]">
                Structured Roadmaps
              </p>
              <span
                aria-hidden="true"
                className="h-px w-16 bg-gradient-to-r from-[#FFD600]/75 to-transparent"
              />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Learning <span className="text-[#FFD600]">Area</span>
            </h2>
            <p className="text-base text-[#A3A3A3]">
              Modular learning paths with verified topic progress, core objectives, and curated
              technical study resources.
            </p>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-[#A3A3A3]">
              Loading learning roadmaps...
            </div>
          ) : paths.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#121212] p-8 text-center">
              <p className="text-sm text-[#A3A3A3]">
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
                    className="rounded-2xl border border-white/10 bg-[#121212] overflow-hidden yellow-card-interactive"
                  >
                    <div className="p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD600]/10 border border-[#FFD600]/25 text-[#FFD600] text-xs font-mono font-semibold">
                              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                              {path.difficulty}
                            </span>
                            {path.targetDate && (
                              <span className="text-xs text-[#A3A3A3]">
                                Target: {path.targetDate}
                              </span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold text-white">{path.subject}</h3>
                          {path.description && (
                            <p className="text-sm text-[#A3A3A3] leading-relaxed">
                              {path.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className="text-sm font-mono font-bold text-[#FFD600]">
                            {path.completedTopics}/{path.totalTopics} topics ({path.progressPct}%)
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : path.id)}
                            aria-expanded={isOpen}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/10 bg-[#1B1B1B] hover:border-[#FFD600]/45 hover:text-[#FFD600] text-xs font-semibold text-white transition-colors cursor-pointer"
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

                      <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#FFD600] transition-all duration-300"
                          style={{ width: `${path.progressPct}%` }}
                        />
                      </div>

                      {path.objectives.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {path.objectives.map((obj, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-full bg-[#1B1B1B] border border-white/10 text-xs text-[#D4D4D8]"
                            >
                              {obj}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {isOpen && path.modules.length > 0 && (
                      <div className="border-t border-white/10 bg-[#0C0C0C] p-6 space-y-4">
                        {path.modules.map((mod, mIdx) => (
                          <div
                            key={mod.id}
                            className="rounded-xl border border-white/10 bg-[#121212] p-4 space-y-3"
                          >
                            <h4 className="text-sm font-bold text-white">
                              Module {mIdx + 1}: {mod.title}
                            </h4>
                            {mod.topics.length === 0 ? (
                              <p className="text-xs text-[#A3A3A3]">No topics listed yet.</p>
                            ) : (
                              <div className="space-y-2.5">
                                {mod.topics.map((topic) => (
                                  <div
                                    key={topic.id}
                                    className="rounded-lg border border-white/10 bg-[#1B1B1B] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                  >
                                    <div className="flex items-start gap-2.5">
                                      {topic.completed ? (
                                        <CheckCircle2
                                          className="w-4 h-4 text-[#FFD600] mt-0.5 shrink-0"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <Circle
                                          className="w-4 h-4 text-[#A3A3A3] mt-0.5 shrink-0"
                                          aria-hidden="true"
                                        />
                                      )}
                                      <div>
                                        <p className="text-sm font-medium text-white">
                                          {topic.title}
                                        </p>
                                        {topic.tasksTotal > 0 && (
                                          <p className="text-xs text-[#A3A3A3]">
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
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#090909] border border-white/10 text-xs font-medium text-[#FFD600] hover:underline"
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
        </Reveal>
      </div>
    </section>
  )
}
