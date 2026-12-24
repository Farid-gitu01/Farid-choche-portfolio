'use client'

import { useEffect, useState } from 'react'
import { Award, Code2, GraduationCap, Users } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import {
  parseExperienceCollection,
  parseProjectsCollection,
  parseSkillsCollection,
  type CertificationItem,
  type EducationData,
} from '@/lib/portfolio-data'
import { parseWorkingProjectsList } from '@/lib/growth-data'

export default function AchievementsBar() {
  const [projectsCount, setProjectsCount] = useState(0)
  const [workingCount, setWorkingCount] = useState(0)
  const [skillsCount, setSkillsCount] = useState(0)
  const [experienceCount, setExperienceCount] = useState(0)
  const [certCount, setCertCount] = useState(0)
  const [education, setEducation] = useState<EducationData | null>(null)

  useEffect(() => {
    const unsubProjects = db.subscribe('projects', (raw) => {
      setProjectsCount(parseProjectsCollection(raw).length)
    })
    const unsubWorking = db.subscribe('workingProjects', (raw) => {
      setWorkingCount(parseWorkingProjectsList(raw).length)
    })
    const unsubSkills = db.subscribe('skills', (raw) => {
      setSkillsCount(parseSkillsCollection(raw).length)
    })
    const unsubExp = db.subscribe('experience', (raw) => {
      setExperienceCount(parseExperienceCollection(raw).length)
    })
    const unsubCerts = db.subscribe('certifications', (raw) => {
      if (raw && typeof raw === 'object') {
        const list = Object.values(raw as Record<string, CertificationItem>)
        setCertCount(list.filter(Boolean).length)
      }
    })
    const unsubEdu = db.subscribe('education', (raw) => {
      setEducation((raw as EducationData | null) || null)
    })

    return () => {
      if (unsubProjects) unsubProjects()
      if (unsubWorking) unsubWorking()
      if (unsubSkills) unsubSkills()
      if (unsubExp) unsubExp()
      if (unsubCerts) unsubCerts()
      if (unsubEdu) unsubEdu()
    }
  }, [])

  const totalProjects = projectsCount + workingCount
  const degreeTitle = education?.bachelors?.degree
    ? education.bachelors.degree.split(/\s+/)[0]
    : education?.diploma
      ? 'Diploma'
      : 'CS'
  const degreeSub = education?.bachelors?.branch || education?.diploma?.branch || 'Engineering'

  const fourthValue = experienceCount > 0 ? `${experienceCount}+` : certCount > 0 ? `${certCount}+` : 'Active'
  const fourthLabel = experienceCount > 0 ? 'Experience Roles' : certCount > 0 ? 'Certifications' : 'Job Ready'

  return (
    <section aria-label="Achievements and statistics" className="bg-[#070707] pb-12 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Left 4-stat horizontal bar */}
            <div className="w-full lg:flex-1 rounded-2xl border border-white/10 bg-[#111111]/95 px-6 py-5 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-0 md:divide-x md:divide-white/10">
                <div className="flex items-center gap-3.5 md:pr-5">
                  <span className="w-10 h-10 rounded-xl bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                    <Code2 className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xl font-extrabold text-white">
                      {totalProjects > 0 ? `${totalProjects}+` : '—'}
                    </p>
                    <p className="text-xs text-[#9CA3AF]">Projects Built</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 md:px-5">
                  <span className="w-10 h-10 rounded-xl bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xl font-extrabold text-white">
                      {skillsCount > 0 ? `${skillsCount}+` : '—'}
                    </p>
                    <p className="text-xs text-[#9CA3AF]">Technologies</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 md:px-5">
                  <span className="w-10 h-10 rounded-xl bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xl font-extrabold text-white truncate">{degreeTitle}</p>
                    <p className="text-xs text-[#9CA3AF] truncate">{degreeSub}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 md:pl-5">
                  <span className="w-10 h-10 rounded-xl bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] inline-flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xl font-extrabold text-white">{fourthValue}</p>
                    <p className="text-xs text-[#9CA3AF]">{fourthLabel}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right script motto */}
            <div className="hidden lg:flex flex-col items-end justify-center shrink-0 px-2 select-none">
              <p className="italic font-serif text-lg text-white/90 leading-snug -rotate-3">
                Dream Big
              </p>
              <p className="italic font-serif text-lg text-[#FFD600] leading-snug -rotate-3">
                Code Bigger
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
