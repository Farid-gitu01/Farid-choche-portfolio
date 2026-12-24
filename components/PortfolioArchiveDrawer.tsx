'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, Layers } from 'lucide-react'
import Experience from '@/components/Experience'
import TechStackSection from '@/components/sections/TechStackSection'
import WorkingProjectsSection from '@/components/sections/WorkingProjectsSection'
import MyProgressSection from '@/components/sections/MyProgressSection'
import LearningAreaSection from '@/components/sections/LearningAreaSection'
import SocialShowcaseSection from '@/components/sections/SocialShowcaseSection'

type ArchiveTabId =
  | 'experience'
  | 'tech-stack'
  | 'working-projects'
  | 'progress'
  | 'learning-area'
  | 'social'

const ARCHIVE_TABS: { id: ArchiveTabId; label: string }[] = [
  { id: 'experience', label: 'Experience' },
  { id: 'tech-stack', label: 'Tech Stack' },
  { id: 'working-projects', label: 'Working Builds' },
  { id: 'progress', label: 'Learning Progress' },
  { id: 'learning-area', label: 'Roadmaps' },
  { id: 'social', label: 'Social Channels' },
]

export default function PortfolioArchiveDrawer() {
  const [expanded, setExpanded] = useState(false)
  const [activeTab, setActiveTab] = useState<ArchiveTabId>('experience')

  useEffect(() => {
    const onOpenArchive = (ev: Event) => {
      const custom = ev as CustomEvent<{ tab?: ArchiveTabId }>
      setExpanded(true)
      if (custom.detail?.tab) {
        setActiveTab(custom.detail.tab)
      }
    }

    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '')
      if (
        hash === 'experience' ||
        hash === 'tech-stack' ||
        hash === 'working-projects' ||
        hash === 'progress' ||
        hash === 'learning-area' ||
        hash === 'social'
      ) {
        setExpanded(true)
        setActiveTab(hash)
      }
    }

    window.addEventListener('portfolio:open-archive', onOpenArchive)
    window.addEventListener('hashchange', onHashChange)
    onHashChange()

    return () => {
      window.removeEventListener('portfolio:open-archive', onOpenArchive)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return (
    <section id="experience" className="bg-[#070707] pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#101010] px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#A3A3A3]">
            <Layers className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span>Experience, Tech Stack, Active Builds &amp; Learning Archive</span>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#FFD600]/40 bg-[#171717] hover:bg-[#FFD600] text-white hover:text-[#090909] text-xs font-semibold transition-colors cursor-pointer"
          >
            {expanded ? (
              <>
                Hide Details
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                Explore Details
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {expanded && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap gap-2">
              {ARCHIVE_TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FFD600] text-[#090909]'
                        : 'bg-[#141414] border border-white/10 text-[#A3A3A3] hover:text-white hover:border-[#FFD600]/45'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="rounded-3xl border border-white/10 overflow-hidden bg-[#090909]">
              {activeTab === 'experience' && <Experience />}
              {activeTab === 'tech-stack' && <TechStackSection />}
              {activeTab === 'working-projects' && <WorkingProjectsSection />}
              {activeTab === 'progress' && <MyProgressSection />}
              {activeTab === 'learning-area' && <LearningAreaSection />}
              {activeTab === 'social' && <SocialShowcaseSection />}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
