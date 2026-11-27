'use client'

import { motion, AnimatePresence, Variants } from 'framer-motion'
import { useState, useEffect } from 'react'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import type { BachelorsEducation, ProfileData } from '@/lib/portfolio-data'
import Image from 'next/image'

const ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'MERN Stack Developer',
  'Software Engineer',
  'Software Tester',
  'Data Analyst',
]

const DEFAULT_PROFILE: ProfileData = {
  name: SITE_CONFIG.name,
  title: SITE_CONFIG.defaultTitle,
  summary: 'Building beautiful, scalable applications and digital solutions.',
  profileImage: '/profile.jpg',
  github: SITE_CONFIG.github,
  linkedin: SITE_CONFIG.linkedin,
}

export default function Hero() {
  const [profile, setProfile] = useState<ProfileData>({})
  const [bachelors, setBachelors] = useState<BachelorsEducation | null>(null)
  const [roleIndex, setRoleIndex] = useState(0)

  useEffect(() => {
    const unsubscribeProfile = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfile({
          name: data.name || DEFAULT_PROFILE.name,
          title: data.title || DEFAULT_PROFILE.title,
          summary: data.summary || DEFAULT_PROFILE.summary,
          profileImage: data.profileImage || DEFAULT_PROFILE.profileImage,
          email: data.email || undefined,
          github: data.github || DEFAULT_PROFILE.github,
          linkedin: data.linkedin || DEFAULT_PROFILE.linkedin,
        })
      } else {
        setProfile(DEFAULT_PROFILE)
      }
    })

    const unsubscribeEdu = db.subscribe('education', (raw) => {
      const data = raw as { bachelors?: Partial<BachelorsEducation> } | null
      if (data?.bachelors) {
        setBachelors({
          college: data.bachelors.college || '',
          degree: data.bachelors.degree || '',
          branch: data.bachelors.branch || '',
          cgpa: data.bachelors.cgpa || '',
          year: data.bachelors.year || '',
        })
      } else {
        setBachelors(null)
      }
    })

    return () => {
      if (unsubscribeProfile) unsubscribeProfile()
      if (unsubscribeEdu) unsubscribeEdu()
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  const displayName = profile.name || DEFAULT_PROFILE.name || SITE_CONFIG.name
  const nameParts = displayName.split(' ')
  const firstName = nameParts[0]
  const lastName = nameParts.slice(1).join(' ')

  const githubUrl = profile.github || SITE_CONFIG.github
  const linkedinUrl = profile.linkedin || SITE_CONFIG.linkedin
  const emailHref = profile.email ? `mailto:${profile.email}` : '#contact'

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center pt-28 pb-20 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
      >
        {/* Left Content */}
        <motion.div variants={itemVariants} className="space-y-8">
          {/* Badge */}
          <motion.div
            className="flex items-center gap-2 w-fit"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-gray-300">Available For Work</span>
          </motion.div>

          {/* Title */}
          <div className="space-y-4">
            <p className="text-gray-400 text-lg">Hi, I&apos;m</p>
            <motion.h1
              variants={itemVariants}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight"
            >
              {firstName}
              {lastName && (
                <>
                  <br />
                  <span className="bg-gradient-to-r from-blue-400 via-purple-500 to-blue-400 bg-clip-text text-transparent">
                    {lastName}
                  </span>
                </>
              )}
            </motion.h1>
          </div>

          {/* Role Animation */}
          <motion.div variants={itemVariants} className="h-12 flex items-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.p
                key={roleIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="text-2xl lg:text-3xl font-semibold text-blue-400"
              >
                {ROLES[roleIndex]}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          {/* Description */}
          <motion.p variants={itemVariants} className="text-lg text-gray-300 leading-relaxed max-w-lg">
            {profile.summary || DEFAULT_PROFILE.summary}
          </motion.p>

          {/* Buttons */}
          <motion.div variants={itemVariants} className="flex flex-wrap gap-4 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(59, 130, 246, 0.4)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                const element = document.querySelector('#projects')
                element?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all flex items-center gap-2"
            >
              View My Work
              <span aria-hidden="true">→</span>
            </motion.button>

            <motion.a
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href="#contact"
              className="px-8 py-3 rounded-lg border border-white/20 text-white font-semibold hover:bg-white/5 transition-all flex items-center gap-2"
            >
              Contact Me
              <span aria-hidden="true">⊙</span>
            </motion.a>
          </motion.div>

          {/* Social Links */}
          <motion.div variants={itemVariants} className="flex gap-6 pt-4">
            <motion.a
              whileHover={{ scale: 1.2, y: -2 }}
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="w-10 h-10 rounded-lg border border-white/20 flex items-center justify-center text-gray-300 hover:text-white hover:border-white/40 transition-all"
              title="GitHub"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.6.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v 3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.2, y: -2 }}
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="w-10 h-10 rounded-lg border border-white/20 flex items-center justify-center text-gray-300 hover:text-white hover:border-white/40 transition-all"
              title="LinkedIn"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.006 1.419-.103.25-.129.599-.129.948v5.438h-3.554V9h3.554v1.561h.05c.505-.857 1.707-1.757 3.516-1.757 3.29 0 5.83 2.159 5.83 6.791v5.857zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
              </svg>
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.2, y: -2 }}
              href={emailHref}
              aria-label={profile.email ? `Email ${profile.email}` : 'Jump to contact form'}
              className="w-10 h-10 rounded-lg border border-white/20 flex items-center justify-center text-gray-300 hover:text-white hover:border-white/40 transition-all"
              title={profile.email ? 'Email' : 'Contact Form'}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Right Side - Profile Image */}
        <motion.div
          variants={itemVariants}
          className="relative flex justify-center items-center"
        >
          <div className="relative">
            {/* Glow Backgrounds */}
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 rounded-3xl blur-2xl opacity-30 animate-pulse" />
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl opacity-20" />

            {/* Main Card */}
            <div className="relative w-72 sm:w-80 h-88 sm:h-96 rounded-2xl overflow-hidden border border-white/10 backdrop-blur-xl bg-white/5">
              {profile.profileImage ? (
                <Image
                  src={profile.profileImage}
                  alt={displayName}
                  fill
                  sizes="(max-width: 640px) 288px, 320px"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-b from-blue-500/20 to-purple-500/20 flex items-center justify-center text-gray-400">
                  Profile Image
                </div>
              )}
            </div>

            {/* Floating Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="absolute -bottom-6 left-0 sm:-left-6 bg-gradient-to-br from-blue-600/40 to-purple-600/40 backdrop-blur-xl border border-white/20 rounded-xl p-4 w-40 shadow-2xl"
            >
              <p className="text-xs font-medium text-gray-300">CGPA</p>
              <p className="text-3xl font-bold text-white mt-1">
                {bachelors?.cgpa || '7.5'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {bachelors?.degree && bachelors?.branch
                  ? `${bachelors.degree} in ${bachelors.branch}`
                  : 'BE in ECS Engineering'}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
