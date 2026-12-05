'use client'

import { useEffect, useState } from 'react'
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
    <section id="social" className="bg-white py-20 lg:py-24 border-t border-[#EAEAEA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6C3BFF]">
            Developer Channels
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111111]">
            Social Presence
          </h2>
          <p className="text-base text-[#666666]">
            Curated public social media channels where I share UI designs, development updates,
            and engineering notes.
          </p>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-[#666666]">
            Loading social channels...
          </div>
        ) : profiles.length === 0 ? (
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-8 text-center">
            <p className="text-sm text-[#666666]">
              No public social channels enabled yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {profiles.map((profile) => (
              <article
                key={profile.id}
                className="rounded-2xl border border-[#EAEAEA] bg-white p-6 flex flex-col justify-between hover:border-[#6C3BFF]/40 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    {profile.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt={profile.accountName}
                        className="w-12 h-12 rounded-full object-cover border border-[#EAEAEA] shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#F1EDFF] text-[#6C3BFF] flex items-center justify-center shrink-0">
                        <Share2 className="w-5 h-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#6C3BFF]">
                        {getPlatformBadgeLabel(profile.platform)}
                      </span>
                      <h3 className="text-base font-bold text-[#111111] truncate">
                        {profile.accountName}
                      </h3>
                    </div>
                  </div>

                  {profile.description && (
                    <p className="text-sm text-[#666666] leading-relaxed">
                      {profile.description}
                    </p>
                  )}

                  {(typeof profile.followersCount === 'number' || profile.engagementSummary) && (
                    <div className="rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] px-3.5 py-2.5 text-xs text-[#444444]">
                      {typeof profile.followersCount === 'number' && (
                        <p className="font-semibold text-[#111111]">
                          {profile.followersCount.toLocaleString()} followers
                        </p>
                      )}
                      {profile.engagementSummary && (
                        <p className="text-[#666666] mt-0.5">{profile.engagementSummary}</p>
                      )}
                    </div>
                  )}
                </div>

                {profile.profileUrl && (
                  <div className="pt-5 mt-5 border-t border-[#EAEAEA]">
                    <a
                      href={profile.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C3BFF] hover:text-[#592EE0]"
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
      </div>
    </section>
  )
}
