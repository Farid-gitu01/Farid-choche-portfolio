'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, ChevronLeft, ChevronRight, FolderCode } from 'lucide-react'
import { GitHubIcon } from '@/components/SocialIcons'
import { parseProjectImages, type ProjectItem } from '@/lib/portfolio-data'

export default function ProjectCard({
  project,
  maxTechnologies = 3,
}: {
  project: ProjectItem
  maxTechnologies?: number
}) {
  const images = parseProjectImages(project.images, project.image)
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = activeIndex < images.length ? activeIndex : 0
  const currentImage = images[safeIndex]?.url

  const techs =
    typeof maxTechnologies === 'number'
      ? project.technologies.slice(0, maxTechnologies)
      : project.technologies

  const primaryHref = project.link || project.github

  return (
    <article className="group rounded-2xl overflow-hidden border border-white/10 bg-[#121212] yellow-card-interactive flex flex-col">
      <div className="relative h-44 sm:h-40 bg-[#1A1A1A] border-b border-white/10 overflow-hidden">
        {currentImage ? (
          <>
            <Image
              src={currentImage}
              alt={
                images.length > 1
                  ? `${project.title} screenshot ${safeIndex + 1} of ${images.length}`
                  : project.title
              }
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {images.length > 1 && (
              <>
                <span className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono text-white">
                  {safeIndex + 1} / {images.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
                  }
                  aria-label={`Previous screenshot for ${project.title}`}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 hover:border-[#FFD600]/60 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                  aria-label={`Next screenshot for ${project.title}`}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 hover:border-[#FFD600]/60 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center gap-2 bg-obsidian-grid">
            <span className="w-10 h-10 rounded-xl bg-[#090909] border border-[#FFD600]/25 text-[#FFD600] inline-flex items-center justify-center">
              <FolderCode className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-white">{project.title}</span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            {primaryHref ? (
              <a
                href={primaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-base font-bold text-white group-hover:text-[#FFD600] transition-colors"
              >
                <span className="line-clamp-1">{project.title}</span>
                <ArrowUpRight className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <h3 className="text-base font-bold text-white group-hover:text-[#FFD600] transition-colors line-clamp-1">
                {project.title}
              </h3>
            )}
          </div>

          <p className="text-xs sm:text-[13px] text-[#A3A3A3] leading-relaxed line-clamp-2">
            {project.description}
          </p>

          {techs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {techs.map((tech, idx) => (
                <span
                  key={`${tech}-${idx}`}
                  className="px-2 py-0.5 text-[11px] font-medium text-[#D4D4D8] bg-[#1C1C1C] border border-white/10 rounded-md"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        {(project.github || project.link) && (
          <div className="pt-2.5 border-t border-white/[0.07] flex items-center justify-between gap-2 text-xs">
            {project.github ? (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View GitHub repository for ${project.title}`}
                className="inline-flex items-center gap-1.5 text-[#A3A3A3] hover:text-[#FFD600] font-medium transition-colors"
              >
                <GitHubIcon className="w-3.5 h-3.5" />
                Code
              </a>
            ) : (
              <span />
            )}
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live demo for ${project.title}`}
                className="inline-flex items-center gap-1 text-[#FFD600] hover:text-[#FFE033] font-semibold transition-colors"
              >
                Live Demo
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
