'use client'

import { useEffect, useMemo, useState } from 'react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { parseProjectImages } from '@/lib/portfolio-data'
import {
  parseWorkingProjectsList,
  type WorkingProjectItem,
} from '@/lib/growth-data'
import { GitHubIcon } from '@/components/SocialIcons'
import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Sparkles } from 'lucide-react'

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
  const images = parseProjectImages(item.images, item.imageUrl)
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = activeIndex < images.length ? activeIndex : 0
  const currentUrl = images[safeIndex]?.url

  return (
    <article className="w-[290px] sm:w-[350px] shrink-0 rounded-2xl border border-white/10 bg-[#121212] overflow-hidden flex flex-col justify-between yellow-card-interactive">
      <div>
        {currentUrl ? (
          <div className="relative aspect-[16/9] w-full bg-[#1A1A1A] border-b border-white/10 overflow-hidden">
            <img
              src={currentUrl}
              alt={
                images.length > 1
                  ? `${item.title} screenshot ${safeIndex + 1} of ${images.length}`
                  : item.title
              }
              loading="lazy"
              className="w-full h-full object-cover"
            />
            {images.length > 1 && (
              <>
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono text-white">
                  {safeIndex + 1} / {images.length}
                </span>
                {interactive && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
                      }
                      aria-label={`Previous screenshot for ${item.title}`}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 hover:border-[#FFD600]/60 text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                      aria-label={`Next screenshot for ${item.title}`}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 hover:border-[#FFD600]/60 text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="h-24 w-full bg-[#1A1A1A] border-b border-white/10 px-5 flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-[#FFD600]">
              {item.category === 'landing_page' ? 'Landing Page' : 'Product / Service'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#090909] border border-white/10 text-xs font-medium text-[#D4D4D8]">
              {item.status}
            </span>
          </div>
        )}

        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-base font-bold text-white leading-snug">{item.title}</h4>
            {item.featured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFD600]/10 border border-[#FFD600]/25 text-[#FFD600] text-[11px] font-semibold shrink-0">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                Featured
              </span>
            )}
          </div>

          {currentUrl && (
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#1B1B1B] border border-white/10 text-xs font-medium text-[#D4D4D8]">
              {item.status}
            </span>
          )}

          {item.description && (
            <p className="text-sm text-[#A3A3A3] line-clamp-3 leading-relaxed">
              {item.description}
            </p>
          )}

          {item.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {item.technologies.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 rounded-md bg-[#1B1B1B] border border-white/10 text-xs text-[#D4D4D8]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {(item.githubUrl || item.liveUrl) && (
        <div className="px-5 pb-5 pt-2 flex flex-wrap items-center gap-3 border-t border-white/10">
          {item.liveUrl && (
            <a
              href={item.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={interactive ? undefined : -1}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD600] hover:text-[#FFE033]"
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
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A3A3] hover:text-white"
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
          <h3 className="text-lg sm:text-xl font-bold text-white">{title}</h3>
          <p className="text-xs sm:text-sm text-[#A3A3A3]">{subtitle}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#121212] border border-white/10 text-xs font-mono text-[#A3A3A3]">
          {items.length} {items.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-white/10 bg-[#121212] p-6 text-sm text-[#A3A3A3]">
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
            <div className="flex gap-5 pr-5">
              {base.map((item, idx) => (
                <WorkingProjectCard
                  key={`primary-${item.id}-${idx}`}
                  item={item}
                  interactive={idx < items.length}
                />
              ))}
            </div>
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
      className="bg-[#0B0B0B] py-20 lg:py-24 border-t border-white/[0.08] overflow-hidden"
    >
      <Reveal>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#FFD600]">
                Active Builds &amp; Showcases
              </p>
              <span
                aria-hidden="true"
                className="h-px w-16 bg-gradient-to-r from-[#FFD600]/75 to-transparent"
              />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Working <span className="text-[#FFD600]">Projects</span>
            </h2>
            <p className="text-base text-[#A3A3A3]">
              Organized strictly into Landing Page builds and Product &amp; Service-Based web
              applications.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-[#141414] hover:border-[#FFD600]/45 hover:text-[#FFD600] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            {paused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                Resume Motion
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                Pause Motion
              </>
            )}
          </button>
        </div>

        {loading ? (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center text-sm text-[#A3A3A3]">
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
      </Reveal>
    </section>
  )
}
