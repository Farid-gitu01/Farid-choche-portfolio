'use client'

import { useState, useRef, useEffect } from 'react'
import { Mail, MapPin, Send } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import { SITE_CONFIG } from '@/lib/site-config'
import type { ProfileData } from '@/lib/portfolio-data'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Contact() {
  const [profile, setProfile] = useState<ProfileData>({})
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

  useEffect(() => {
    const unsubscribe = db.subscribe('profile', (raw) => {
      const data = raw as Partial<ProfileData> | null
      if (data) {
        setProfile({
          email: data.email || undefined,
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

  const githubUrl = profile.github || SITE_CONFIG.github
  const linkedinUrl = profile.linkedin || SITE_CONFIG.linkedin

  return (
    <section id="contact" className="bg-[#0A0B0F] py-20 lg:py-24 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono uppercase tracking-widest text-[#B4FF39]">
                  Get In Touch
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Let&apos;s Work Together
                </h2>
                <p className="text-base text-[#9CA3AF] leading-relaxed">
                  Open to entry-level Frontend Developer and Software Developer opportunities. Send
                  a direct inquiry or connect below.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-[#12141C] hover:border-[#B4FF39]/40 transition-colors"
                  >
                    <span className="w-10 h-10 rounded-lg bg-[#B4FF39]/10 text-[#B4FF39] inline-flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#9CA3AF]">Email</p>
                      <p className="text-sm font-semibold text-white truncate">{profile.email}</p>
                    </div>
                  </a>
                )}

                {profile.location && (
                  <div className="flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-[#12141C]">
                    <span className="w-10 h-10 rounded-lg bg-[#B4FF39]/10 text-[#B4FF39] inline-flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#9CA3AF]">Location</p>
                      <p className="text-sm font-semibold text-white">{profile.location}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-1">
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-[#12141C] text-sm font-semibold text-white hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    GitHub
                  </a>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-[#12141C] text-sm font-semibold text-white hover:text-[#B4FF39] hover:border-[#B4FF39]/40 transition-colors"
                  >
                    <LinkedInIcon className="w-4 h-4" />
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 space-y-5 bg-[#12141C] border border-white/10 rounded-2xl p-6 sm:p-8 neon-glow-surface"
            >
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
                    className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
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
                    className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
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
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all text-sm"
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
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0B0F] border border-white/15 text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all resize-none text-sm"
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
                className="w-full px-6 py-3.5 rounded-xl bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
