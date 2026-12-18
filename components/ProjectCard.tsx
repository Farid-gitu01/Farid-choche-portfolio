import Image from 'next/image'
import { ExternalLink, FolderCode } from 'lucide-react'
import { GitHubIcon } from '@/components/SocialIcons'
import type { ProjectItem } from '@/lib/portfolio-data'

export default function ProjectCard({
  project,
  maxTechnologies,
}: {
  project: ProjectItem
  maxTechnologies?: number
}) {
  const techs =
    typeof maxTechnologies === 'number'
      ? project.technologies.slice(0, maxTechnologies)
      : project.technologies

  return (
    <article className="group rounded-2xl overflow-hidden border border-white/10 bg-[#12141C] hover:border-[#B4FF39]/40 transition-all hover:-translate-y-0.5 flex flex-col">
      <div className="relative h-52 bg-[#181B25] border-b border-white/10 overflow-hidden">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2 bg-editorial-grid">
            <span className="w-11 h-11 rounded-xl bg-[#0A0B0F] border border-white/15 text-[#B4FF39] inline-flex items-center justify-center">
              <FolderCode className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-white">{project.title}</span>
          </div>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-white group-hover:text-[#B4FF39] transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-[#9CA3AF] leading-relaxed line-clamp-3">
            {project.description}
          </p>

          {techs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {techs.map((tech, idx) => (
                <span
                  key={`${tech}-${idx}`}
                  className="px-2.5 py-1 text-xs font-mono font-medium text-[#B4FF39] bg-[#B4FF39]/10 border border-[#B4FF39]/20 rounded-md"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        {(project.github || project.link) && (
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View GitHub repository for ${project.title}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/10 bg-[#181B25] text-xs font-semibold text-white hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors"
              >
                <GitHubIcon className="w-3.5 h-3.5" />
                GitHub
              </a>
            )}
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live demo for ${project.title}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B4FF39] hover:bg-[#C7FF66] text-xs font-semibold text-[#0A0B0F] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
