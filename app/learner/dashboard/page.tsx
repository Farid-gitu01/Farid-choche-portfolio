'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLearnerAuth } from '@/components/LearnerAuthProvider'
import { authService } from '@/lib/firebase-auth'
import { db } from '@/lib/firebase-db'
import {
  buildSafeAppendPatchForPath,
  buildSafeUpdatePatchForPath,
  computeDailyTargetStats,
  computeLearnerPathStats,
  DEFAULT_LEARNER_PROFILE,
  findResumeTarget,
  getTodayDateKey,
  parseLearnerAssignments,
  parseLearnerAttendance,
  parseLearnerDailyTargets,
  parseLearnerHistory,
  parseLearnerMilestones,
  parseLearnerNotes,
  parseLearnerPaths,
  parseLearnerPracticeRecords,
  parseLearnerProfileSettings,
  parseLearnerProjects,
  parseLearnerStandaloneResources,
  parseLearnerTechnologies,
  type LearnerAssignment,
  type LearnerAttendanceRecord,
  type LearnerDailyTarget,
  type LearnerHistoryEntry,
  type LearnerHistoryKind,
  type LearnerMilestone,
  type LearnerModule,
  type LearnerPath,
  type LearnerPracticeRecord,
  type LearnerProfileSettings,
  type LearnerProject,
  type LearnerResource,
  type LearnerStandaloneResource,
  type LearnerTask,
  type LearnerTechnology,
  type LearnerTopic,
  type LearnerNote,
  type ValidatedSyllabusPreview,
} from '@/lib/learner-data'
import { LearnerSidebar, type LearnerTab } from '@/components/learner/LearnerSidebar'
import { OverviewSection } from '@/components/learner/OverviewSection'
import {
  DsaTrackSection,
  LearningPathsSection,
  MernTrackSection,
} from '@/components/learner/SyllabusTracksSection'
import { CsFundamentalsSection } from '@/components/learner/CsFundamentalsSection'
import {
  ModulesSection,
  TopicLearningSection,
} from '@/components/learner/CurriculumSection'
import {
  AssignmentsSection,
  DailyTargetsSection,
  PracticeSection,
} from '@/components/learner/DailyWorkflowSection'
import {
  ProjectTrackingSection,
  ResourcesAndNotesSection,
} from '@/components/learner/ProjectsAndResourcesSection'
import {
  GoalsAndMilestonesSection,
  LearningHistorySection,
  ProfileSettingsSection,
  ProgressAnalyticsSection,
} from '@/components/learner/InsightsAndGoalsSection'
import { Menu, X } from 'lucide-react'

