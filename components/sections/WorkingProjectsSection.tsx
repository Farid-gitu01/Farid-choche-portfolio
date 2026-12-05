'use client'

import { useEffect, useMemo, useState } from 'react'
import { db } from '@/lib/firebase-db'
import {
  parseWorkingProjectsList,
  type WorkingProjectItem,
} from '@/lib/growth-data'
import { GitHubIcon } from '@/components/SocialIcons'
import { ExternalLink, Pause, Play, Sparkles } from 'lucide-react'

function buildLoopBase(list: WorkingProjectItem[]): WorkingProjectItem[] {
  if (list.length === 0) return []
  if (list.length === 1) return [...list, ...list, ...list, ...list]
  if (list.length === 2) return [...list, ...list]
  return list
}

function WorkingProjectCard({
  item,
  interactive,
}: {
  item: WorkingProjectItem
  interactive: boolean
}) {
  return (
    <article className="w-[290px] sm:w-[350px] shrink-0 rounded-2xl border border-[#EAEAEA] bg-white overflow-hidden flex flex-col justify-between hover:border-[#6C3BFF]/40 transition-colors">
      <div>
        {item.imageUrl ? (
          <div className="aspect-[16/9] w-full bg-[#F7F7F9] border-b border-[#EAEAEA] overflow-hidden">
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="h-24 w-full bg-[#FAF8FF] border-b border-[#EAEAEA] px-5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6C3BFF]">
              {item.category === 'landing_page' ? 'Landing Page' : 'Product / Service'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#EAEAEA] text-xs font-medium text-[#444444]">
              {item.status}
            </span>
          </div>
        )}

        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-base font-bold text-[#111111] leading-snug">{item.title}</h4>
            {item.featured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-[11px] font-semibold shrink-0">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                Featured
              </span>
            )}
          </div>

          {item.imageUrl && (
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAFAFA] border border-[#EAEAEA] text-xs font-medium text-[#444444]">
              {item.status}
            </span>
          )}

          {item.description && (
            <p className="text-sm text-[#666666] line-clamp-3 leading-relaxed">
              {item.description}
            </p>
          )}

          {item.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {item.technologies.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 rounded-md bg-[#FAFAFA] border border-[#EAEAEA] text-xs text-[#444444]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {(item.githubUrl || item.liveUrl) && (
        <div className="px-5 pb-5 pt-2 flex flex-wrap items-center gap-3 border-t border-[#EAEAEA]/70">
          {item.liveUrl && (
            <a
              href={item.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={interactive ? undefined : -1}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C3BFF] hover:text-[#592EE0]"
            >
              Live Demo
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          {item.githubUrl && (
            <a
              href={item.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={interactive ? undefined : -1}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] hover:text-[#111111]"
            >
              <GitHubIcon className="w-3.5 h-3.5" />
              GitHub
            </a>
          )}
        </div>
      )}
    </article>
  )
}

function MarqueeCategoryRow({
  title,
  subtitle,
  direction,
  items,
  paused,
  emptyLabel,
}: {
  title: string
  subtitle: string
  direction: 'ltr' | 'rtl'
  items: WorkingProjectItem[]
  paused: boolean
  emptyLabel: string
}) {
  const base = useMemo(() => buildLoopBase(items), [items])

  return (
    <div className="space-y-4">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-[#111111]">{title}</h3>
          <p className="text-xs sm:text-sm text-[#666666]">{subtitle}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#FAFAFA] border border-[#EAEAEA] text-xs font-medium text-[#666666]">
          {items.length} {items.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-6 text-sm text-[#666666]">
            {emptyLabel}
          </div>
        </div>
      ) : (
        <div className="marquee-container overflow-hidden py-1">
          <div
            className={`${direction === 'ltr' ? 'marquee-track-ltr' : 'marquee-track-rtl'}`}
            style={{
              animationPlayState: paused ? 'paused' : undefined,
            }}
          >
            {/* Primary track */}
            <div className="flex gap-5 pr-5">
              {base.map((item, idx) => (
                <WorkingProjectCard
                  key={`primary-${item.id}-${idx}`}
                  item={item}
                  interactive={idx < items.length}
                />
              ))}
            </div>
            {/* Duplicate track for seamless 50% CSS translation */}
            <div className="flex gap-5 pr-5" aria-hidden="true">
              {base.map((item, idx) => (
                <WorkingProjectCard
                  key={`clone-${item.id}-${idx}`}
                  item={item}
                  interactive={false}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function WorkingProjectsSection() {
  const [items, setItems] = useState<WorkingProjectItem[]>([])
  const [loading, setLoading] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsub = db.subscribe(
      'workingProjects',
      (raw) => {
        window.clearTimeout(safetyTimer)
        setItems(parseWorkingProjectsList(raw))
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

  const landingProjects = useMemo(
    () => items.filter((i) => i.category === 'landing_page'),
    [items]
  )
  const productProjects = useMemo(
    () => items.filter((i) => i.category === 'product_service'),
    [items]
  )

  return (
    <section
      id="working-projects"
      className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
            Active Builds &amp; Showcases
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            Working Projects
          </h2>
          <p className="text-base text-[#666666]">
            Organized strictly into Landing Page builds and Product &amp; Service-Based web
            applications. Hover any row or toggle motion to inspect links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] hover:bg-white text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
        >
          {paused ? (
            <>
              <Play className="w-3.5 h-3.5 text-[#6C3BFF]" aria-hidden="true" />
              Resume Motion
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-[#6C3BFF]" aria-hidden="true" />
              Pause Motion
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center text-sm text-[#666666]">
          Loading working projects...
        </div>
      ) : (
        <div className="space-y-12">
          <MarqueeCategoryRow
            title="Landing Page Projects"
            subtitle="Conversion-focused marketing and UI builds — Left to Right"
            direction="ltr"
            items={landingProjects}
            paused={paused}
            emptyLabel="No Landing Page projects published yet."
          />

          <MarqueeCategoryRow
            title="Product & Service-Based Projects"
            subtitle="Full-stack apps, platforms, and utility products — Right to Left"
            direction="rtl"
            items={productProjects}
            paused={paused}
            emptyLabel="No Product & Service-Based projects published yet."
          />
        </div>
      )}
    </section>
  )
}
