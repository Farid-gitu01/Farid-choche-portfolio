'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Award, Download, ExternalLink, GraduationCap } from 'lucide-react'
import { db } from '@/lib/firebase-db'
import type {
  CertificationItem,
  EducationData,
  ProfileData,
} from '@/lib/portfolio-data'

const DEFAULT_ABOUT_PROFILE: ProfileData = {
  aboutTitle: 'Building clean, practical web interfaces',
  aboutSubtitle:
    'Focused on frontend engineering, responsive layouts, and maintainable React & Next.js applications.',
  bioParagraph1:
    "I'm a developer focused on building clean, responsive, and user-friendly web applications using React, Next.js, TypeScript, and Tailwind CSS.",
  bioParagraph2:
    'I enjoy turning real-world requirements into accessible, well-structured interfaces and continuously improving code quality, performance, and usability.',
}

export default function About() {
  const [education, setEducation] = useState<EducationData | null>(null)
  const [certifications, setCertifications] = useState<CertificationItem[]>([])
  const [profileText, setProfileText] = useState<ProfileData>(DEFAULT_ABOUT_PROFILE)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribeEdu = db.subscribe('education', (raw) => {
      const data = raw as EducationData | null
      if (data) {
        setEducation({
          tenth: data.tenth
            ? {
                school: data.tenth.school || '',
                board: data.tenth.board || '',
                percentage: data.tenth.percentage || '',
                year: data.tenth.year || '',
              }
            : undefined,
          diploma: data.diploma
            ? {
                institute: data.diploma.institute || '',
                branch: data.diploma.branch || '',
                percentage: data.diploma.percentage || '',
                year: data.diploma.year || '',
              }
            : undefined,
          bachelors: data.bachelors
            ? {
                college: data.bachelors.college || '',
                degree: data.bachelors.degree || '',
                branch: data.bachelors.branch || '',
                cgpa: data.bachelors.cgpa || '',
                year: data.bachelors.year || '',
              }
            : undefined,
        })
      } else {
        setEducation(null)
      }
    })

    const unsubscribeCerts = db.subscribe('certifications', (raw) => {
      if (raw && typeof raw === 'object') {
        const data = raw as Record<string, Partial<CertificationItem>>
        const certsArray = Object.entries(data).map(([id, certData]) => ({
          id,
          title: certData?.title || '',
          issuer: certData?.issuer || '',
          year: certData?.year || '',
          credentialUrl: certData?.credentialUrl || '',
        }))
        setCertifications(certsArray)
      } else {
        setCertifications([])
      }
    })

    const unsubscribeProfile = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfileText({
          aboutTitle: data.aboutTitle || DEFAULT_ABOUT_PROFILE.aboutTitle,
          aboutSubtitle: data.aboutSubtitle || DEFAULT_ABOUT_PROFILE.aboutSubtitle,
          bioParagraph1: data.bioParagraph1 || DEFAULT_ABOUT_PROFILE.bioParagraph1,
          bioParagraph2: data.bioParagraph2 || DEFAULT_ABOUT_PROFILE.bioParagraph2,
        })
      } else {
        setProfileText(DEFAULT_ABOUT_PROFILE)
      }
      setLoading(false)
    })

    return () => {
      if (unsubscribeEdu) unsubscribeEdu()
      if (unsubscribeCerts) unsubscribeCerts()
      if (unsubscribeProfile) unsubscribeProfile()
    }
  }, [])

  const hasEducationData = Boolean(
    education && (education.tenth || education.diploma || education.bachelors)
  )

  return (
    <section id="about" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* About Me */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
              About Me
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] leading-tight">
              {profileText.aboutTitle || DEFAULT_ABOUT_PROFILE.aboutTitle}
            </h2>
            <p className="text-base text-[#666666] leading-relaxed">
              {profileText.aboutSubtitle || DEFAULT_ABOUT_PROFILE.aboutSubtitle}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-base sm:text-lg text-[#666666] leading-relaxed">
              {profileText.bioParagraph1 || DEFAULT_ABOUT_PROFILE.bioParagraph1}
            </p>
            <p className="text-base sm:text-lg text-[#666666] leading-relaxed">
              {profileText.bioParagraph2 || DEFAULT_ABOUT_PROFILE.bioParagraph2}
            </p>
            <div className="pt-2">
              <Link
                href="/resume"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F1EDFF] hover:bg-[#6C3BFF] text-[#6C3BFF] hover:text-white font-semibold text-sm transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download CV
              </Link>
            </div>
          </div>
        </div>

        {/* Education */}
        <div id="education" className="space-y-8 pt-12 border-t border-[#EAEAEA]">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
              Academic Background
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Education
            </h3>
          </div>

          {!loading && !hasEducationData && (
            <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white text-sm text-[#666666]">
              No education information available yet.
            </div>
          )}

          {!loading && hasEducationData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {education?.bachelors && (
                <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] inline-flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                      {education.bachelors.year || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#111111]">
                      {education.bachelors.college}
                    </h4>
                    <p className="text-sm text-[#666666] mt-0.5">
                      {education.bachelors.degree}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#EAEAEA] text-xs text-[#666666] space-y-1">
                    <p>
                      <span className="font-semibold text-[#111111]">Branch:</span>{' '}
                      {education.bachelors.branch}
                    </p>
                    <p>
                      <span className="font-semibold text-[#111111]">CGPA:</span>{' '}
                      {education.bachelors.cgpa}
                    </p>
                  </div>
                </div>
              )}

              {education?.diploma && (
                <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] inline-flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                      {education.diploma.year || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#111111]">
                      {education.diploma.institute}
                    </h4>
                    <p className="text-sm text-[#666666] mt-0.5">Diploma</p>
                  </div>
                  <div className="pt-2 border-t border-[#EAEAEA] text-xs text-[#666666] space-y-1">
                    <p>
                      <span className="font-semibold text-[#111111]">Branch:</span>{' '}
                      {education.diploma.branch}
                    </p>
                    <p>
                      <span className="font-semibold text-[#111111]">Percentage:</span>{' '}
                      {education.diploma.percentage}
                    </p>
                  </div>
                </div>
              )}

              {education?.tenth && (
                <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] inline-flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                      {education.tenth.year || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#111111]">
                      {education.tenth.school}
                    </h4>
                    <p className="text-sm text-[#666666] mt-0.5">
                      Secondary School Education
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#EAEAEA] text-xs text-[#666666] space-y-1">
                    <p>
                      <span className="font-semibold text-[#111111]">Board:</span>{' '}
                      {education.tenth.board}
                    </p>
                    <p>
                      <span className="font-semibold text-[#111111]">Percentage:</span>{' '}
                      {education.tenth.percentage}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Certifications */}
        <div id="certifications" className="space-y-8 pt-12 border-t border-[#EAEAEA]">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
              Credentials
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Certifications
            </h3>
          </div>

          {!loading && certifications.length === 0 && (
            <div className="p-6 rounded-2xl border border-[#EAEAEA] bg-white text-sm text-[#666666]">
              No certifications available yet.
            </div>
          )}

          {!loading && certifications.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="p-6 rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.03)] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] inline-flex items-center justify-center">
                        <Award className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F1EDFF] text-[#6C3BFF] text-xs font-semibold">
                        {cert.year || 'N/A'}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-[#111111] pt-1">{cert.title}</h4>
                    <p className="text-sm text-[#666666]">{cert.issuer}</p>
                  </div>

                  {cert.credentialUrl && (
                    <div>
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#EAEAEA] bg-white text-xs font-semibold text-[#111111] hover:bg-[#F1EDFF] hover:text-[#6C3BFF] hover:border-[#6C3BFF]/30 transition-colors"
                      >
                        View Credential
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
