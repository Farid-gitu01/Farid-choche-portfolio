'use client'

import { useEffect, useState } from 'react'
import { Reveal } from '@/components/Reveal'
import { db } from '@/lib/firebase-db'
import {
  parsePublicSocialProfilesList,
  type PublicSocialProfile,
  type SocialPlatform,
} from '@/lib/growth-data'
import { ExternalLink, Share2 } from 'lucide-react'

function getPlatformBadgeLabel(platform: SocialPlatform): string {
  switch (platform) {
    case 'instagram':
      return 'Instagram'
    case 'facebook':
      return 'Facebook'
    case 'pinterest':
      return 'Pinterest'
  }
}

export default function SocialShowcaseSection() {
  const [profiles, setProfiles] = useState<PublicSocialProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const unsub = db.subscribe(
      'publicSocialProfiles',
      (raw) => {
        window.clearTimeout(safetyTimer)
        setProfiles(parsePublicSocialProfilesList(raw))
        setLoading(false)
      },
      {
        onError: () => {
          window.clearTimeout(safetyTimer)
          setLoading(false)
        },
      }
    )
    if (!unsub) {
      window.clearTimeout(safetyTimer)
      const timer = window.setTimeout(() => setLoading(false), 0)
      return () => window.clearTimeout(timer)
    }
    return () => {
      window.clearTimeout(safetyTimer)
      if (unsub) unsub()
    }
  }, [])

  return (
    <section id="social" className="bg-[#0B0B0B] py-20 lg:py-24 border-t border-white/[0.08]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="space-y-2 max-w-2xl mb-10">
            <div className="flex items-center gap-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#FFD600]">
                Developer Channels
              </p>
              <span
                aria-hidden="true"
                className="h-px w-16 bg-gradient-to-r from-[#FFD600]/75 to-transparent"
              />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Social <span className="text-[#FFD600]">Presence</span>
            </h2>
            <p className="text-base text-[#A3A3A3]">
              Curated public social media channels where I share UI designs, development updates,
              and engineering notes.
            </p>
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-[#A3A3A3]">
              Loading social channels...
            </div>
          ) : profiles.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#121212] p-8 text-center">
              <p className="text-sm text-[#A3A3A3]">
                No public social channels enabled yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {profiles.map((profile) => (
                <article
                  key={profile.id}
                  className="rounded-2xl border border-white/10 bg-[#121212] p-6 flex flex-col justify-between yellow-card-interactive"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {profile.profileImage ? (
                        <img
                          src={profile.profileImage}
                          alt={profile.accountName}
                          className="w-12 h-12 rounded-full object-cover border border-[#FFD600]/30 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#FFD600]/10 border border-[#FFD600]/20 text-[#FFD600] flex items-center justify-center shrink-0">
                          <Share2 className="w-5 h-5" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="inline-block text-xs font-mono font-semibold uppercase tracking-wider text-[#FFD600]">
                          {getPlatformBadgeLabel(profile.platform)}
                        </span>
                        <h3 className="text-base font-bold text-white truncate">
                          {profile.accountName}
                        </h3>
                      </div>
                    </div>

                    {profile.description && (
                      <p className="text-sm text-[#A3A3A3] leading-relaxed">
                        {profile.description}
                      </p>
                    )}

                    {(typeof profile.followersCount === 'number' || profile.engagementSummary) && (
                      <div className="rounded-xl bg-[#1B1B1B] border border-white/10 px-3.5 py-2.5 text-xs text-[#D4D4D8]">
                        {typeof profile.followersCount === 'number' && (
                          <p className="font-semibold text-white">
                            {profile.followersCount.toLocaleString()} followers
                          </p>
                        )}
                        {profile.engagementSummary && (
                          <p className="text-[#A3A3A3] mt-0.5">{profile.engagementSummary}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {profile.profileUrl && (
                    <div className="pt-5 mt-5 border-t border-white/10">
                      <a
                        href={profile.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD600] hover:text-[#FFE033]"
                      >
                        Visit {getPlatformBadgeLabel(profile.platform)} Profile
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