export default function LearnerDashboardPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useLearnerAuth()

  const [activeTab, setActiveTab] = useState<LearnerTab>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [paths, setPaths] = useState<LearnerPath[]>([])
  const [technologies, setTechnologies] = useState<LearnerTechnology[]>([])
  const [milestones, setMilestones] = useState<LearnerMilestone[]>([])
  const [dailyTargets, setDailyTargets] = useState<LearnerDailyTarget[]>([])
  const [assignments, setAssignments] = useState<LearnerAssignment[]>([])
  const [practiceRecords, setPracticeRecords] = useState<LearnerPracticeRecord[]>([])
  const [projects, setProjects] = useState<LearnerProject[]>([])
  const [notes, setNotes] = useState<LearnerNote[]>([])
  const [standaloneResources, setStandaloneResources] = useState<LearnerStandaloneResource[]>([])
  const [history, setHistory] = useState<LearnerHistoryEntry[]>([])
  const [attendance, setAttendance] = useState<Record<string, LearnerAttendanceRecord>>({})
  const [profile, setProfile] = useState<LearnerProfileSettings>(DEFAULT_LEARNER_PROFILE)

  const [selectedPathId, setSelectedPathId] = useState<string>('')
  const [selectedModId, setSelectedModId] = useState<string>('')
  const [selectedTopicId, setSelectedTopicId] = useState<string>('')

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text })
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev))
    }, 4500)
  }

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/learner/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (authLoading || !user) return

    const basePath = `learnerData/${user.uid}`
    const safetyTimer = window.setTimeout(() => setLoading(false), 3500)
    const handleSubError = (err: Error) => {
      window.clearTimeout(safetyTimer)
      setStatusMessage({
        type: 'error',
        text: err.message || 'Permission denied reading private learner workspace.',
      })
      setLoading(false)
    }

    const unsubs = [
      db.subscribe(
        `${basePath}/paths`,
        (raw) => {
          window.clearTimeout(safetyTimer)
          setPaths(parseLearnerPaths(raw))
          setLoading(false)
        },
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/technologies`,
        (raw) => setTechnologies(parseLearnerTechnologies(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/goals`,
        (raw) => setMilestones(parseLearnerMilestones(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/dailyTargets`,
        (raw) => setDailyTargets(parseLearnerDailyTargets(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/assignments`,
        (raw) => setAssignments(parseLearnerAssignments(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/practice`,
        (raw) => setPracticeRecords(parseLearnerPracticeRecords(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/projects`,
        (raw) => setProjects(parseLearnerProjects(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/notes`,
        (raw) => setNotes(parseLearnerNotes(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/resources`,
        (raw) => setStandaloneResources(parseLearnerStandaloneResources(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/history`,
        (raw) => setHistory(parseLearnerHistory(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/attendance`,
        (raw) => setAttendance(parseLearnerAttendance(raw)),
        { onError: handleSubError }
      ),
      db.subscribe(
        `${basePath}/profile`,
        (raw) => setProfile(parseLearnerProfileSettings(raw)),
        { onError: handleSubError }
      ),
    ]

    return () => {
      window.clearTimeout(safetyTimer)
      for (const unsub of unsubs) {
        if (unsub) unsub()
      }
    }
  }, [user, authLoading])

  const activePath = useMemo(
    () => paths.find((p) => p.id === selectedPathId) ?? paths[0] ?? null,
    [paths, selectedPathId]
  )

  const activeModules = useMemo(
    () =>
      activePath
        ? Object.values(activePath.modules || {}).sort((a, b) => a.order - b.order)
        : [],
    [activePath]
  )

  const activeModule = useMemo(
    () => activeModules.find((m) => m.id === selectedModId) ?? activeModules[0] ?? null,
    [activeModules, selectedModId]
  )

  const activeTopics = useMemo(
    () =>
      activeModule
        ? Object.values(activeModule.topics || {}).sort((a, b) => a.order - b.order)
        : [],
    [activeModule]
  )

  const activeTopic = useMemo(
    () => activeTopics.find((t) => t.id === selectedTopicId) ?? activeTopics[0] ?? null,
    [activeTopics, selectedTopicId]
  )

  const todayPendingCount = useMemo(
    () => computeDailyTargetStats(dailyTargets).todayPending,
    [dailyTargets]
  )

  const recordHistory = async (params: {
    kind: LearnerHistoryKind
    action: string
    title: string
    detail?: string
    track?: string
    durationMinutes?: number
    dateKey?: string
  }) => {
    if (!user) return
    const now = new Date().toISOString()
    const id = `hist_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    const entry: LearnerHistoryEntry = {
      id,
      kind: params.kind,
      action: params.action,
      title: params.title,
      timestamp: now,
      dateKey: params.dateKey || getTodayDateKey(),
      ...(params.detail ? { detail: params.detail } : {}),
      ...(params.track ? { track: params.track } : {}),
      ...(typeof params.durationMinutes === 'number' && params.durationMinutes > 0
        ? { durationMinutes: params.durationMinutes }
        : {}),
    }
    try {
      await db.set(`learnerData/${user.uid}/history/${id}`, entry)
    } catch {
      // Non-blocking activity log
    }
  }

  const handleLogout = async () => {
    try {
      await authService.signOut()
      router.replace('/login')
    } catch (error) {
      console.error('Learner logout error:', error)
    }
  }

  const handleNavigate = (tab: LearnerTab) => {
    setActiveTab(tab)
    setMobileMenuOpen(false)
  }

  const handleResumeTopic = (pathId: string, modId: string, topicId: string) => {
    setSelectedPathId(pathId)
    setSelectedModId(modId)
    setSelectedTopicId(topicId)
    setActiveTab('topics')
    setMobileMenuOpen(false)
  }

  const persistPathUpdate = async (updatedPath: LearnerPath, successMsg?: string) => {
    if (!user) return
    try {
      const stats = computeLearnerPathStats(updatedPath)
      const nextStatus: LearnerPath['status'] =
        stats.totalTopics > 0 &&
        stats.completedTopics === stats.totalTopics &&
        (stats.totalTasks === 0 || stats.completedTasks === stats.totalTasks)
          ? 'Completed'
          : stats.completedTopics > 0 || stats.completedTasks > 0
            ? 'In Progress'
            : updatedPath.status

      const payload: LearnerPath = {
        ...updatedPath,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      }
      await db.set(`learnerData/${user.uid}/paths/${payload.id}`, payload)
      if (successMsg) showStatus('success', successMsg)
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save changes.')
    }
  }

  // Learning Paths
  const handleSavePath = async (entry: LearnerPath) => {
    if (!user) return
    await db.set(`learnerData/${user.uid}/paths/${entry.id}`, entry)
    setSelectedPathId(entry.id)
  }

  const handleAppendSyllabus = async (preview: ValidatedSyllabusPreview) => {
    if (!user) return
    const rawExisting = await db.read<unknown>(
      `learnerData/${user.uid}/paths/${preview.targetPathId}`
    )
    const parsedLive = rawExisting
      ? parseLearnerPaths({ [preview.targetPathId]: rawExisting })[0]
      : paths.find((p) => p.id === preview.targetPathId)
    if (!parsedLive) {
      throw new Error(`Target learning path "${preview.targetPathId}" no longer exists.`)
    }

    const { patch, appendedModulesCount, appendedTopicsCount, appendedAssignmentsCount } =
      buildSafeAppendPatchForPath(parsedLive, preview)

    await db.update(`learnerData/${user.uid}/paths/${parsedLive.id}`, patch)
    setSelectedPathId(parsedLive.id)
    await recordHistory({
      kind: 'topic',
      action: 'Appended Syllabus Modules',
      title: `${parsedLive.title}: +${appendedModulesCount} modules`,
      detail: `Appended ${appendedTopicsCount} topics and ${appendedAssignmentsCount} assignments without altering existing progress.`,
      track: parsedLive.track || parsedLive.technology,
    })
  }

  const handleUpdateSyllabus = async (preview: ValidatedSyllabusPreview) => {
    if (!user) return
    const rawExisting = await db.read<unknown>(
      `learnerData/${user.uid}/paths/${preview.targetPathId}`
    )
    const parsedLive = rawExisting
      ? parseLearnerPaths({ [preview.targetPathId]: rawExisting })[0]
      : paths.find((p) => p.id === preview.targetPathId)
    if (!parsedLive) {
      throw new Error(`Target learning path "${preview.targetPathId}" no longer exists.`)
    }

    const { patch, updatedModulesCount, updatedTopicsCount, addedModulesCount, addedTopicsCount } =
      buildSafeUpdatePatchForPath(parsedLive, preview)

    await db.update(`learnerData/${user.uid}/paths/${parsedLive.id}`, patch)
    setSelectedPathId(parsedLive.id)
    await recordHistory({
      kind: 'topic',
      action: 'Updated Syllabus Content',
      title: `${parsedLive.title}: ${updatedModulesCount} modules refreshed`,
      detail: `Updated ${updatedTopicsCount} topics and added ${addedModulesCount} modules / ${addedTopicsCount} topics (progress preserved).`,
      track: parsedLive.track || parsedLive.technology,
    })
  }

  const handleMarkAttendance = async (params: {
    date: string
    status: LearnerAttendanceRecord['status']
    studyMinutes?: number
    focusTrack?: string
    notes?: string
    source: 'manual' | 'correction'
  }) => {
    if (!user) return
    const todayKey = getTodayDateKey()
    if (params.date > todayKey) {
      showStatus('error', 'Future dates cannot be marked for attendance.')
      return
    }
    const existing = attendance[params.date]
    if (existing?.status === 'present' && params.source === 'manual') {
      showStatus('error', `Attendance for ${params.date} is already recorded.`)
      return
    }
    const now = new Date().toISOString()
    const payload: LearnerAttendanceRecord = {
      date: params.date,
      status: params.status,
      recordedAt: existing?.recordedAt || now,
      updatedAt: now,
      source: params.source,
    }
    if (params.studyMinutes && params.studyMinutes > 0) payload.studyMinutes = params.studyMinutes
    if (params.focusTrack) payload.focusTrack = params.focusTrack
    if (params.notes) payload.notes = params.notes

    await db.set(`learnerData/${user.uid}/attendance/${params.date}`, payload)
    await recordHistory({
      kind: 'session',
      action: 'Attendance Marked',
      title: `Attendance recorded for ${params.date}`,
      track: params.focusTrack,
      durationMinutes: params.studyMinutes,
      detail: params.notes,
      dateKey: params.date,
    })
    showStatus('success', `Attendance recorded for ${params.date}.`)
  }

  const handleCorrectPastAttendance = async (params: {
    date: string
    status: LearnerAttendanceRecord['status']
    studyMinutes?: number
    focusTrack?: string
    notes?: string
  }) => {
    if (!user) return
    const todayKey = getTodayDateKey()
    if (params.date >= todayKey) {
      showStatus('error', 'Past correction applies only to dates strictly before today.')
      return
    }
    const existing = attendance[params.date]
    const now = new Date().toISOString()
    const payload: LearnerAttendanceRecord = {
      date: params.date,
      status: params.status,
      recordedAt: existing?.recordedAt || now,
      updatedAt: now,
      source: 'correction',
    }
    if (params.studyMinutes && params.studyMinutes > 0) payload.studyMinutes = params.studyMinutes
    if (params.focusTrack) payload.focusTrack = params.focusTrack
    if (params.notes) payload.notes = params.notes

    await db.set(`learnerData/${user.uid}/attendance/${params.date}`, payload)
    await recordHistory({
      kind: 'session',
      action: 'Attendance Correction',
      title: `Updated ${params.date} → ${params.status}`,
      track: params.focusTrack,
      durationMinutes: params.studyMinutes,
      detail: params.notes,
      dateKey: params.date,
    })
    showStatus('success', `Attendance record for ${params.date} updated safely.`)
  }

  const handleDeletePath = async (p: LearnerPath) => {
    if (!user) return
    if (!window.confirm(`Delete learning path "${p.title}"?`)) return
    try {
      await db.set(`learnerData/${user.uid}/paths/${p.id}`, null)
      if (selectedPathId === p.id) setSelectedPathId('')
      showStatus('success', 'Learning path deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete learning path.')
    }
  }

  // Modules
  const handleAddModule = async (
    path: LearnerPath,
    title: string,
    description: string,
    dayRange: string
  ) => {
    const modId = `mod_${Date.now()}`
    const newMod: LearnerModule = {
      id: modId,
      title,
      description,
      order: Object.keys(path.modules || {}).length + 1,
      topics: {},
      ...(dayRange ? { dayRange } : {}),
    }
    await persistPathUpdate(
      {
        ...path,
        modules: { ...(path.modules || {}), [modId]: newMod },
      },
      'Module added.'
    )
    setSelectedModId(modId)
  }

  const handleDeleteModule = async (path: LearnerPath, modId: string) => {
    const nextModules = { ...(path.modules || {}) }
    delete nextModules[modId]
    await persistPathUpdate({ ...path, modules: nextModules }, 'Module removed.')
    if (selectedModId === modId) setSelectedModId('')
  }

  // Topics
  const handleAddTopic = async (
    path: LearnerPath,
    mod: LearnerModule,
    submodule: string,
    title: string,
    notesText: string,
    dayNumber?: number
  ) => {
    const topicId = `topic_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    const newTopic: LearnerTopic = {
      id: topicId,
      submodule,
      title,
      order: Object.keys(mod.topics || {}).length + 1,
      completed: false,
      notes: notesText,
      tasks: {},
      resources: [],
      ...(typeof dayNumber === 'number' && Number.isFinite(dayNumber) && dayNumber > 0
        ? { dayNumber }
        : {}),
    }
    await persistPathUpdate(
      {
        ...path,
        modules: {
          ...path.modules,
          [mod.id]: {
            ...mod,
            topics: { ...(mod.topics || {}), [topicId]: newTopic },
          },
        },
      },
      'Topic added.'
    )
    setSelectedTopicId(topicId)
  }

  const handleToggleTopic = async (path: LearnerPath, modId: string, topicId: string) => {
    const mod = path.modules[modId]
    const topic = mod?.topics?.[topicId]
    if (!mod || !topic) return
    const nextCompleted = !topic.completed
    const updatedTopic: LearnerTopic = {
      ...topic,
      completed: nextCompleted,
    }
    if (nextCompleted) {
      updatedTopic.completedAt = new Date().toISOString()
    } else {
      delete updatedTopic.completedAt
    }
    await persistPathUpdate({
      ...path,
      modules: {
        ...path.modules,
        [modId]: {
          ...mod,
          topics: {
            ...mod.topics,
            [topicId]: updatedTopic,
          },
        },
      },
    })
    if (nextCompleted) {
      await recordHistory({
        kind: 'topic',
        action: 'Completed Topic',
        title: topic.title,
        detail: `${path.title} → ${mod.title}`,
        track: path.technology,
      })
    }
  }

  const handleSaveTopicNotes = async (
    path: LearnerPath,
    modId: string,
    topicId: string,
    notesText: string
  ) => {
    const mod = path.modules[modId]
    const topic = mod?.topics?.[topicId]
    if (!mod || !topic) return
    await persistPathUpdate(
      {
        ...path,
        modules: {
          ...path.modules,
          [modId]: {
            ...mod,
            topics: {
              ...mod.topics,
              [topicId]: { ...topic, notes: notesText },
            },
          },
        },
      },
      'Topic study notes saved.'
    )
  }

  const handleDeleteTopic = async (path: LearnerPath, modId: string, topicId: string) => {
    const mod = path.modules[modId]
    if (!mod) return
    const nextTopics = { ...(mod.topics || {}) }
    delete nextTopics[topicId]
    await persistPathUpdate(
      {
        ...path,
        modules: { ...path.modules, [modId]: { ...mod, topics: nextTopics } },
      },
      'Topic deleted.'
    )
    if (selectedTopicId === topicId) setSelectedTopicId('')
  }

  const handleToggleImportedAssignment = async (
    path: LearnerPath,
    assignmentId: string,
    moduleId?: string
  ) => {
    const now = new Date().toISOString()
    if (moduleId) {
      const mod = path.modules?.[moduleId]
      const target = mod?.assignments?.[assignmentId]
      if (!mod || !target) return
      const nextCompleted = !target.completed
      const updatedAssignment = {
        ...target,
        completed: nextCompleted,
        ...(nextCompleted ? { completedAt: now } : {}),
      }
      if (!nextCompleted) delete updatedAssignment.completedAt
      await persistPathUpdate({
        ...path,
        modules: {
          ...path.modules,
          [moduleId]: {
            ...mod,
            assignments: {
              ...mod.assignments,
              [assignmentId]: updatedAssignment,
            },
          },
        },
      })
      if (nextCompleted) {
        await recordHistory({
          kind: 'assignment',
          action: 'Completed Module Assignment',
          title: target.title,
          detail: `${path.title} → ${mod.title}`,
          track: path.technology,
        })
      }
      return
    }

    const target = path.assignments?.[assignmentId]
    if (!target) return
    const nextCompleted = !target.completed
    const updatedAssignment = {
      ...target,
      completed: nextCompleted,
      ...(nextCompleted ? { completedAt: now } : {}),
    }
    if (!nextCompleted) delete updatedAssignment.completedAt
    await persistPathUpdate({
      ...path,
      assignments: {
        ...path.assignments,
        [assignmentId]: updatedAssignment,
      },
    })
    if (nextCompleted) {
      await recordHistory({
        kind: 'assignment',
        action: 'Completed Syllabus Assignment',
        title: target.title,
        detail: path.title,
        track: path.technology,
      })
    }
  }

  const handleToggleReinforcementTask = async (path: LearnerPath, taskId: string) => {
    const buf = path.reinforcementBuffer
    const target = buf?.tasks?.[taskId]
    if (!buf || !target) return
    const nextCompleted = !target.completed
    const updatedItem = {
      ...target,
      completed: nextCompleted,
      ...(nextCompleted ? { completedAt: new Date().toISOString() } : {}),
    }
    if (!nextCompleted) delete updatedItem.completedAt
    await persistPathUpdate({
      ...path,
      reinforcementBuffer: {
        ...buf,
        tasks: {
          ...buf.tasks,
          [taskId]: updatedItem,
        },
      },
    })
    if (nextCompleted) {
      await recordHistory({
        kind: 'task',
        action: 'Completed Reinforcement Task',
        title: target.title,
        detail: `${path.title} → ${buf.title}`,
        track: path.technology,
      })
    }
  }

  // Topic Tasks & Resources
  const handleAddTopicTask = async (
    path: LearnerPath,
    mod: LearnerModule,
    topic: LearnerTopic,
    title: string,
    taskType: LearnerTask['taskType'],
    dueDate: string
  ) => {
    const taskId = `task_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    const task: LearnerTask = {
      id: taskId,
      title,
      taskType,
      completed: false,
      updatedAt: new Date().toISOString(),
      ...(dueDate ? { dueDate } : {}),
    }
    await persistPathUpdate(
      {
        ...path,
        modules: {
          ...path.modules,
          [mod.id]: {
            ...mod,
            topics: {
              ...mod.topics,
              [topic.id]: {
                ...topic,
                tasks: { ...(topic.tasks || {}), [taskId]: task },
              },
            },
          },
        },
      },
      'Task added.'
    )
  }

  const handleToggleTopicTask = async (
    path: LearnerPath,
    modId: string,
    topicId: string,
    taskId: string
  ) => {
    const mod = path.modules[modId]
    const topic = mod?.topics?.[topicId]
    const task = topic?.tasks?.[taskId]
    if (!mod || !topic || !task) return
    const nextCompleted = !task.completed
    await persistPathUpdate({
      ...path,
      modules: {
        ...path.modules,
        [modId]: {
          ...mod,
          topics: {
            ...mod.topics,
            [topicId]: {
              ...topic,
              tasks: {
                ...topic.tasks,
                [taskId]: {
                  ...task,
                  completed: nextCompleted,
                  updatedAt: new Date().toISOString(),
                },
              },
            },
          },
        },
      },
    })
    if (nextCompleted) {
      await recordHistory({
        kind: 'task',
        action: `Completed ${task.taskType}`,
        title: task.title,
        detail: `${path.title} → ${topic.title}`,
        track: path.technology,
      })
    }
  }

  const handleDeleteTopicTask = async (
    path: LearnerPath,
    modId: string,
    topicId: string,
    taskId: string
  ) => {
    const mod = path.modules[modId]
    const topic = mod?.topics?.[topicId]
    if (!mod || !topic) return
    const nextTasks = { ...(topic.tasks || {}) }
    delete nextTasks[taskId]
    await persistPathUpdate(
      {
        ...path,
        modules: {
          ...path.modules,
          [modId]: {
            ...mod,
            topics: { ...mod.topics, [topicId]: { ...topic, tasks: nextTasks } },
          },
        },
      },
      'Task deleted.'
    )
  }

  const handleAddTopicResource = async (
    path: LearnerPath,
    mod: LearnerModule,
    topic: LearnerTopic,
    title: string,
    url: string,
    type: LearnerResource['type']
  ) => {
    const res: LearnerResource = { id: `res_${Date.now()}`, title, url, type }
    await persistPathUpdate(
      {
        ...path,
        modules: {
          ...path.modules,
          [mod.id]: {
            ...mod,
            topics: {
              ...mod.topics,
              [topic.id]: { ...topic, resources: [...(topic.resources || []), res] },
            },
          },
        },
      },
      'Resource added.'
    )
  }

  const handleRemoveTopicResource = async (
    path: LearnerPath,
    modId: string,
    topicId: string,
    resId: string
  ) => {
    const mod = path.modules[modId]
    const topic = mod?.topics?.[topicId]
    if (!mod || !topic) return
    await persistPathUpdate(
      {
        ...path,
        modules: {
          ...path.modules,
          [modId]: {
            ...mod,
            topics: {
              ...mod.topics,
              [topicId]: {
                ...topic,
                resources: (topic.resources || []).filter((r) => r.id !== resId),
              },
            },
          },
        },
      },
      'Resource removed.'
    )
  }

  // Daily Targets
  const handleSaveDailyTarget = async (target: LearnerDailyTarget, isNew: boolean) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/dailyTargets/${target.id}`, target)
      showStatus('success', isNew ? 'Daily target added.' : 'Daily target updated.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save daily target.')
      throw error
    }
  }

  const handleToggleDailyTarget = async (target: LearnerDailyTarget) => {
    if (!user) return
    const nextCompleted = !target.completed
    const now = new Date().toISOString()
    const payload: LearnerDailyTarget = {
      ...target,
      completed: nextCompleted,
      updatedAt: now,
    }
    if (nextCompleted) {
      payload.completedAt = now
    } else {
      delete payload.completedAt
    }
    try {
      await db.set(`learnerData/${user.uid}/dailyTargets/${target.id}`, payload)
      if (nextCompleted) {
        await recordHistory({
          kind: 'daily_target',
          action: 'Completed Daily Target',
          title: target.title,
          track: target.track,
          durationMinutes: target.estimatedMinutes,
          dateKey: target.date,
        })
      }
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to update target.')
    }
  }

  const handleDeleteDailyTarget = async (target: LearnerDailyTarget) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/dailyTargets/${target.id}`, null)
      showStatus('success', 'Daily target deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete target.')
    }
  }

  // Assignments
  const handleSaveAssignment = async (
    entry: LearnerAssignment,
    isNew: boolean,
    justCompleted: boolean
  ) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/assignments/${entry.id}`, entry)
      showStatus('success', isNew ? 'Assignment added.' : 'Assignment updated.')
      if (justCompleted) {
        await recordHistory({
          kind: 'assignment',
          action: `Completed ${entry.kind}`,
          title: entry.title,
          detail: entry.platform || entry.difficulty,
          track: entry.track,
        })
      }
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save assignment.')
      throw error
    }
  }

  const handleDeleteAssignment = async (entry: LearnerAssignment) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/assignments/${entry.id}`, null)
      showStatus('success', 'Assignment deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete assignment.')
    }
  }

  // Practice
  const handleSavePractice = async (
    record: LearnerPracticeRecord,
    isNew: boolean,
    justCompleted: boolean
  ) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/practice/${record.id}`, record)
      showStatus('success', isNew ? 'Practice session logged.' : 'Practice record updated.')
      if (justCompleted) {
        await recordHistory({
          kind: 'practice',
          action: `Practiced ${record.category}`,
          title: record.title,
          detail: record.platform || record.difficulty,
          track: record.subject,
          durationMinutes: record.durationMinutes,
          dateKey: record.practiceDate,
        })
      }
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save practice record.')
      throw error
    }
  }

  const handleDeletePractice = async (record: LearnerPracticeRecord) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/practice/${record.id}`, null)
      showStatus('success', 'Practice record deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete practice record.')
    }
  }

  // Projects
  const handleSaveProject = async (
    project: LearnerProject,
    isNew: boolean,
    justCompleted: boolean
  ) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/projects/${project.id}`, project)
      showStatus('success', isNew ? 'Project added.' : 'Project updated.')
      if (justCompleted) {
        await recordHistory({
          kind: 'project',
          action: 'Completed Project',
          title: project.title,
          track: project.track,
        })
      }
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save project.')
    }
  }

  const handleDeleteProject = async (project: LearnerProject) => {
    if (!user) return
    if (!window.confirm(`Delete project "${project.title}"?`)) return
    try {
      await db.set(`learnerData/${user.uid}/projects/${project.id}`, null)
      showStatus('success', 'Project deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete project.')
    }
  }

  // Notes & Standalone Resources
  const handleSaveNote = async (note: LearnerNote) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/notes/${note.id}`, note)
      showStatus('success', 'Study note saved.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save note.')
    }
  }

  const handleDeleteNote = async (note: LearnerNote) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/notes/${note.id}`, null)
      showStatus('success', 'Study note deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete note.')
    }
  }

  const handleSaveStandaloneResource = async (res: LearnerStandaloneResource) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/resources/${res.id}`, res)
      showStatus('success', 'Resource saved.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save resource.')
    }
  }

  const handleDeleteStandaloneResource = async (res: LearnerStandaloneResource) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/resources/${res.id}`, null)
      showStatus('success', 'Resource deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete resource.')
    }
  }

  // Goals & Milestones
  const handleSaveGoal = async (goal: LearnerMilestone, isNew: boolean) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/goals/${goal.id}`, goal)
      showStatus('success', isNew ? 'Milestone added.' : 'Milestone updated.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save milestone.')
    }
  }

  const handleToggleGoal = async (goal: LearnerMilestone) => {
    if (!user) return
    const nextCompleted = !goal.completed
    try {
      await db.set(`learnerData/${user.uid}/goals/${goal.id}`, {
        ...goal,
        completed: nextCompleted,
        updatedAt: new Date().toISOString(),
      })
      if (nextCompleted) {
        await recordHistory({
          kind: 'milestone',
          action: 'Achieved Milestone',
          title: goal.title,
          track: goal.category,
        })
      }
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to update milestone.')
    }
  }

  const handleDeleteGoal = async (goal: LearnerMilestone) => {
    if (!user) return
    if (!window.confirm(`Delete milestone "${goal.title}"?`)) return
    try {
      await db.set(`learnerData/${user.uid}/goals/${goal.id}`, null)
      showStatus('success', 'Milestone deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete milestone.')
    }
  }

  // History manual session
  const handleLogSession = async (params: {
    title: string
    track: string
    durationMinutes?: number
    detail: string
    dateKey: string
  }) => {
    await recordHistory({
      kind: 'session',
      action: 'Study Session',
      title: params.title,
      track: params.track,
      durationMinutes: params.durationMinutes,
      detail: params.detail || undefined,
      dateKey: params.dateKey,
    })
    showStatus('success', 'Study session logged.')
  }

  const handleDeleteHistoryEntry = async (entry: LearnerHistoryEntry) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/history/${entry.id}`, null)
      showStatus('success', 'History entry deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete history entry.')
    }
  }

  // Profile & Technologies
  const handleSaveProfile = async (next: LearnerProfileSettings) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/profile`, next)
      showStatus('success', 'Learner profile saved.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save profile.')
    }
  }

  const handleSaveTech = async (tech: LearnerTechnology) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/technologies/${tech.id}`, tech)
      showStatus('success', 'Technology saved.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to save technology.')
    }
  }

  const handleDeleteTech = async (tech: LearnerTechnology) => {
    if (!user) return
    try {
      await db.set(`learnerData/${user.uid}/technologies/${tech.id}`, null)
      showStatus('success', 'Technology deleted.')
    } catch (error) {
      showStatus('error', error instanceof Error ? error.message : 'Failed to delete technology.')
    }
  }

  const handleExportBackup = () => {
    if (!user) return
    const payload = {
      exportedAt: new Date().toISOString(),
      uid: user.uid,
      profile,
      paths,
      dailyTargets,
      assignments,
      practice: practiceRecords,
      projects,
      notes,
      resources: standaloneResources,
      goals: milestones,
      technologies,
      history,
      attendance,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `learner-workspace-${getTodayDateKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
    showStatus('success', 'Workspace JSON exported.')
  }

  if (authLoading || (user && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0B0F]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-4 border-white/10 border-t-[#B4FF39] animate-spin" />
          <p className="text-[#9CA3AF] text-sm">Loading Learner Studio...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-[#0A0B0F] text-white flex flex-col md:flex-row">
      <aside className="hidden md:block w-64 lg:w-72 fixed h-full inset-y-0 left-0 z-20">
        <LearnerSidebar
          activeTab={activeTab}
          onSelectTab={handleNavigate}
          userEmail={user.email}
          displayName={profile.displayName}
          onLogout={handleLogout}
          todayPendingCount={todayPendingCount}
        />
      </aside>

      <header className="md:hidden flex items-center justify-between px-5 py-3.5 bg-[#12141C] border-b border-white/10 sticky top-0 z-30">
        <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#B4FF39]" />
          Learner Studio
        </h1>
        <button
          type="button"
          aria-label="Open learner sidebar"
          onClick={() => setMobileMenuOpen(true)}
          className="p-1.5 rounded-lg border border-white/10 text-[#9CA3AF] hover:text-white hover:border-[#B4FF39]/40 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div className="absolute top-0 bottom-0 left-0 w-72 max-w-[85vw]">
            <div className="absolute top-3.5 right-3.5 z-50">
              <button
                type="button"
                aria-label="Close learner sidebar"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-[#0A0B0F] border border-white/10 text-[#9CA3AF] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <LearnerSidebar
              activeTab={activeTab}
              onSelectTab={handleNavigate}
              userEmail={user.email}
              displayName={profile.displayName}
              onLogout={handleLogout}
              todayPendingCount={todayPendingCount}
            />
          </div>
        </div>
      )}

      <main className="flex-1 md:pl-64 lg:pl-72 min-w-0 min-h-screen flex flex-col">
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 md:py-10 space-y-6">
          {statusMessage && (
            <div
              role="status"
              className={`px-4 py-3 rounded-xl border text-sm ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewSection
              paths={paths}
              technologies={technologies}
              milestones={milestones}
              dailyTargets={dailyTargets}
              assignments={assignments}
              projects={projects}
              history={history}
              attendance={attendance}
              profile={profile}
              onNavigate={handleNavigate}
              onResumeTopic={handleResumeTopic}
              onToggleDailyTarget={handleToggleDailyTarget}
              onMarkAttendance={handleMarkAttendance}
              onCorrectPastAttendance={handleCorrectPastAttendance}
            />
          )}

          {activeTab === 'paths' && (
            <LearningPathsSection
              paths={paths}
              onSavePath={handleSavePath}
              onAppendPath={handleAppendSyllabus}
              onUpdatePath={handleUpdateSyllabus}
              onDeletePath={handleDeletePath}
              onOpenModules={(pathId) => {
                setSelectedPathId(pathId)
                setSelectedModId('')
                setActiveTab('modules')
              }}
              onResumeTopic={handleResumeTopic}
              onStatus={showStatus}
            />
          )}

          {activeTab === 'mern' && (
            <MernTrackSection
              paths={paths}
              onSavePath={handleSavePath}
              onAppendPath={handleAppendSyllabus}
              onUpdatePath={handleUpdateSyllabus}
              onToggleTopic={handleToggleTopic}
              onToggleImportedAssignment={handleToggleImportedAssignment}
              onToggleReinforcementTask={handleToggleReinforcementTask}
              onOpenModuleTopics={(pathId, modId) => {
                setSelectedPathId(pathId)
                setSelectedModId(modId)
                setSelectedTopicId('')
                setActiveTab('topics')
              }}
              onResumeTopic={handleResumeTopic}
              onNavigate={handleNavigate}
              onStatus={showStatus}
            />
          )}

          {activeTab === 'dsa' && (
            <DsaTrackSection
              paths={paths}
              onSavePath={handleSavePath}
              onAppendPath={handleAppendSyllabus}
              onUpdatePath={handleUpdateSyllabus}
              onOpenModuleTopics={(pathId, modId) => {
                setSelectedPathId(pathId)
                setSelectedModId(modId)
                setSelectedTopicId('')
                setActiveTab('topics')
              }}
              onResumeTopic={handleResumeTopic}
              onNavigate={handleNavigate}
              onStatus={showStatus}
            />
          )}

          {activeTab === 'cs_fundamentals' && (
            <CsFundamentalsSection
              paths={paths}
              onSavePath={handleSavePath}
              onAppendPath={handleAppendSyllabus}
              onUpdatePath={handleUpdateSyllabus}
              onToggleTopic={handleToggleTopic}
              onToggleImportedAssignment={handleToggleImportedAssignment}
              onOpenModuleTopics={(pathId, modId) => {
                setSelectedPathId(pathId)
                setSelectedModId(modId)
                setSelectedTopicId('')
                setActiveTab('topics')
              }}
              onResumeTopic={handleResumeTopic}
              onNavigate={handleNavigate}
              onStatus={showStatus}
            />
          )}

          {activeTab === 'modules' && (
            <ModulesSection
              paths={paths}
              activePath={activePath}
              activeModules={activeModules}
              onSelectPath={(pathId) => {
                setSelectedPathId(pathId)
                setSelectedModId('')
              }}
              onAddModule={handleAddModule}
              onDeleteModule={handleDeleteModule}
              onOpenTopics={(modId) => {
                setSelectedModId(modId)
                setSelectedTopicId('')
                setActiveTab('topics')
              }}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'topics' && (
            <TopicLearningSection
              paths={paths}
              activePath={activePath}
              activeModules={activeModules}
              activeModule={activeModule}
              activeTopics={activeTopics}
              activeTopic={activeTopic}
              onSelectPath={(pathId) => {
                setSelectedPathId(pathId)
                setSelectedModId('')
                setSelectedTopicId('')
              }}
              onSelectMod={(modId) => {
                setSelectedModId(modId)
                setSelectedTopicId('')
              }}
              onSelectTopic={(topicId) => setSelectedTopicId(topicId)}
              onAddTopic={handleAddTopic}
              onToggleTopic={handleToggleTopic}
              onSaveTopicNotes={handleSaveTopicNotes}
              onDeleteTopic={handleDeleteTopic}
              onAddTask={handleAddTopicTask}
              onToggleTask={handleToggleTopicTask}
              onDeleteTask={handleDeleteTopicTask}
              onAddResource={handleAddTopicResource}
              onRemoveResource={handleRemoveTopicResource}
              onResumeNext={() => {
                if (!activePath) return
                const target = findResumeTarget([activePath])
                if (target) {
                  handleResumeTopic(target.path.id, target.mod.id, target.topic.id)
                }
              }}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'daily' && (
            <DailyTargetsSection
              targets={dailyTargets}
              paths={paths}
              onSaveTarget={handleSaveDailyTarget}
              onToggleTarget={handleToggleDailyTarget}
              onDeleteTarget={handleDeleteDailyTarget}
              onToggleTopicTask={handleToggleTopicTask}
            />
          )}

          {activeTab === 'assignments' && (
            <AssignmentsSection
              assignments={assignments}
              paths={paths}
              onSaveAssignment={handleSaveAssignment}
              onDeleteAssignment={handleDeleteAssignment}
              onToggleImportedAssignment={handleToggleImportedAssignment}
            />
          )}

          {activeTab === 'practice' && (
            <PracticeSection
              records={practiceRecords}
              onSavePractice={handleSavePractice}
              onDeletePractice={handleDeletePractice}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectTrackingSection
              projects={projects}
              onSaveProject={handleSaveProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === 'resources' && (
            <ResourcesAndNotesSection
              paths={paths}
              notes={notes}
              standaloneResources={standaloneResources}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onSaveStandaloneResource={handleSaveStandaloneResource}
              onDeleteStandaloneResource={handleDeleteStandaloneResource}
              onRemoveTopicResource={handleRemoveTopicResource}
            />
          )}

          {activeTab === 'analytics' && (
            <ProgressAnalyticsSection
              paths={paths}
              technologies={technologies}
              dailyTargets={dailyTargets}
              assignments={assignments}
              projects={projects}
              milestones={milestones}
              history={history}
              attendance={attendance}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'history' && (
            <LearningHistorySection
              history={history}
              onLogSession={handleLogSession}
              onDeleteHistoryEntry={handleDeleteHistoryEntry}
            />
          )}

          {activeTab === 'goals' && (
            <GoalsAndMilestonesSection
              milestones={milestones}
              onSaveGoal={handleSaveGoal}
              onToggleGoal={handleToggleGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          )}

          {activeTab === 'settings' && (
            <ProfileSettingsSection
              userEmail={user.email || 'Unknown'}
              userUid={user.uid}
              profile={profile}
              technologies={technologies}
              onSaveProfile={handleSaveProfile}
              onSaveTech={handleSaveTech}
              onDeleteTech={handleDeleteTech}
              onExportBackup={handleExportBackup}
            />
          )}
        </div>
      </main>
    </div>
  )
}
