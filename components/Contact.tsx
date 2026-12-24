'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Mail, MapPin, Phone, Send, X } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import type { ProfileData } from '@/lib/portfolio-data'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Contact() {
  const prefersReducedMotion = useReducedMotion()
  const [profile, setProfile] = useState<ProfileData>({})
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const lastSubmittedRef = useRef<string>('')
  const sectionRef = useRef<HTMLElement | null>(null)
  const formWrapperRef = useRef<HTMLFormElement | null>(null)

  const openContactForm = useCallback(
    (scrollSection = true) => {
      setShowForm(true)
      const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth'

      window.setTimeout(() => {
        if (scrollSection) {
          sectionRef.current?.scrollIntoView({ behavior, block: 'start' })
        }
      }, 60)

      window.setTimeout(() => {
        const formEl = formWrapperRef.current
        if (!formEl) return
        const rect = formEl.getBoundingClientRect()
        if (rect.bottom > window.innerHeight || rect.top < 80) {
          formEl.scrollIntoView({ behavior, block: 'nearest' })
        }
      }, 340)
    },
    [prefersReducedMotion]
  )

  useEffect(() => {
    const onOpenContact = () => openContactForm(true)
    const onHashChange = () => {
      if (window.location.hash === '#contact') {
        openContactForm(true)
      }
    }

    let shouldOpenOnMount = window.location.hash === '#contact'
    try {
      if (window.sessionStorage.getItem('openContactForm') === '1') {
        window.sessionStorage.removeItem('openContactForm')
        shouldOpenOnMount = true
      }
    } catch {
      // Ignore storage access errors
    }

    let mountTimer: number | undefined
    if (shouldOpenOnMount) {
      mountTimer = window.setTimeout(() => {
        openContactForm(true)
      }, 60)
    }

    window.addEventListener('portfolio:open-contact', onOpenContact)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      if (mountTimer) window.clearTimeout(mountTimer)
      window.removeEventListener('portfolio:open-contact', onOpenContact)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [openContactForm])

  useEffect(() => {
    const unsubscribe = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfile({
          email: data.email || undefined,
          phone: data.phone || undefined,
          location: data.location || undefined,
          github: data.github || SITE_CONFIG.github,
          linkedin: data.linkedin || SITE_CONFIG.linkedin,
        })
      }
    })

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    const trimmed = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    }

    if (!trimmed.name || !trimmed.email || !trimmed.subject || !trimmed.message) {
      setError('Please fill out all fields before submitting.')
      setSuccess(false)
      return
    }

    if (!EMAIL_REGEX.test(trimmed.email)) {
      setError('Please enter a valid email address.')
      setSuccess(false)
      return
    }

    const signature = JSON.stringify(trimmed)
    if (lastSubmittedRef.current === signature) {
      setError('This message was already submitted.')
      return
    }

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trimmed),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(data.error || 'Failed to send message. Please try again.')
        return
      }

      lastSubmittedRef.current = signature
      setSuccess(true)
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      setError('Network error while sending message. Please try again.')
      console.error('[Portfolio] Contact form submit error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="scroll-mt-24 relative overflow-hidden bg-[#070707] py-14 sm:py-16 border-t border-white/[0.08]"
    >
      {/* Reference golden curved wave & warm ambient glow on right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 right-[6%] w-[360px] h-[240px] rounded-full bg-[#FFD600]/[0.14] blur-[130px]"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-24 opacity-45"
      >
        <path
          d="M-40 120 C 360 155, 820 130, 1140 55 C 1270 24, 1380 40, 1480 85"
          stroke="url(#contact-wave-stroke)"
          strokeWidth="1.5"
        />
        <defs>
          <linearGradient id="contact-wave-stroke" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFD600" stopOpacity="0.05" />
            <stop offset="0.7" stopColor="#FFD600" stopOpacity="0.5" />
            <stop offset="1" stopColor="#FFD600" stopOpacity="0.12" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          {/* Reference 3-column horizontal CTA bar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Let&apos;s Work
                <span className="block text-4xl sm:text-5xl text-[#FFD600]">Together</span>
              </h2>
              <p className="text-sm text-[#A3A3A3] max-w-sm leading-relaxed">
                Have a project in mind or just want to say hello? Feel free to reach out!
              </p>
            </div>

            <div className="lg:col-span-4 space-y-3.5 text-sm">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 text-[#E5E5E5] hover:text-[#FFD600] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}
              {profile.phone && (
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 text-[#E5E5E5] hover:text-[#FFD600] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
                  <span>{profile.phone}</span>
                </a>
              )}
              {profile.location && (
                <div className="flex items-center gap-3 text-[#E5E5E5]">
                  <MapPin className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
                  <span className="capitalize">{profile.location}</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-3 flex lg:justify-end">
              <button
                type="button"
                onClick={() => {
                  if (showForm) {
                    setShowForm(false)
                  } else {
                    openContactForm(false)
                  }
                }}
                aria-expanded={showForm}
                className="px-7 py-3.5 rounded-full bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-bold text-sm transition-all duration-300 inline-flex items-center gap-2 cursor-pointer shadow-[0_0_32px_rgba(255,214,0,0.4)] hover:shadow-[0_0_44px_rgba(255,214,0,0.55)] hover:-translate-y-0.5"
              >
                {showForm ? (
                  <>
                    Close Form
                    <X className="w-4 h-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Send Message
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Inline Working Contact Form Drawer */}
          <AnimatePresence>
            {showForm && (
              <motion.form
                ref={formWrapperRef}
                initial={prefersReducedMotion ? false : { opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleSubmit}
                className="overflow-hidden"
              >
                <div className="space-y-5 bg-[#121212] border border-white/10 rounded-3xl p-6 sm:p-8 yellow-glow-surface">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-semibold text-white mb-2"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-xl bg-[#090909] border border-white/15 text-white placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all text-sm"
                        placeholder="Your name"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-semibold text-white mb-2"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-xl bg-[#090909] border border-white/15 text-white placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all text-sm"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-semibold text-white mb-2"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-[#090909] border border-white/15 text-white placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all text-sm"
                      placeholder="Opportunity or project inquiry"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-semibold text-white mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl bg-[#090909] border border-white/15 text-white placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all resize-none text-sm"
                      placeholder="Write your message..."
                    />
                  </div>

                  {success && (
                    <div
                      role="status"
                      className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm"
                    >
                      ✓ Message sent successfully! I&apos;ll get back to you soon.
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-7 py-3 rounded-full bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-bold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    {loading ? 'Sending...' : 'Submit Inquiry'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  )
}
