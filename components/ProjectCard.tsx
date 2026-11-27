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
    <article className="group rounded-2xl overflow-hidden border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] hover:border-[#6C3BFF]/40 transition-colors flex flex-col">
      {/* Project Visual */}
      <div className="relative h-52 bg-[#F1EDFF] border-b border-[#EAEAEA] overflow-hidden">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2">
            <span className="w-11 h-11 rounded-xl bg-white border border-[#EAEAEA] text-[#6C3BFF] inline-flex items-center justify-center">
              <FolderCode className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-[#111111]">
              {project.title}
            </span>
          </div>
        )}
      </div>

      {/* Project Content */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-[#111111] group-hover:text-[#6C3BFF] transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-[#666666] leading-relaxed line-clamp-3">
            {project.description}
          </p>

          {techs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {techs.map((tech, idx) => (
                <span
                  key={`${tech}-${idx}`}
                  className="px-2.5 py-1 text-xs font-medium text-[#6C3BFF] bg-[#F1EDFF] rounded-md"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        {(project.github || project.link) && (
          <div className="pt-3 border-t border-[#EAEAEA] flex flex-wrap items-center gap-3">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View GitHub repository for ${project.title}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#EAEAEA] bg-white text-xs font-semibold text-[#111111] hover:bg-[#F1EDFF] hover:text-[#6C3BFF] hover:border-[#6C3BFF]/30 transition-colors"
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6C3BFF] hover:bg-[#592EE0] text-xs font-semibold text-white transition-colors"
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
