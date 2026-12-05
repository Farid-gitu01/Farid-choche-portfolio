'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { db } from '@/lib/firebase-db'
import { fileStorage } from '@/lib/firebase-storage'
import {
  ENGLISH_CATEGORIES,
  type EnglishCategory,
  type EnglishRecordingItem,
  type EnglishTopicItem,
} from '@/lib/growth-data'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
} from '@/components/admin/AdminUI'
import {
  CheckCircle2,
  Circle,
  Lock,
  Mic,
  Play,
  Plus,
  Square,
  Trash2,
  Upload,
} from 'lucide-react'

interface EnglishPracticeManagerProps {
  topics: EnglishTopicItem[]
  recordings: EnglishRecordingItem[]
  onStatus: (type: 'success' | 'error', text: string) => void
}

type TaskType = EnglishTopicItem['taskType']

const TASK_TYPES: TaskType[] = ['Topic', 'Daily Task', 'Speaking Challenge']

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function getExtensionFromMime(mime: string): string {
  if (mime.includes('ogg')) return 'ogg'
  if (mime.includes('mp4')) return 'm4a'
  if (mime.includes('mpeg')) return 'mp3'
  return 'webm'
}

export default function EnglishPracticeManager({
  topics,
  recordings,
  onStatus,
}: EnglishPracticeManagerProps) {
  const today = new Date().toISOString().slice(0, 10)

  // Topic CRUD state
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<EnglishCategory>('Technical Interview')
  const [taskType, setTaskType] = useState<TaskType>('Topic')
  const [description, setDescription] = useState('')
  const [instructions, setInstructions] = useState('')
  const [practiceDate, setPracticeDate] = useState(today)
  const [completed, setCompleted] = useState(false)
  const [privateNotes, setPrivateNotes] = useState('')
  const [savingTopic, setSavingTopic] = useState(false)

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  // Audio Recorder state
  const [selectedTopicId, setSelectedTopicId] = useState<string>('')
  const [recordingNotes, setRecordingNotes] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [recordedMime, setRecordedMime] = useState('audio/webm')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [micError, setMicError] = useState<string | null>(null)
  const [uploadingAudio, setUploadingAudio] = useState(false)

  // Playback state for saved recordings (private getBlob object URLs)
  const [playbackUrls, setPlaybackUrls] = useState<Record<string, string>>({})
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null)
  const [editingRecNotes, setEditingRecNotes] = useState<Record<string, string>>({})

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const timerRef = useRef<number | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const playbackUrlsRef = useRef<Record<string, string>>({})

  useEffect(() => {
    previewUrlRef.current = previewUrl
  }, [previewUrl])

  useEffect(() => {
    playbackUrlsRef.current = playbackUrls
  }, [playbackUrls])

  const stopMediaTracks = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        try {
          mediaRecorderRef.current.stop()
        } catch {
          // Ignore recorder stop errors on unmount
        }
      }
      stopMediaTracks()
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
      Object.values(playbackUrlsRef.current).forEach((url) => {
        URL.revokeObjectURL(url)
      })
    }
  }, [])

  const stats = useMemo(() => {
    const completedCount = topics.filter((t) => t.completed).length
    const totalDurationSec = recordings.reduce((sum, r) => sum + (r.durationSec || 0), 0)
    const uniqueDays = new Set([
      ...topics.filter((t) => t.completed && t.practiceDate).map((t) => t.practiceDate),
      ...recordings.map((r) => r.createdAt.slice(0, 10)).filter(Boolean),
    ])
    return {
      totalTopics: topics.length,
      completedCount,
      totalRecordings: recordings.length,
      totalDurationSec,
      practiceDays: uniqueDays.size,
    }
  }, [topics, recordings])

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return topics.filter((item) => {
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false
      if (q) {
        const match =
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [topics, categoryFilter, searchQuery])

  const selectedTopic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) ?? null,
    [topics, selectedTopicId]
  )

  const resetTopicForm = () => {
    setEditingTopicId(null)
    setTitle('')
    setCategory('Technical Interview')
    setTaskType('Topic')
    setDescription('')
    setInstructions('')
    setPracticeDate(new Date().toISOString().slice(0, 10))
    setCompleted(false)
    setPrivateNotes('')
  }

  const startEditTopic = (item: EnglishTopicItem) => {
    setEditingTopicId(item.id)
    setTitle(item.title)
    setCategory(item.category)
    setTaskType(item.taskType)
    setDescription(item.description)
    setInstructions(item.instructions)
    setPracticeDate(item.practiceDate || today)
    setCompleted(item.completed)
    setPrivateNotes(item.privateNotes)
  }

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      onStatus('error', 'Topic title is required.')
      return
    }
    setSavingTopic(true)
    try {
      const id = editingTopicId ?? `eng_topic_${Date.now()}`
      const existing = topics.find((t) => t.id === id)
      const now = new Date().toISOString()
      const entry: EnglishTopicItem = {
        id,
        title: title.trim(),
        category,
        taskType,
        description: description.trim(),
        instructions: instructions.trim(),
        practiceDate,
        completed,
        privateNotes: privateNotes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      await db.set(`adminData/englishPractice/topics/${id}`, entry)
      onStatus('success', editingTopicId ? 'Practice topic updated.' : 'Practice topic saved.')
      resetTopicForm()
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save practice topic.')
    } finally {
      setSavingTopic(false)
    }
  }

  const handleToggleTopicCompleted = async (item: EnglishTopicItem) => {
    try {
      const updated: EnglishTopicItem = {
        ...item,
        completed: !item.completed,
        updatedAt: new Date().toISOString(),
      }
      await db.set(`adminData/englishPractice/topics/${item.id}`, updated)
      onStatus(
        'success',
        updated.completed ? 'Marked topic completed.' : 'Marked topic in progress.'
      )
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to update status.')
    }
  }

  const handleDeleteTopic = async (item: EnglishTopicItem) => {
    if (!window.confirm(`Delete practice topic "${item.title}"?`)) return
    try {
      await db.set(`adminData/englishPractice/topics/${item.id}`, null)
      if (editingTopicId === item.id) resetTopicForm()
      if (selectedTopicId === item.id) setSelectedTopicId('')
      onStatus('success', 'Practice topic deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete topic.')
    }
  }

  const clearRecordedPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreviewUrl(null)
    setRecordedBlob(null)
    setElapsedSec(0)
  }

  const handleStartRecording = async () => {
    setMicError(null)
    if (
      typeof window === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function' ||
      typeof MediaRecorder === 'undefined'
    ) {
      const msg =
        'Audio recording is not supported in this browser or requires a secure (HTTPS / localhost) context.'
      setMicError(msg)
      onStatus('error', msg)
      return
    }

    clearRecordedPreview()

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : ''

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream)

      chunksRef.current = []
      const actualMime = recorder.mimeType || preferredMime || 'audio/webm'
      setRecordedMime(actualMime)

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: actualMime })
        chunksRef.current = []
        stopMediaTracks()
        setIsRecording(false)
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob)
          setRecordedBlob(blob)
          setPreviewUrl(url)
        }
      }

      recorder.onerror = () => {
        stopMediaTracks()
        setIsRecording(false)
        setMicError('Recording error occurred. Please check microphone permissions.')
      }

      mediaRecorderRef.current = recorder
      recorder.start(250)
      setIsRecording(true)
      setElapsedSec(0)
      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1)
      }, 1000)
    } catch (error) {
      stopMediaTracks()
      setIsRecording(false)
      const msg =
        error instanceof Error && error.name === 'NotAllowedError'
          ? 'Microphone access was denied. Enable microphone permissions to record.'
          : error instanceof Error
            ? error.message
            : 'Unable to access microphone.'
      setMicError(msg)
      onStatus('error', msg)
    }
  }

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    } else {
      stopMediaTracks()
      setIsRecording(false)
    }
  }

  const handleSaveRecording = async () => {
    if (!recordedBlob) {
      onStatus('error', 'Record audio before saving.')
      return
    }
    setUploadingAudio(true)
    try {
      const id = `eng_rec_${Date.now()}`
      const ext = getExtensionFromMime(recordedMime)
      const storagePath = `private/english-recordings/${id}.${ext}`
      await fileStorage.uploadPrivateBlob(storagePath, recordedBlob, recordedMime)

      const rec: EnglishRecordingItem = {
        id,
        topicId: selectedTopic?.id ?? '',
        topicTitle: selectedTopic?.title ?? 'Free Speaking Session',
        category: selectedTopic?.category ?? 'General Communication',
        storagePath,
        mimeType: recordedMime,
        durationSec: Math.max(1, elapsedSec),
        notes: recordingNotes.trim(),
        createdAt: new Date().toISOString(),
      }
      await db.set(`adminData/englishPractice/recordings/${id}`, rec)

      clearRecordedPreview()
      setRecordingNotes('')
      onStatus('success', 'Private speaking recording uploaded securely.')
    } catch (error) {
      onStatus(
        'error',
        error instanceof Error
          ? error.message
          : 'Failed to upload private recording. Ensure Storage rules are published.'
      )
    } finally {
      setUploadingAudio(false)
    }
  }

  const handleLoadPrivateAudio = async (rec: EnglishRecordingItem) => {
    if (playbackUrls[rec.id]) return
    setLoadingAudioId(rec.id)
    try {
      const objectUrl = await fileStorage.getPrivateBlobUrl(rec.storagePath)
      setPlaybackUrls((prev) => ({ ...prev, [rec.id]: objectUrl }))
    } catch (error) {
      onStatus(
        'error',
        error instanceof Error
          ? error.message
          : 'Could not load private audio blob. Check authentication and Storage rules.'
      )
    } finally {
      setLoadingAudioId(null)
    }
  }

  const handleSaveRecordingNotes = async (rec: EnglishRecordingItem) => {
    const nextNotes = editingRecNotes[rec.id] ?? rec.notes
    try {
      await db.set(`adminData/englishPractice/recordings/${rec.id}`, {
        ...rec,
        notes: nextNotes.trim(),
      })
      onStatus('success', 'Recording notes updated.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to save notes.')
    }
  }

  const handleDeleteRecording = async (rec: EnglishRecordingItem) => {
    if (!window.confirm('Delete this private speaking recording permanently?')) return
    try {
      await db.set(`adminData/englishPractice/recordings/${rec.id}`, null)
      if (rec.storagePath) {
        await fileStorage.delete(rec.storagePath).catch(() => undefined)
      }
      if (playbackUrls[rec.id]) {
        URL.revokeObjectURL(playbackUrls[rec.id])
        setPlaybackUrls((prev) => {
          const copy = { ...prev }
          delete copy[rec.id]
          return copy
        })
      }
      onStatus('success', 'Private recording deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete recording.')
    }
  }

  return (
    <div className="space-y-8">
      {/* Privacy Guarantee & Stats */}
      <div className={`${ADMIN_CARD_CLASS} bg-[#FAF8FF] border-[#6C3BFF]/25`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F1EDFF] text-[#6C3BFF] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111111]">
                English Speaking Practice — 100% Private Workspace
              </h2>
              <p className="text-sm text-[#666666] mt-0.5">
                Stored under authenticated paths (`adminData/englishPractice/*` and
                `private/english-recordings/*`) with blob playback only. Zero recordings, topics,
                or notes are exposed on the public portfolio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-white border border-[#EAEAEA] rounded-xl px-3 py-2">
              <p className="text-lg font-bold text-[#111111]">{stats.totalTopics}</p>
              <p className="text-xs text-[#666666]">Topics</p>
            </div>
            <div className="bg-white border border-[#EAEAEA] rounded-xl px-3 py-2">
              <p className="text-lg font-bold text-[#6C3BFF]">{stats.completedCount}</p>
              <p className="text-xs text-[#666666]">Completed</p>
            </div>
            <div className="bg-white border border-[#EAEAEA] rounded-xl px-3 py-2">
              <p className="text-lg font-bold text-[#111111]">{stats.totalRecordings}</p>
              <p className="text-xs text-[#666666]">Recordings</p>
            </div>
            <div className="bg-white border border-[#EAEAEA] rounded-xl px-3 py-2">
              <p className="text-lg font-bold text-[#111111]">
                {stats.practiceDays}d / {formatDuration(stats.totalDurationSec)}
              </p>
              <p className="text-xs text-[#666666]">Active / Time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Audio Recording Studio */}
      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-bold text-[#111111]">Private Voice Recording Studio</h3>
            <p className="text-sm text-[#666666]">
              Select a speaking topic or record a free practice session, preview playback, and upload
              directly to your private storage bucket.
            </p>
          </div>
          {isRecording && (
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              Recording {formatDuration(elapsedSec)}
            </span>
          )}
        </div>

        {micError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {micError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Practice Topic (Optional)
            </label>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              disabled={isRecording}
              className={ADMIN_INPUT_CLASS}
            >
              <option value="">Free Speaking Session</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.category}] {t.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Self-Review Notes
            </label>
            <input
              type="text"
              value={recordingNotes}
              onChange={(e) => setRecordingNotes(e.target.value)}
              placeholder="e.g., Pace improved, watch pronunciation on architecture terms"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        {selectedTopic && (
          <div className="mb-4 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6C3BFF] mb-1">
              {selectedTopic.category} · {selectedTopic.taskType}
            </p>
            <p className="text-sm font-semibold text-[#111111]">{selectedTopic.title}</p>
            {selectedTopic.instructions && (
              <p className="text-sm text-[#666666] mt-1">{selectedTopic.instructions}</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {!isRecording ? (
            <button
              type="button"
              onClick={handleStartRecording}
              className={ADMIN_BTN_PRIMARY}
            >
              <Mic className="w-4 h-4" />
              Start Recording
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopRecording}
              className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Square className="w-4 h-4" />
              Stop Recording ({formatDuration(elapsedSec)})
            </button>
          )}

          {recordedBlob && previewUrl && !isRecording && (
            <>
              <audio src={previewUrl} controls className="h-10 max-w-full" />
              <button
                type="button"
                onClick={handleSaveRecording}
                disabled={uploadingAudio}
                className={ADMIN_BTN_PRIMARY}
              >
                <Upload className="w-4 h-4" />
                {uploadingAudio ? 'Uploading...' : 'Save Private Recording'}
              </button>
              <button
                type="button"
                onClick={clearRecordedPreview}
                className={ADMIN_BTN_SECONDARY}
              >
                Discard
              </button>
            </>
          )}
        </div>
      </div>

      {/* Saved Private Recordings */}
      <div className={ADMIN_CARD_CLASS}>
        <h3 className="text-lg font-bold text-[#111111] mb-4">
          Private Recordings Library ({recordings.length})
        </h3>
        {recordings.length === 0 ? (
          <p className="text-sm text-[#666666]">
            No recordings saved yet. Record a speaking session above to build your private archive.
          </p>
        ) : (
          <div className="space-y-4">
            {recordings.map((rec) => {
              const audioUrl = playbackUrls[rec.id]
              const noteDraft = editingRecNotes[rec.id] ?? rec.notes
              return (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{rec.topicTitle}</p>
                      <p className="text-xs text-[#666666] mt-0.5">
                        {rec.category} · Duration {formatDuration(rec.durationSec)} ·{' '}
                        {rec.createdAt.slice(0, 10)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!audioUrl && (
                        <button
                          type="button"
                          onClick={() => handleLoadPrivateAudio(rec)}
                          disabled={loadingAudioId === rec.id}
                          className={ADMIN_BTN_SECONDARY}
                        >
                          <Play className="w-3.5 h-3.5" />
                          {loadingAudioId === rec.id ? 'Decrypting...' : 'Load Audio'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteRecording(rec)}
                        className={ADMIN_BTN_DANGER}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {audioUrl && <audio src={audioUrl} controls className="w-full h-10" />}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) =>
                        setEditingRecNotes((prev) => ({ ...prev, [rec.id]: e.target.value }))
                      }
                      placeholder="Add private self-evaluation notes..."
                      className={ADMIN_INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveRecordingNotes(rec)}
                      className={`${ADMIN_BTN_SECONDARY} shrink-0`}
                    >
                      Save Notes
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Topics / Daily Tasks / Speaking Challenges Form */}
      <form onSubmit={handleSaveTopic} className={ADMIN_CARD_CLASS}>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-[#111111]">
              {editingTopicId ? 'Edit Practice Topic' : 'Add Practice Topic / Daily Task'}
            </h3>
            <p className="text-sm text-[#666666]">
              Organize interview prompts, daily speaking exercises, and private feedback notes.
            </p>
          </div>
          {editingTopicId && (
            <button type="button" onClick={resetTopicForm} className={ADMIN_BTN_SECONDARY}>
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Walk me through your toughest React bug"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EnglishCategory)}
              className={ADMIN_INPUT_CLASS}
            >
              {ENGLISH_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Type</label>
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value as TaskType)}
              className={ADMIN_INPUT_CLASS}
            >
              {TASK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Context or scenario for this speaking exercise"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Speaking Instructions / Prompts
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., Speak for 2 minutes using STAR method without filler words"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Practice Date
            </label>
            <input
              type="date"
              value={practiceDate}
              onChange={(e) => setPracticeDate(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[#111111] mb-1.5">
              Private Notes & Key Vocabulary
            </label>
            <input
              type="text"
              value={privateNotes}
              onChange={(e) => setPrivateNotes(e.target.value)}
              placeholder="Personal feedback, phrases to reuse..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              className="rounded border-[#EAEAEA] text-[#6C3BFF] focus:ring-[#6C3BFF]"
            />
            Mark practice topic as completed
          </label>

          <button type="submit" disabled={savingTopic} className={ADMIN_BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            {savingTopic
              ? 'Saving...'
              : editingTopicId
                ? 'Update Topic'
                : 'Add Practice Topic'}
          </button>
        </div>
      </form>

      {/* Topics List */}
      <div className={ADMIN_CARD_CLASS}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h3 className="text-lg font-bold text-[#111111]">
            Speaking Topics & Challenges ({filteredTopics.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics..."
              className="px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-[#EAEAEA] bg-white text-[#111111]"
            >
              <option value="ALL">All Categories</option>
              {ENGLISH_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredTopics.length === 0 ? (
          <p className="text-sm text-[#666666]">No practice topics match the current filters.</p>
        ) : (
          <div className="space-y-3">
            {filteredTopics.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-[#F1EDFF] text-[#6C3BFF]">
                      {item.category}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-white border border-[#EAEAEA] text-[#444444]">
                      {item.taskType}
                    </span>
                    {item.practiceDate && (
                      <span className="text-xs text-[#666666]">{item.practiceDate}</span>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-[#111111]">{item.title}</h4>
                  {item.description && (
                    <p className="text-sm text-[#666666]">{item.description}</p>
                  )}
                  {item.instructions && (
                    <p className="text-xs text-[#444444]">Prompt: {item.instructions}</p>
                  )}
                  {item.privateNotes && (
                    <p className="text-xs text-[#666666] italic">Notes: {item.privateNotes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleTopicCompleted(item)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    {item.completed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Done
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5 text-[#666666]" />
                        Mark Done
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopicId(item.id)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Record
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditTopic(item)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTopic(item)}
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
  )
}
