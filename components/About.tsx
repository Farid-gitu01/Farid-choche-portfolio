'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase-db'
import Link from 'next/link'

interface ProfileData {
  aboutTitle?: string
  aboutSubtitle?: string
  bioParagraph1?: string
  bioParagraph2?: string
  experienceYears?: string
  projectsCompleted?: string
  clientsSatisfied?: string
  technologiesCount?: string
}

interface TenthEducation {
  school: string
  board: string
  percentage: string
  year: string
}

interface DiplomaEducation {
  institute: string
  branch: string
  percentage: string
  year: string
}

interface BachelorsEducation {
  college: string
  degree: string
  branch: string
  cgpa: string
  year: string
}

interface EducationData {
  tenth?: TenthEducation
  diploma?: DiplomaEducation
  bachelors?: BachelorsEducation
}

interface Certification {
  id: string
  title: string
  issuer: string
  year: string
  credentialUrl?: string
}

export default function About() {
  const [education, setEducation] = useState<EducationData | null>(null)
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [profileText, setProfileText] = useState<ProfileData>({})
  const [loading, setLoading] = useState(true)

  const defaultProfileText: ProfileData = {
    aboutTitle: 'Who I Am',
    aboutSubtitle: 'A passionate full stack developer dedicated to creating exceptional digital experiences',
    bioParagraph1: "I'm a full-stack developer with a passion for building beautiful, functional, and user-centric digital products. With expertise across the entire development stack, I transform ideas into reality using modern technologies and best practices.",
    bioParagraph2: 'My journey in tech has been driven by curiosity and a commitment to continuous learning. I specialize in creating scalable applications that not only meet business requirements but exceed user expectations.',
    experienceYears: '1',
    projectsCompleted: '5+',
    clientsSatisfied: '1',
    technologiesCount: '10+',
  }

  useEffect(() => {
    // Subscribe to education structural schema node
    const unsubscribeEdu = db.subscribe('education', (data: any) => {
      if (data) {
        setEducation({
          tenth: data.tenth ? {
            school: data.tenth.school || '',
            board: data.tenth.board || '',
            percentage: data.tenth.percentage || '',
            year: data.tenth.year || '',
          } : undefined,
          diploma: data.diploma ? {
            institute: data.diploma.institute || '',
            branch: data.diploma.branch || '',
            percentage: data.diploma.percentage || '',
            year: data.diploma.year || '',
          } : undefined,
          bachelors: data.bachelors ? {
            college: data.bachelors.college || '',
            degree: data.bachelors.degree || '',
            branch: data.bachelors.branch || '',
            cgpa: data.bachelors.cgpa || '',
            year: data.bachelors.year || '',
          } : undefined,
        })
      } else {
        setEducation(null)
      }
    })

    // Subscribe to certifications mapping list array
    const unsubscribeCerts = db.subscribe('certifications', (data: any) => {
      if (data) {
        const certsArray = Object.entries(data).map(([id, certData]: [string, any]) => ({
          id,
          title: certData.title || '',
          issuer: certData.issuer || '',
          year: certData.year || '',
          credentialUrl: certData.credentialUrl || '',
        }))
        setCertifications(certsArray)
      } else {
        setCertifications([])
      }
    })

    // Subscribe to profile text data fields
    const unsubscribeProfile = db.subscribe('profile', (data: any) => {
      if (data) {
        setProfileText({
          aboutTitle: data.aboutTitle || defaultProfileText.aboutTitle,
          aboutSubtitle: data.aboutSubtitle || defaultProfileText.aboutSubtitle,
          bioParagraph1: data.bioParagraph1 || defaultProfileText.bioParagraph1,
          bioParagraph2: data.bioParagraph2 || defaultProfileText.bioParagraph2,
          experienceYears: data.experienceYears || defaultProfileText.experienceYears,
          projectsCompleted: data.projectsCompleted || defaultProfileText.projectsCompleted,
          clientsSatisfied: data.clientsSatisfied || defaultProfileText.clientsSatisfied,
          technologiesCount: data.technologiesCount || defaultProfileText.technologiesCount,
        })
      } else {
        setProfileText(defaultProfileText)
      }
      setLoading(false)
    })

    // Fallback if Firebase subscription mechanism is uninitialized
    if (!unsubscribeEdu || !unsubscribeCerts || !unsubscribeProfile) {
      setEducation(null)
      setCertifications([])
      setProfileText(defaultProfileText)
      setLoading(false)
    }

    return () => {
      if (unsubscribeEdu) unsubscribeEdu()
      if (unsubscribeCerts) unsubscribeCerts()
      if (unsubscribeProfile) unsubscribeProfile()
    }
  }, [])

  const stats = [
    { label: 'Years Experience', value: profileText.experienceYears || defaultProfileText.experienceYears },
    { label: 'Projects Completed', value: profileText.projectsCompleted || defaultProfileText.projectsCompleted },
    { label: 'Clients Satisfied', value: profileText.clientsSatisfied || defaultProfileText.clientsSatisfied },
    { label: 'Technologies', value: profileText.technologiesCount || defaultProfileText.technologiesCount },
  ]

  const hasEducationData = education && (education.tenth || education.diploma || education.bachelors)

  return (
    <section id="about" className="py-20 bg-gradient-to-b from-transparent via-secondary/5 to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-primary font-semibold text-lg mb-2">About Me</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {profileText.aboutTitle || defaultProfileText.aboutTitle}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {profileText.aboutSubtitle || defaultProfileText.aboutSubtitle}
          </p>
        </motion.div>

        {/* Main About Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          {/* About Text */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <p className="text-lg text-muted-foreground leading-relaxed">
              {profileText.bioParagraph1 || defaultProfileText.bioParagraph1}
            </p>

            <p className="text-lg text-muted-foreground leading-relaxed">
              {profileText.bioParagraph2 || defaultProfileText.bioParagraph2}
            </p>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="inline-block"
            >
              <Link
                href="/resume"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-bold hover:shadow-lg hover:shadow-primary/50 transition-all"
              >
                Download Resume →
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="group relative p-6 rounded-xl border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all text-center"
              >
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-10 transition-opacity" />
                <div className="relative z-10">
                  <p className="text-3xl font-bold text-primary mb-2">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Education Section */}
        <div className="space-y-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-3xl font-bold text-white mb-2">Education</h3>
            <p className="text-muted-foreground">My structural academic timeline references</p>
          </motion.div>

          {!loading && !hasEducationData && (
            <p className="text-center text-muted-foreground text-sm py-4">No education information available.</p>
          )}

          {!loading && hasEducationData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 10th Card */}
              {education?.tenth && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group relative p-6 rounded-xl border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all flex flex-col justify-between"
                >
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className="relative z-10 space-y-2">
                    <p className="text-xs font-semibold text-primary uppercase tracking-widest">{education.tenth.year || 'N/A'}</p>
                    <h4 className="text-xl font-bold text-white">{education.tenth.school}</h4>
                    <p className="text-muted-foreground text-sm">Secondary School Education</p>
                    <div className="pt-2 text-xs text-muted-foreground space-y-1">
                      <p><span className="text-primary font-medium">Board:</span> {education.tenth.board}</p>
                      <p><span className="text-primary font-medium">Percentage:</span> {education.tenth.percentage}</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Diploma Card */}
              {education?.diploma && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  whileHover={{ y: -5 }}
                  className="group relative p-6 rounded-xl border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all flex flex-col justify-between"
                >
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className="relative z-10 space-y-2">
                    <p className="text-xs font-semibold text-primary uppercase tracking-widest">{education.diploma.year || 'N/A'}</p>
                    <h4 className="text-xl font-bold text-white">{education.diploma.institute}</h4>
                    <p className="text-muted-foreground text-sm">Diploma Registry</p>
                    <div className="pt-2 text-xs text-muted-foreground space-y-1">
                      <p><span className="text-primary font-medium">Branch:</span> {education.diploma.branch}</p>
                      <p><span className="text-primary font-medium">Percentage:</span> {education.diploma.percentage}</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Bachelors Card */}
              {education?.bachelors && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  whileHover={{ y: -5 }}
                  className="group relative p-6 rounded-xl border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all flex flex-col justify-between"
                >
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className="relative z-10 space-y-2">
                    <p className="text-xs font-semibold text-primary uppercase tracking-widest">{education.bachelors.year || 'N/A'}</p>
                    <h4 className="text-xl font-bold text-white">{education.bachelors.college}</h4>
                    <p className="text-muted-foreground text-sm">{education.bachelors.degree}</p>
                    <div className="pt-2 text-xs text-muted-foreground space-y-1">
                      <p><span className="text-primary font-medium">Branch:</span> {education.bachelors.branch}</p>
                      <p><span className="text-primary font-medium">CGPA:</span> {education.bachelors.cgpa}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Certifications Section */}
        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-3xl font-bold text-white mb-2">Certifications</h3>
            <p className="text-muted-foreground">Professional certifications and achievements</p>
          </motion.div>

          {!loading && certifications.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-4">No certifications available.</p>
          )}

          {!loading && certifications.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certifications.map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group relative p-6 rounded-xl border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all flex flex-col justify-between"
                >
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className="relative z-10 space-y-4 h-full flex flex-col justify-between">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-primary uppercase tracking-widest">{cert.year || 'N/A'}</p>
                      <h4 className="text-xl font-bold text-white">{cert.title}</h4>
                      <p className="text-muted-foreground text-sm">{cert.issuer}</p>
                    </div>
                    {cert.credentialUrl && (
                      <div className="pt-2">
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-background/50 text-xs font-semibold text-white hover:bg-primary hover:border-primary transition-all"
                        >
                          View Credential ↗
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}