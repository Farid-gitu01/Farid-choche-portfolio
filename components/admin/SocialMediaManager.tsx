'use client'

import { useMemo, useState } from 'react'
import { db } from '@/lib/firebase-db'
import { fileStorage } from '@/lib/firebase-storage'
import {
  SOCIAL_CONTENT_STATUSES,
  SOCIAL_PLATFORMS,
  toPublicSocialProfile,
  type SocialAccountEntry,
  type SocialContentStatus,
  type SocialPlatform,
  type SocialPostEntry,
} from '@/lib/growth-data'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  VisibilityBadge,
} from '@/components/admin/AdminUI'
import { Calendar, ExternalLink, Info, Plus, Upload } from 'lucide-react'

interface SocialMediaManagerProps {
  accounts: SocialAccountEntry[]
  posts: SocialPostEntry[]
  onStatus: (type: 'success' | 'error', text: string) => void
}

export default function SocialMediaManager({
  accounts,
  posts,
  onStatus,
}: SocialMediaManagerProps) {
  const [subTab, setSubTab] = useState<'accounts' | 'calendar'>('accounts')

  // Account Form
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null)
  const [platform, setPlatform] = useState<SocialPlatform>('instagram')
  const [accountName, setAccountName] = useState('')
  const [profileUrl, setProfileUrl] = useState('')
  const [profileImage, setProfileImage] = useState('')
  const [imageStoragePath, setImageStoragePath] = useState('')
  const [accountDescription, setAccountDescription] = useState('')
  const [followersCount, setFollowersCount] = useState<number>(0)
  const [engagementSummary, setEngagementSummary] = useState('')
  const [accountPrivateNotes, setAccountPrivateNotes] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [showMetricsPublicly, setShowMetricsPublicly] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [savingAccount, setSavingAccount] = useState(false)

  // Post / Calendar Form
  const [editingPostId, setEditingPostId] = useState<string | null>(null)
  const [postAccountId, setPostAccountId] = useState('')
  const [postPlatform, setPostPlatform] = useState<SocialPlatform>('instagram')
  const [postTitle, setPostTitle] = useState('')
  const [postStatus, setPostStatus] = useState<SocialContentStatus>('Idea')
  const [scheduledDate, setScheduledDate] = useState('')
  const [postDescription, setPostDescription] = useState('')
  const [postNotes, setPostNotes] = useState('')
  const [performanceNotes, setPerformanceNotes] = useState('')
  const [savingPost, setSavingPost] = useState(false)

  const [postPlatformFilter, setPostPlatformFilter] = useState<string>('ALL')
  const [postStatusFilter, setPostStatusFilter] = useState<string>('ALL')

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (postPlatformFilter !== 'ALL' && p.platform !== postPlatformFilter) return false
      if (postStatusFilter !== 'ALL' && p.status !== postStatusFilter) return false
      return true
    })
  }, [posts, postPlatformFilter, postStatusFilter])

  const resetAccountForm = () => {
    setEditingAccountId(null)
    setPlatform('instagram')
    setAccountName('')
    setProfileUrl('')
    setProfileImage('')
    setImageStoragePath('')
    setAccountDescription('')
    setFollowersCount(0)
    setEngagementSummary('')
    setAccountPrivateNotes('')
    setIsPublic(false)
    setShowMetricsPublicly(false)
  }

  const startEditAccount = (acc: SocialAccountEntry) => {
    setSubTab('accounts')
    setEditingAccountId(acc.id)
    setPlatform(acc.platform)
    setAccountName(acc.accountName)
    setProfileUrl(acc.profileUrl)
    setProfileImage(acc.profileImage ?? '')
    setImageStoragePath(acc.imageStoragePath ?? '')
    setAccountDescription(acc.description)
    setFollowersCount(acc.followersCount)
    setEngagementSummary(acc.engagementSummary)
    setAccountPrivateNotes(acc.privateNotes)
    setIsPublic(acc.isPublic)
    setShowMetricsPublicly(acc.showMetricsPublicly)
  }

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const { url, storagePath } = await fileStorage.uploadPublicImage('social-accounts', file)
      setProfileImage(url)
      setImageStoragePath(storagePath)
      onStatus('success', 'Profile image uploaded.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Image upload failed.')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!accountName.trim()) {
      onStatus('error', 'Account handle or name is required.')
      return
    }
    setSavingAccount(true)
    try {
      const id = editingAccountId ?? `soc_acc_${Date.now()}`
      const entry: SocialAccountEntry = {
        id,
        platform,
        accountName: accountName.trim(),
        profileUrl: profileUrl.trim(),
        profileImage: profileImage.trim() || undefined,
        imageStoragePath: imageStoragePath.trim() || undefined,
        description: accountDescription.trim(),
        followersCount: Math.max(0, Number(followersCount) || 0),
        engagementSummary: engagementSummary.trim(),
        privateNotes: accountPrivateNotes.trim(),
        isPublic,
        showMetricsPublicly,
        updatedAt: new Date().toISOString(),
      }
      await db.set(`adminData/socialMedia/accounts/${id}`, entry)
      if (entry.isPublic) {
        await db.set(`publicSocialProfiles/${id}`, toPublicSocialProfile(entry))
      } else {
        await db.set(`publicSocialProfiles/${id}`, null)
      }
      onStatus('success', editingAccountId ? 'Social account updated.' : 'Social account saved.')
      resetAccountForm()
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save account.')
    } finally {
      setSavingAccount(false)
    }
  }

  const handleToggleAccountPublic = async (acc: SocialAccountEntry) => {
    try {
      const updated: SocialAccountEntry = {
        ...acc,
        isPublic: !acc.isPublic,
        updatedAt: new Date().toISOString(),
      }
      await db.set(`adminData/socialMedia/accounts/${acc.id}`, updated)
      if (updated.isPublic) {
        await db.set(`publicSocialProfiles/${acc.id}`, toPublicSocialProfile(updated))
      } else {
        await db.set(`publicSocialProfiles/${acc.id}`, null)
      }
      onStatus(
        'success',
        updated.isPublic ? 'Social profile published.' : 'Social profile set to private.'
      )
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to update visibility.')
    }
  }

  const handleDeleteAccount = async (acc: SocialAccountEntry) => {
    if (!window.confirm(`Delete social account "${acc.accountName}"?`)) return
    try {
      await db.set(`adminData/socialMedia/accounts/${acc.id}`, null)
      await db.set(`publicSocialProfiles/${acc.id}`, null)
      if (acc.imageStoragePath) {
        await fileStorage.delete(acc.imageStoragePath).catch(() => undefined)
      }
      if (editingAccountId === acc.id) resetAccountForm()
      onStatus('success', 'Social account deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete account.')
    }
  }

  const resetPostForm = () => {
    setEditingPostId(null)
    setPostAccountId('')
    setPostPlatform('instagram')
    setPostTitle('')
    setPostStatus('Idea')
    setScheduledDate('')
    setPostDescription('')
    setPostNotes('')
    setPerformanceNotes('')
  }

  const startEditPost = (post: SocialPostEntry) => {
    setSubTab('calendar')
    setEditingPostId(post.id)
    setPostAccountId(post.accountId)
    setPostPlatform(post.platform)
    setPostTitle(post.title)
    setPostStatus(post.status)
    setScheduledDate(post.scheduledDate)
    setPostDescription(post.description)
    setPostNotes(post.notes)
    setPerformanceNotes(post.performanceNotes)
  }

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!postTitle.trim()) {
      onStatus('error', 'Content title or idea is required.')
      return
    }
    setSavingPost(true)
    try {
      const id = editingPostId ?? `soc_post_${Date.now()}`
      const existing = posts.find((p) => p.id === id)
      const now = new Date().toISOString()
      const entry: SocialPostEntry = {
        id,
        accountId: postAccountId,
        platform: postPlatform,
        title: postTitle.trim(),
        status: postStatus,
        scheduledDate,
        description: postDescription.trim(),
        notes: postNotes.trim(),
        performanceNotes: performanceNotes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      await db.set(`adminData/socialMedia/posts/${id}`, entry)
      onStatus('success', editingPostId ? 'Content item updated.' : 'Content item saved.')
      resetPostForm()
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save content item.')
    } finally {
      setSavingPost(false)
    }
  }

  const handleDeletePost = async (post: SocialPostEntry) => {
    if (!window.confirm(`Delete content item "${post.title}"?`)) return
    try {
      await db.set(`adminData/socialMedia/posts/${post.id}`, null)
      if (editingPostId === post.id) resetPostForm()
      onStatus('success', 'Content item deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete content item.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Integration Notice */}
      <div className="rounded-2xl border border-[#6C3BFF]/25 bg-[#FAF8FF] p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#6C3BFF] shrink-0 mt-0.5" />
        <div className="text-sm text-[#444444]">
          <p className="font-semibold text-[#111111]">
            Manual Social Media Management Mode (Instagram, Facebook, Pinterest)
          </p>
          <p className="mt-0.5 text-[#666666]">
            External Meta / Pinterest OAuth credentials are not configured, so accounts, metrics,
            and content calendar schedules are tracked manually here. Only accounts explicitly marked
            Public appear in the portfolio showcase.
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('accounts')}
          className={subTab === 'accounts' ? ADMIN_BTN_PRIMARY : ADMIN_BTN_SECONDARY}
        >
          Accounts & Metrics ({accounts.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('calendar')}
          className={subTab === 'calendar' ? ADMIN_BTN_PRIMARY : ADMIN_BTN_SECONDARY}
        >
          <Calendar className="w-4 h-4" />
          Content Calendar & Ideas ({posts.length})
        </button>
      </div>

      {subTab === 'accounts' ? (
        <div className="space-y-8">
          <form onSubmit={handleSaveAccount} className={ADMIN_CARD_CLASS}>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-[#111111]">
                  {editingAccountId ? 'Edit Social Account' : 'Add Social Account'}
                </h2>
                <p className="text-sm text-[#666666]">
                  Track your Instagram, Facebook, and Pinterest profiles and choose whether they
                  appear publicly.
                </p>
              </div>
              {editingAccountId && (
                <button type="button" onClick={resetAccountForm} className={ADMIN_BTN_SECONDARY}>
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Account Name / Handle *
                </label>
                <input
                  type="text"
                  required
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="e.g., @farid.builds"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Profile URL
                </label>
                <input
                  type="url"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  placeholder="https://instagram.com/..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Followers Count (Manual)
                </label>
                <input
                  type="number"
                  min={0}
                  value={followersCount}
                  onChange={(e) => setFollowersCount(Number(e.target.value) || 0)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Engagement Summary
                </label>
                <input
                  type="text"
                  value={engagementSummary}
                  onChange={(e) => setEngagementSummary(e.target.value)}
                  placeholder="e.g., 4.8% avg reach / weekly coding reels"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Profile Image
                </label>
                <div className="flex items-center gap-2">
                  <label className={`${ADMIN_BTN_SECONDARY} cursor-pointer`}>
                    <Upload className="w-4 h-4" />
                    {uploadingImage ? 'Uploading...' : 'Upload Avatar'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadAvatar}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>
                  {profileImage && (
                    <img
                      src={profileImage}
                      alt="Profile preview"
                      className="w-10 h-10 rounded-full object-cover border border-[#EAEAEA]"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Public Bio / Focus Description
                </label>
                <textarea
                  rows={2}
                  value={accountDescription}
                  onChange={(e) => setAccountDescription(e.target.value)}
                  placeholder="Content focus shared on this profile..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Private Growth Notes
                </label>
                <textarea
                  rows={2}
                  value={accountPrivateNotes}
                  onChange={(e) => setAccountPrivateNotes(e.target.value)}
                  placeholder="Private posting experiments, analytics notes..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex items-center gap-2 text-sm text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="rounded border-[#EAEAEA] text-[#6C3BFF] focus:ring-[#6C3BFF]"
                  />
                  Show profile in public showcase
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showMetricsPublicly}
                    onChange={(e) => setShowMetricsPublicly(e.target.checked)}
                    disabled={!isPublic}
                    className="rounded border-[#EAEAEA] text-[#6C3BFF] focus:ring-[#6C3BFF]"
                  />
                  Also display follower & engagement summary publicly
                </label>
              </div>

              <button type="submit" disabled={savingAccount} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                {savingAccount
                  ? 'Saving...'
                  : editingAccountId
                    ? 'Update Account'
                    : 'Save Account'}
              </button>
            </div>
          </form>

          {/* Accounts List */}
          <div className={ADMIN_CARD_CLASS}>
            <h3 className="text-lg font-bold text-[#111111] mb-4">
              Managed Social Accounts ({accounts.length})
            </h3>
            {accounts.length === 0 ? (
              <p className="text-sm text-[#666666]">
                No social media accounts added yet. Use the form above to track Instagram, Facebook,
                or Pinterest.
              </p>
            ) : (
              <div className="space-y-3">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      {acc.profileImage && (
                        <img
                          src={acc.profileImage}
                          alt={acc.accountName}
                          className="w-12 h-12 rounded-full object-cover border border-[#EAEAEA] shrink-0"
                        />
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 text-xs font-semibold uppercase rounded-full bg-[#F1EDFF] text-[#6C3BFF]">
                            {acc.platform}
                          </span>
                          <span className="font-semibold text-sm text-[#111111]">
                            {acc.accountName}
                          </span>
                          <VisibilityBadge isPublic={acc.isPublic} />
                        </div>
                        {acc.description && (
                          <p className="text-sm text-[#666666]">{acc.description}</p>
                        )}
                        <p className="text-xs text-[#666666]">
                          Followers: {acc.followersCount.toLocaleString()}
                          {acc.engagementSummary ? ` · ${acc.engagementSummary}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {acc.profileUrl && (
                        <a
                          href={acc.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={ADMIN_BTN_SECONDARY}
                        >
                          Open <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleAccountPublic(acc)}
                        className={ADMIN_BTN_SECONDARY}
                      >
                        {acc.isPublic ? 'Make Private' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditAccount(acc)}
                        className={ADMIN_BTN_SECONDARY}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAccount(acc)}
                        className={ADMIN_BTN_DANGER}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <form onSubmit={handleSavePost} className={ADMIN_CARD_CLASS}>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-[#111111]">
                  {editingPostId ? 'Edit Content Calendar Item' : 'Plan Content / Post Idea'}
                </h2>
                <p className="text-sm text-[#666666]">
                  Private content planning board for Instagram, Facebook, and Pinterest.
                </p>
              </div>
              {editingPostId && (
                <button type="button" onClick={resetPostForm} className={ADMIN_BTN_SECONDARY}>
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Post Title / Hook *
                </label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g., 3 Tailwind v4 layout tricks carousel"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">Platform</label>
                <select
                  value={postPlatform}
                  onChange={(e) => setPostPlatform(e.target.value as SocialPlatform)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">Status</label>
                <select
                  value={postStatus}
                  onChange={(e) => setPostStatus(e.target.value as SocialContentStatus)}
                  className={ADMIN_INPUT_CLASS}
                >
                  {SOCIAL_CONTENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Linked Account
                </label>
                <select
                  value={postAccountId}
                  onChange={(e) => setPostAccountId(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="">General / Unassigned</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      [{acc.platform}] {acc.accountName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Target / Scheduled Date
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Performance Notes
                </label>
                <input
                  type="text"
                  value={performanceNotes}
                  onChange={(e) => setPerformanceNotes(e.target.value)}
                  placeholder="Reach, saves, feedback..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Caption / Description
                </label>
                <textarea
                  rows={2}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  placeholder="Draft caption or carousel outline..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111] mb-1.5">
                  Production Notes & Hashtags
                </label>
                <textarea
                  rows={2}
                  value={postNotes}
                  onChange={(e) => setPostNotes(e.target.value)}
                  placeholder="Asset checklist, design links..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={savingPost} className={ADMIN_BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                {savingPost
                  ? 'Saving...'
                  : editingPostId
                    ? 'Update Content Item'
                    : 'Save Content Item'}
              </button>
            </div>
          </form>

          {/* Content Items List */}
          <div className={ADMIN_CARD_CLASS}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h3 className="text-lg font-bold text-[#111111]">
                Content Pipeline ({filteredPosts.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={postPlatformFilter}
                  onChange={(e) => setPostPlatformFilter(e.target.value)}
                  className="px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
                >
                  <option value="ALL">All Platforms</option>
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <select
                  value={postStatusFilter}
                  onChange={(e) => setPostStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
                >
                  <option value="ALL">All Statuses</option>
                  {SOCIAL_CONTENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredPosts.length === 0 ? (
              <p className="text-sm text-[#666666]">No content items match the selected filters.</p>
            ) : (
              <div className="space-y-3">
                {filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 text-xs font-semibold uppercase rounded-full bg-[#F1EDFF] text-[#6C3BFF]">
                          {post.platform}
                        </span>
                        <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-white border border-[#EAEAEA] text-[#444444]">
                          {post.status}
                        </span>
                        {post.scheduledDate && (
                          <span className="text-xs text-[#666666]">{post.scheduledDate}</span>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-[#111111]">{post.title}</h4>
                      {post.description && (
                        <p className="text-sm text-[#666666]">{post.description}</p>
                      )}
                      {post.performanceNotes && (
                        <p className="text-xs text-[#444444]">
                          Performance: {post.performanceNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditPost(post)}
                        className={ADMIN_BTN_SECONDARY}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post)}
                        className={ADMIN_BTN_DANGER}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
