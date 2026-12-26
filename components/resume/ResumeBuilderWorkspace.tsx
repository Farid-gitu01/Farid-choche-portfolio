'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { onAuthStateChanged } from 'firebase/auth'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Heart,
  Layers,
  LayoutList,
  Lock,
  Plus,
  Printer,
  Save,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  Award,
} from 'lucide-react'
import { auth } from '@/lib/firebase'
import { authService, type AppRole } from '@/lib/firebase-auth'
import { db } from '@/lib/firebase-db'
import {
  extractProfileSummary,
  filterSkillsForRole,
  parseExperienceCollection,
  parseSkillsCollection,
  type CertificationItem,
  type EducationData,
  type ExperienceEntryType,
  type ProfileData,
} from '@/lib/portfolio-data'
import {
  DEFAULT_RESUME_SECTION_ORDER,
  RESUME_SECTION_LABELS,
  extractPositionProjectSelections,
  extractPositionResumeConfigs,
  extractProjectOverrides,
  extractSharedResumeConfig,
  inferExperienceType,
  mergeDashboardProjects,
  reorderCustomSectionsList,
  resolveSelectedProjectsForRole,
  resolveSkillsForPosition,
  structureProjectForResume,
  updatePositionProjectSlot,
  type EducationSectionKey,
  type PositionProjectsMap,
  type PositionResumeConfig,
  type PositionResumeConfigsMap,
  type ProfessionalLinkItem,
  type ResumeCustomSection,
  type ResumeProjectOverridesMap,
  type SharedResumeConfig,
} from '@/lib/resume-helpers'
import { SUPPORTED_ROLES, type RoleId } from '@/lib/site-config'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_ELEVATED_CLASS,
  ADMIN_INPUT_CLASS,
} from '@/components/admin/AdminUI'
import ResumeDocumentPreview from '@/components/resume/ResumeDocumentPreview'

const DEFAULT_ROLE_SUMMARIES: Record<RoleId, string> = {
  frontend:
    'Frontend Developer focused on building responsive, accessible user interfaces with React, Next.js, TypeScript, and modern CSS.',
  backend:
    'Backend Developer experienced in designing RESTful APIs, authentication workflows, and scalable database architectures with Node.js, Express.js, and MongoDB.',
  fullstack:
    'Full Stack Developer skilled in delivering end-to-end web applications across React/Next.js frontends and Node.js/Firebase/MongoDB backends.',
  mern:
    'MERN Stack Developer building full-featured web applications using MongoDB, Express.js, React, and Node.js with clean component architecture.',
  softwareengineer:
    'Software Engineer with strong computer science fundamentals in C++, TypeScript, data structures, and full-lifecycle web application engineering.',
  dataanalyst:
    'Data Analyst focused on transforming structured datasets into clear insights using SQL, Python, structured querying, and analytical reporting.',
}

type ConfigPanelKey =
  | 'links'
  | 'summary'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'hobbies'
  | 'custom'

function cleanObject<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v
  }
  return out
}

function parseCertificationsList(raw: unknown): CertificationItem[] {
  if (!raw || typeof raw !== 'object') return []
  return Object.entries(raw as Record<string, unknown>).map(([id, val]) => {
    const rec = (val && typeof val === 'object' ? val : {}) as Record<string, unknown>
    return {
      id,
      title: typeof rec.title === 'string' ? rec.title : '',
      issuer: typeof rec.issuer === 'string' ? rec.issuer : '',
      year: typeof rec.year === 'string' ? rec.year : '',
      credentialUrl: typeof rec.credentialUrl === 'string' ? rec.credentialUrl : undefined,
    }
  })
}

export default function ResumeBuilderWorkspace({ embedded = false }: { embedded?: boolean }) {
  const [authReady, setAuthReady] = useState(false)
  const [resolvedRole, setResolvedRole] = useState<AppRole | null>(null)

  const [profile, setProfile] = useState<ProfileData>({})
  const [rawEducation, setRawEducation] = useState<EducationData | undefined>(undefined)
  const [certifications, setCertifications] = useState<CertificationItem[]>([])
  const [rawSkills, setRawSkills] = useState<unknown>(null)
  const [rawExperience, setRawExperience] = useState<unknown>(null)
  const [rawProjects, setRawProjects] = useState<unknown>(null)
  const [rawWorkingProjects, setRawWorkingProjects] = useState<unknown>(null)
  const [rawSummaries, setRawSummaries] = useState<unknown>(null)

  const [selectedRole, setSelectedRole] = useState<RoleId>('frontend')
  const [positionFilterQuery, setPositionFilterQuery] = useState('')
  const [projectSearchQuery, setProjectSearchQuery] = useState('')
  const [previewTab, setPreviewTab] = useState<'ats' | 'hr'>('ats')
  const [openPanels, setOpenPanels] = useState<Record<ConfigPanelKey, boolean>>({
    links: false,
    summary: true,
    skills: false,
    projects: true,
    experience: false,
    education: false,
    certifications: false,
    hobbies: false,
    custom: false,
  })

  const [saveState, setSaveState] = useState<{
    saving: boolean
    message: string
    type: 'success' | 'error'
  } | null>(null)

  // Local drafts keyed by role/entity so position switching stays completely isolated
  const [linksDraft, setLinksDraft] = useState<{
    github: string
    linkedin: string
    portfolio: string
  } | null>(null)
  const [newCustomLink, setNewCustomLink] = useState({ label: '', url: '' })
  const [summaryDrafts, setSummaryDrafts] = useState<Record<string, string>>({})
  const [newSkillDraft, setNewSkillDraft] = useState({
    name: '',
    category: 'Frontend',
    saveToDashboard: false,
  })
  const [localPositionProjects, setLocalPositionProjects] = useState<PositionProjectsMap | null>(null)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [overrideDrafts, setOverrideDrafts] = useState<
    Record<string, { problemSolved: string; featuresText: string }>
  >({})

  const [newExpDraft, setNewExpDraft] = useState({
    role: '',
    company: '',
    duration: '',
    description: '',
    entryType: 'employment' as ExperienceEntryType,
  })
  const [editingExpId, setEditingExpId] = useState<string | null>(null)

  const [eduDraft, setEduDraft] = useState<EducationData | null>(null)
  const [newCertDraft, setNewCertDraft] = useState({
    title: '',
    issuer: '',
    year: '',
    credentialUrl: '',
  })

  const [newHobbyText, setNewHobbyText] = useState('')
  const [newAchievementText, setNewAchievementText] = useState('')
  const [newCustomSectionTitle, setNewCustomSectionTitle] = useState('')
  const [newSectionEntryMap, setNewSectionEntryMap] = useState<Record<string, string>>({})

  const canEdit = resolvedRole === 'admin'

  const showToast = (type: 'success' | 'error', message: string) => {
    setSaveState({ saving: false, type, message })
    window.setTimeout(() => {
      setSaveState((prev) => (prev?.message === message ? null : prev))
    }, 4500)
  }

  useEffect(() => {
    let cancelled = false

    authService.waitForAuthReady().then(async () => {
      if (cancelled) return
      const current = auth?.currentUser
      if (current) {
        const res = await authService.resolveUserRole(current)
        if (!cancelled) setResolvedRole(res.authorized && res.role ? res.role : null)
      }
      if (!cancelled) setAuthReady(true)
    })

    if (!auth) {
      return () => {
        cancelled = true
      }
    }

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (cancelled) return
      if (!user) {
        setResolvedRole(null)
        setAuthReady(true)
        return
      }
      const res = await authService.resolveUserRole(user)
      if (!cancelled) {
        setResolvedRole(res.authorized && res.role ? res.role : null)
        setAuthReady(true)
      }
    })

    return () => {
      cancelled = true
      unsub()
    }
  }, [])

  useEffect(() => {
    const unsubs = [
      db.subscribe('profile', (d) => setProfile((d as ProfileData) || {})),
      db.subscribe('education', (d) => setRawEducation((d as EducationData) || undefined)),
      db.subscribe('certifications', (d) => setCertifications(parseCertificationsList(d))),
      db.subscribe('skills', (d) => setRawSkills(d)),
      db.subscribe('experience', (d) => setRawExperience(d)),
      db.subscribe('projects', (d) => setRawProjects(d)),
      db.subscribe('workingProjects', (d) => setRawWorkingProjects(d)),
      db.subscribe('profileSummaries', (d) => setRawSummaries(d)),
    ]
    return () => {
      unsubs.forEach((u) => {
        if (typeof u === 'function') u()
      })
    }
  }, [])

  const allSkills = useMemo(() => parseSkillsCollection(rawSkills), [rawSkills])
  const allExperience = useMemo(
    () => parseExperienceCollection(rawExperience, selectedRole),
    [rawExperience, selectedRole]
  )
  const rawExperienceAll = useMemo(() => parseExperienceCollection(rawExperience), [rawExperience])
  const allDashboardProjects = useMemo(
    () => mergeDashboardProjects(rawProjects, rawWorkingProjects),
    [rawProjects, rawWorkingProjects]
  )

  const savedPositionProjects = useMemo(
    () => extractPositionProjectSelections(rawSummaries),
    [rawSummaries]
  )
  const projectOverrides: ResumeProjectOverridesMap = useMemo(
    () => extractProjectOverrides(rawSummaries),
    [rawSummaries]
  )
  const positionConfigs: PositionResumeConfigsMap = useMemo(
    () => extractPositionResumeConfigs(rawSummaries),
    [rawSummaries]
  )
  const sharedConfig: SharedResumeConfig = useMemo(
    () => extractSharedResumeConfig(rawSummaries),
    [rawSummaries]
  )

  const positionProjectsMap = localPositionProjects ?? savedPositionProjects
  const activeRoleConfig: PositionResumeConfig = useMemo(
    () => positionConfigs[selectedRole] || {},
    [positionConfigs, selectedRole]
  )

  const filteredRoles = useMemo(() => {
    const q = positionFilterQuery.trim().toLowerCase()
    if (!q) return SUPPORTED_ROLES
    return SUPPORTED_ROLES.filter(
      (r) => r.label.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)
    )
  }, [positionFilterQuery])

  const filteredDropdownProjects = useMemo(() => {
    const q = projectSearchQuery.trim().toLowerCase()
    if (!q) return allDashboardProjects
    return allDashboardProjects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
    )
  }, [allDashboardProjects, projectSearchQuery])

  const currentRoleLabel =
    SUPPORTED_ROLES.find((r) => r.id === selectedRole)?.label || 'Frontend Developer'

  // Resolved Links values
  const effectiveLinks = {
    github: linksDraft?.github ?? profile.github ?? '',
    linkedin: linksDraft?.linkedin ?? profile.linkedin ?? '',
    portfolio: linksDraft?.portfolio ?? profile.portfolio ?? '',
  }

  // Resolved Summary
  const savedSummaryForRole = extractProfileSummary(rawSummaries, selectedRole)
  const effectiveSummary =
    summaryDrafts[selectedRole] !== undefined
      ? summaryDrafts[selectedRole]
      : savedSummaryForRole || DEFAULT_ROLE_SUMMARIES[selectedRole]

  // Resolved Skills
  const roleDefaultSkills = useMemo(
    () => filterSkillsForRole(allSkills, selectedRole),
    [allSkills, selectedRole]
  )
  const effectiveSelectedSkillIds = useMemo(
    () =>
      activeRoleConfig.selectedSkillIds !== undefined
        ? activeRoleConfig.selectedSkillIds
        : roleDefaultSkills.map((s) => s.id),
    [activeRoleConfig.selectedSkillIds, roleDefaultSkills]
  )
  const resolvedResumeSkills = useMemo(
    () => resolveSkillsForPosition(allSkills, roleDefaultSkills, activeRoleConfig),
    [allSkills, roleDefaultSkills, activeRoleConfig]
  )

  // Resolved 2 Projects for selectedRole
  const currentProjectSlots = useMemo(
    () => positionProjectsMap[selectedRole] || (['', ''] as [string, string]),
    [positionProjectsMap, selectedRole]
  )
  const selectedProjectsRaw = useMemo(
    () => resolveSelectedProjectsForRole(allDashboardProjects, currentProjectSlots),
    [allDashboardProjects, currentProjectSlots]
  )
  const structuredProjects = useMemo(
    () =>
      selectedProjectsRaw.map((proj) =>
        structureProjectForResume(proj, projectOverrides[proj.id])
      ),
    [selectedProjectsRaw, projectOverrides]
  )

  // Resolved Experience
  const effectiveSelectedExpIds = useMemo(
    () =>
      activeRoleConfig.selectedExperienceIds !== undefined
        ? activeRoleConfig.selectedExperienceIds
        : allExperience.map((e) => e.id),
    [activeRoleConfig.selectedExperienceIds, allExperience]
  )
  const resolvedResumeExperience = useMemo(() => {
    const idSet = new Set(effectiveSelectedExpIds)
    const source = activeRoleConfig.selectedExperienceIds !== undefined ? rawExperienceAll : allExperience
    return source.filter((e) => idSet.has(e.id))
  }, [activeRoleConfig.selectedExperienceIds, allExperience, rawExperienceAll, effectiveSelectedExpIds])

  // Resolved Education
  const activeEducationData = eduDraft ?? rawEducation
  const availableEduKeys = useMemo<EducationSectionKey[]>(() => {
    const keys: EducationSectionKey[] = []
    if (activeEducationData?.bachelors) keys.push('bachelors')
    if (activeEducationData?.diploma) keys.push('diploma')
    if (activeEducationData?.tenth) keys.push('tenth')
    return keys
  }, [activeEducationData])

  const effectiveSelectedEduKeys =
    activeRoleConfig.selectedEducationKeys !== undefined
      ? activeRoleConfig.selectedEducationKeys
      : availableEduKeys

  // Resolved Certifications
  const effectiveSelectedCertIds = useMemo(
    () =>
      activeRoleConfig.selectedCertificationIds !== undefined
        ? activeRoleConfig.selectedCertificationIds
        : certifications.map((c) => c.id),
    [activeRoleConfig.selectedCertificationIds, certifications]
  )
  const resolvedResumeCerts = useMemo(() => {
    const idSet = new Set(effectiveSelectedCertIds)
    return certifications.filter((c) => idSet.has(c.id))
  }, [certifications, effectiveSelectedCertIds])

  const resolvedHobbies = activeRoleConfig.hobbies || []
  const resolvedAchievements = activeRoleConfig.achievements || []
  const resolvedCustomSections = activeRoleConfig.customSections || []
  const resolvedSectionOrder =
    activeRoleConfig.sectionOrder && activeRoleConfig.sectionOrder.length > 0
      ? activeRoleConfig.sectionOrder
      : DEFAULT_RESUME_SECTION_ORDER

  const togglePanel = (key: ConfigPanelKey) => {
    setOpenPanels((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const persistPositionConfig = async (
    roleId: RoleId,
    nextConfig: PositionResumeConfig,
    toastMsg?: string
  ) => {
    if (!canEdit) return
    setSaveState({ saving: true, type: 'success', message: 'Saving...' })
    try {
      const payload = cleanObject({ ...nextConfig })
      await db.set(`profileSummaries/positionConfigs/${roleId}`, payload)
      showToast('success', toastMsg || `Updated ${currentRoleLabel} resume configuration.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save configuration.')
    }
  }

  // Handlers
  const handleSavePrimaryLinks = async () => {
    if (!canEdit) return
    setSaveState({ saving: true, type: 'success', message: 'Saving links...' })
    try {
      await db.update('profile', {
        github: effectiveLinks.github.trim(),
        linkedin: effectiveLinks.linkedin.trim(),
        portfolio: effectiveLinks.portfolio.trim(),
      })
      setLinksDraft(null)
      showToast('success', 'Professional links saved.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save links.')
    }
  }

  const handleAddCustomLink = async () => {
    if (!canEdit) return
    const label = newCustomLink.label.trim()
    const url = newCustomLink.url.trim()
    if (!label || !url) {
      showToast('error', 'Enter both link label and URL.')
      return
    }
    const nextLinks: ProfessionalLinkItem[] = [
      ...sharedConfig.additionalLinks,
      { id: `link_${Date.now()}`, label, url },
    ]
    try {
      await db.set('profileSummaries/sharedResumeConfig', { additionalLinks: nextLinks })
      setNewCustomLink({ label: '', url: '' })
      showToast('success', `Added ${label} link.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add link.')
    }
  }

  const handleRemoveCustomLink = async (id: string) => {
    if (!canEdit) return
    const nextLinks = sharedConfig.additionalLinks.filter((l) => l.id !== id)
    try {
      await db.set('profileSummaries/sharedResumeConfig', { additionalLinks: nextLinks })
      showToast('success', 'Removed custom link.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to remove link.')
    }
  }

  const handleSaveSummary = async () => {
    if (!canEdit) return
    setSaveState({ saving: true, type: 'success', message: 'Saving summary...' })
    try {
      await db.set(`profileSummaries/${selectedRole}`, { summary: effectiveSummary.trim() })
      showToast('success', `Saved summary for ${currentRoleLabel}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save summary.')
    }
  }

  const handleToggleDashboardSkill = async (skillId: string) => {
    if (!canEdit) return
    const exists = effectiveSelectedSkillIds.includes(skillId)
    const nextIds = exists
      ? effectiveSelectedSkillIds.filter((id) => id !== skillId)
      : [...effectiveSelectedSkillIds, skillId]
    await persistPositionConfig(selectedRole, {
      ...activeRoleConfig,
      selectedSkillIds: nextIds,
    })
  }

  const handleAddSkill = async () => {
    if (!canEdit) return
    const name = newSkillDraft.name.trim()
    if (!name) {
      showToast('error', 'Enter a skill name.')
      return
    }
    if (newSkillDraft.saveToDashboard) {
      try {
        const createdId = `skill_${Date.now()}`
        await db.set(`skills/${createdId}`, {
          name,
          category: newSkillDraft.category,
        })
        await persistPositionConfig(
          selectedRole,
          {
            ...activeRoleConfig,
            selectedSkillIds: [...effectiveSelectedSkillIds, createdId],
          },
          `Added ${name} to Dashboard & ${currentRoleLabel}.`
        )
        setNewSkillDraft((p) => ({ ...p, name: '' }))
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to create skill.')
      }
      return
    }

    const custom = activeRoleConfig.customSkills || []
    await persistPositionConfig(
      selectedRole,
      {
        ...activeRoleConfig,
        customSkills: [
          ...custom,
          { id: `cskill_${Date.now()}`, name, category: newSkillDraft.category },
        ],
      },
      `Added custom skill "${name}".`
    )
    setNewSkillDraft((p) => ({ ...p, name: '' }))
  }

  const handleRemoveCustomSkill = async (skillId: string) => {
    if (!canEdit) return
    const nextCustom = (activeRoleConfig.customSkills || []).filter((s) => s.id !== skillId)
    await persistPositionConfig(
      selectedRole,
      {
        ...activeRoleConfig,
        customSkills: nextCustom,
      },
      'Removed custom skill.'
    )
  }

  const handleProjectSlotChange = (slotIndex: 0 | 1, projectId: string) => {
    const otherIndex = slotIndex === 0 ? 1 : 0
    if (projectId && currentProjectSlots[otherIndex] === projectId) {
      showToast('error', 'Duplicate prevented: that project is already in the other slot.')
      return
    }
    const updated = updatePositionProjectSlot(
      positionProjectsMap,
      selectedRole,
      slotIndex,
      projectId
    )
    setLocalPositionProjects(updated)
  }

  const handleSavePositionProjects = async () => {
    if (!canEdit) return
    const tuple = positionProjectsMap[selectedRole] || ['', '']
    setSaveState({ saving: true, type: 'success', message: 'Saving projects...' })
    try {
      await db.set(`profileSummaries/positionProjects/${selectedRole}`, [tuple[0], tuple[1]])
      setLocalPositionProjects(null)
      showToast('success', `Saved projects for ${currentRoleLabel}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save projects.')
    }
  }

  const startEditingProjectBullets = (projId: string) => {
    const structured = structuredProjects.find((p) => p.id === projId)
    const existing = projectOverrides[projId]
    setEditingProjectId(projId)
    setOverrideDrafts((prev) => ({
      ...prev,
      [projId]: {
        problemSolved: existing?.problemSolved ?? structured?.problemSolved ?? '',
        featuresText: (existing?.keyFeatures ?? structured?.keyFeatures ?? []).join('\n'),
      },
    }))
  }

  const handleSaveProjectBullets = async (projId: string) => {
    if (!canEdit) return
    const draft = overrideDrafts[projId]
    if (!draft) return
    const keyFeatures = draft.featuresText
      .split(/\r?\n/)
      .map((l) => l.replace(/^[\s•*\-]+/, '').trim())
      .filter(Boolean)
      .slice(0, 3)

    try {
      await db.set(`profileSummaries/projectOverrides/${projId}`, {
        problemSolved: draft.problemSolved.trim(),
        keyFeatures,
      })
      setEditingProjectId(null)
      showToast('success', 'Saved project bullets.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save bullets.')
    }
  }

  const handleClearProjectOverride = async (projId: string) => {
    if (!canEdit) return
    try {
      await db.delete(`profileSummaries/projectOverrides/${projId}`)
      setEditingProjectId(null)
      showToast('success', 'Reset project bullets to Dashboard description.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reset bullets.')
    }
  }

  const handleToggleExperience = async (expId: string) => {
    if (!canEdit) return
    const exists = effectiveSelectedExpIds.includes(expId)
    const nextIds = exists
      ? effectiveSelectedExpIds.filter((id) => id !== expId)
      : [...effectiveSelectedExpIds, expId]
    await persistPositionConfig(selectedRole, {
      ...activeRoleConfig,
      selectedExperienceIds: nextIds,
    })
  }

  const handleSaveExperienceEntry = async () => {
    if (!canEdit) return
    if (!newExpDraft.role.trim() || !newExpDraft.company.trim()) {
      showToast('error', 'Enter both role/title and organization.')
      return
    }
    const targetId = editingExpId || `exp_${Date.now()}`
    try {
      await db.set(`experience/${targetId}`, {
        role: newExpDraft.role.trim(),
        company: newExpDraft.company.trim(),
        duration: newExpDraft.duration.trim(),
        description: newExpDraft.description.trim(),
        entryType: newExpDraft.entryType,
      })
      if (!effectiveSelectedExpIds.includes(targetId)) {
        await persistPositionConfig(selectedRole, {
          ...activeRoleConfig,
          selectedExperienceIds: [...effectiveSelectedExpIds, targetId],
        })
      }
      setNewExpDraft({
        role: '',
        company: '',
        duration: '',
        description: '',
        entryType: 'employment',
      })
      setEditingExpId(null)
      showToast('success', editingExpId ? 'Updated entry.' : 'Added experience entry.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save experience entry.')
    }
  }

  const handleDeleteExperienceEntry = async (expId: string) => {
    if (!canEdit) return
    try {
      await db.delete(`experience/${expId}`)
      if (activeRoleConfig.selectedExperienceIds?.includes(expId)) {
        await persistPositionConfig(selectedRole, {
          ...activeRoleConfig,
          selectedExperienceIds: activeRoleConfig.selectedExperienceIds.filter((id) => id !== expId),
        })
      }
      showToast('success', 'Deleted experience entry.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete entry.')
    }
  }

  const handleToggleEducationKey = async (key: EducationSectionKey) => {
    if (!canEdit) return
    const exists = effectiveSelectedEduKeys.includes(key)
    const next = exists
      ? effectiveSelectedEduKeys.filter((k) => k !== key)
      : [...effectiveSelectedEduKeys, key]
    await persistPositionConfig(selectedRole, {
      ...activeRoleConfig,
      selectedEducationKeys: next,
    })
  }

  const handleSaveEducationDetails = async () => {
    if (!canEdit || !activeEducationData) return
    try {
      await db.set('education', activeEducationData)
      setEduDraft(null)
      showToast('success', 'Updated education records.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save education.')
    }
  }

  const handleToggleCert = async (certId: string) => {
    if (!canEdit) return
    const exists = effectiveSelectedCertIds.includes(certId)
    const next = exists
      ? effectiveSelectedCertIds.filter((id) => id !== certId)
      : [...effectiveSelectedCertIds, certId]
    await persistPositionConfig(selectedRole, {
      ...activeRoleConfig,
      selectedCertificationIds: next,
    })
  }

  const handleAddCertification = async () => {
    if (!canEdit) return
    if (!newCertDraft.title.trim()) {
      showToast('error', 'Enter a certification title.')
      return
    }
    try {
      const id = `cert_${Date.now()}`
      const payload = cleanObject({
        title: newCertDraft.title.trim(),
        issuer: newCertDraft.issuer.trim(),
        year: newCertDraft.year.trim(),
        ...(newCertDraft.credentialUrl.trim()
          ? { credentialUrl: newCertDraft.credentialUrl.trim() }
          : {}),
      })
      await db.set(`certifications/${id}`, payload)
      await persistPositionConfig(
        selectedRole,
        {
          ...activeRoleConfig,
          selectedCertificationIds: [...effectiveSelectedCertIds, id],
        },
        'Added certification.'
      )
      setNewCertDraft({ title: '', issuer: '', year: '', credentialUrl: '' })
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add certification.')
    }
  }

  const handleDeleteCertification = async (certId: string) => {
    if (!canEdit) return
    try {
      await db.delete(`certifications/${certId}`)
      showToast('success', 'Deleted certification.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete certification.')
    }
  }

  const handleAddHobbyOrAchievement = async (kind: 'hobbies' | 'achievements') => {
    if (!canEdit) return
    const text = (kind === 'hobbies' ? newHobbyText : newAchievementText).trim()
    if (!text) return
    const currentList = kind === 'hobbies' ? resolvedHobbies : resolvedAchievements
    await persistPositionConfig(
      selectedRole,
      {
        ...activeRoleConfig,
        [kind]: [...currentList, text],
      },
      `Added ${kind === 'hobbies' ? 'hobby' : 'achievement'}.`
    )
    if (kind === 'hobbies') setNewHobbyText('')
    else setNewAchievementText('')
  }

  const handleRemoveHobbyOrAchievement = async (kind: 'hobbies' | 'achievements', index: number) => {
    if (!canEdit) return
    const currentList = kind === 'hobbies' ? resolvedHobbies : resolvedAchievements
    await persistPositionConfig(selectedRole, {
      ...activeRoleConfig,
      [kind]: currentList.filter((_, i) => i !== index),
    })
  }

  const handleCreateCustomSection = async () => {
    if (!canEdit) return
    const title = newCustomSectionTitle.trim()
    if (!title) {
      showToast('error', 'Enter a section title.')
      return
    }
    const nextSections: ResumeCustomSection[] = [
      ...resolvedCustomSections,
      { id: `csec_${Date.now()}`, title, enabled: true, entries: [] },
    ]
    setNewCustomSectionTitle('')
    await persistPositionConfig(
      selectedRole,
      { ...activeRoleConfig, customSections: nextSections },
      `Created "${title}" section.`
    )
  }

  const handleUpdateCustomSections = async (
    nextSections: ResumeCustomSection[],
    msg?: string
  ) => {
    await persistPositionConfig(
      selectedRole,
      { ...activeRoleConfig, customSections: nextSections },
      msg
    )
  }

  const handleMoveSectionOrder = async (index: number, direction: 'up' | 'down') => {
    if (!canEdit) return
    const target = direction === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= resolvedSectionOrder.length) return
    const nextOrder = [...resolvedSectionOrder]
    const [moved] = nextOrder.splice(index, 1)
    nextOrder.splice(target, 0, moved)
    await persistPositionConfig(
      selectedRole,
      { ...activeRoleConfig, sectionOrder: nextOrder },
      'Updated resume section order.'
    )
  }

  const handlePrint = (targetTab: 'ats' | 'hr') => {
    setPreviewTab(targetTab)
    window.setTimeout(() => {
      window.print()
    }, 80)
  }

  const backToDashboardHref =
    resolvedRole === 'admin'
      ? '/admin/dashboard'
      : resolvedRole === 'learner'
        ? '/learner/dashboard'
        : '/login'

  const documentData = {
    profile,
    roleLabel: currentRoleLabel,
    additionalLinks: sharedConfig.additionalLinks,
    summary: effectiveSummary,
    skills: resolvedResumeSkills,
    projects: structuredProjects,
    experience: resolvedResumeExperience,
    education: activeEducationData,
    selectedEducationKeys: effectiveSelectedEduKeys,
    certifications: resolvedResumeCerts,
    hobbies: resolvedHobbies,
    achievements: resolvedAchievements,
    customSections: resolvedCustomSections,
    sectionOrder: resolvedSectionOrder,
  }

  const panelHeaderClass =
    'w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-white hover:bg-[#242424]/70 transition-colors cursor-pointer'

  return (
    <div
      className={
        embedded
          ? 'space-y-6 print:space-y-0 print:block print:bg-white print:min-h-0'
          : 'min-h-screen bg-[#090909] print:bg-white text-white print:min-h-0 print:block print:p-0 print:m-0'
      }
    >
      {/* Standalone wrapper header only when rendered on /resume */}
      {!embedded && (
        <header className="no-print sticky top-0 z-30 border-b border-[#303030] bg-[#111111]/95 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 sm:py-0 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href={backToDashboardHref}
                className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#303030] bg-[#1B1B1B] hover:border-[#FFD600]/60 text-xs font-medium text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                {resolvedRole ? 'Back to Dashboard' : 'Sign In'}
              </Link>
              <div className="hidden md:block min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-white truncate">
                  ATS Resume Builder
                </h1>
                <p className="text-[11px] text-[#A3A3A3] truncate">
                  {canEdit
                    ? 'Admin Edit Mode • Position-specific resume studio'
                    : 'Read-only preview • Public portfolio & Learner view'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handlePrint('ats')}
                className="bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-semibold rounded-xl text-xs px-2.5 sm:px-3 py-1.5 sm:py-2 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sm:hidden">ATS PDF</span>
                <span className="hidden sm:inline">Download ATS PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handlePrint('hr')}
                className="border border-[#303030] bg-[#1B1B1B] hover:border-[#FFD600]/60 text-white font-semibold rounded-xl text-xs px-2.5 sm:px-3 py-1.5 sm:py-2 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>HR PDF</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Embedded Workspace Top Header */}
      {embedded && (
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#303030] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FFD600]">
              Integrated Resume Studio
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Resume Builder
            </h1>
            <p className="text-sm text-[#A3A3A3] mt-1">
              Tailor position-specific resumes across all {SUPPORTED_ROLES.length} roles with live A4 ATS &amp; HR previews.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handlePrint('ats')}
              className={ADMIN_BTN_PRIMARY + ' text-xs inline-flex items-center gap-2'}
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Download ATS Resume PDF
            </button>
            <button
              type="button"
              onClick={() => handlePrint('hr')}
              className={ADMIN_BTN_SECONDARY + ' text-xs inline-flex items-center gap-2'}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download HR PDF
            </button>
          </div>
        </div>
      )}

      {/* Status Toast & RBAC Read-Only Notice */}
      <div
        className={
          embedded
            ? 'no-print space-y-3'
            : 'no-print max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-3'
        }
      >
        {authReady && !canEdit && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[#303030] bg-[#1B1B1B] px-4 py-3 text-xs text-[#A3A3A3]">
            <Lock className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span>
              Viewing in <strong className="text-white">Read-Only Preview Mode</strong>. You can switch job positions and export ATS or HR PDFs; only the Admin account can modify saved resume configurations.
            </span>
          </div>
        )}

        {saveState && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              saveState.type === 'error'
                ? 'border-[#FF3333]/50 bg-[#FF3333]/10 text-[#FF3333]'
                : 'border-[#FFD600]/40 bg-[#FFD600]/10 text-[#FFD600]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{saveState.message}</span>
          </div>
        )}
      </div>

      {/* Main Responsive Two-Column Workspace */}
      <div
        className={
          embedded
            ? 'w-full grid grid-cols-1 xl:grid-cols-[380px_minmax(0,1fr)] 2xl:grid-cols-[430px_minmax(0,1fr)] gap-6 items-start print:block print:p-0 print:m-0'
            : 'max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 xl:grid-cols-[410px_minmax(0,1fr)] 2xl:grid-cols-[450px_minmax(0,1fr)] gap-6 items-start print:block print:max-w-none print:p-0 print:m-0'
        }
      >
        {/* LEFT COLUMN: Configuration Panels A–J */}
        <section
          aria-label="Resume Configuration"
          className="no-print space-y-4 min-w-0 w-full"
        >
          {/* A. Target Job Position Selector */}
          <div className={`${ADMIN_CARD_CLASS} p-4 space-y-3`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-white">
                  A. Target Job Position ({SUPPORTED_ROLES.length})
                </h2>
              </div>
              <div className="relative w-full sm:w-48">
                <Search
                  className="w-3.5 h-3.5 text-[#A3A3A3] absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={positionFilterQuery}
                  onChange={(e) => setPositionFilterQuery(e.target.value)}
                  placeholder="Filter positions..."
                  aria-label="Filter job positions"
                  className={`${ADMIN_INPUT_CLASS} pl-8 py-1.5 text-xs`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredRoles.map((role) => {
                const tuple = positionProjectsMap[role.id] || ['', '']
                const projCount = tuple.filter(Boolean).length
                const isSelected = selectedRole === role.id
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role.id)
                      setEditingProjectId(null)
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#FFD600] bg-[#FFD600]/10 text-white'
                        : 'border-[#303030] bg-[#111111] text-[#A3A3A3] hover:text-white hover:border-[#525252]'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{role.label}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                        projCount === 2
                          ? 'bg-[#FFD600] text-[#090909]'
                          : 'bg-[#242424] text-[#A3A3A3]'
                      }`}
                    >
                      {projCount}/2
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {canEdit && (
            <>
              {/* B. Professional Links */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('links')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    B. Professional Links
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.links ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.links && (
                  <div className="p-4 pt-1 border-t border-[#303030] space-y-3">
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#A3A3A3]">
                        GitHub URL
                        <input
                          type="url"
                          value={effectiveLinks.github}
                          onChange={(e) =>
                            setLinksDraft({ ...effectiveLinks, github: e.target.value })
                          }
                          className={`${ADMIN_INPUT_CLASS} mt-1 py-2 text-xs`}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-[#A3A3A3]">
                        LinkedIn URL
                        <input
                          type="url"
                          value={effectiveLinks.linkedin}
                          onChange={(e) =>
                            setLinksDraft({ ...effectiveLinks, linkedin: e.target.value })
                          }
                          className={`${ADMIN_INPUT_CLASS} mt-1 py-2 text-xs`}
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-[#A3A3A3]">
                        Portfolio URL
                        <input
                          type="url"
                          value={effectiveLinks.portfolio}
                          onChange={(e) =>
                            setLinksDraft({ ...effectiveLinks, portfolio: e.target.value })
                          }
                          className={`${ADMIN_INPUT_CLASS} mt-1 py-2 text-xs`}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleSavePrimaryLinks}
                        className={`${ADMIN_BTN_PRIMARY} text-xs py-2 inline-flex items-center gap-1.5`}
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        Save Primary Links
                      </button>
                    </div>

                    <div className="pt-2 border-t border-[#303030] space-y-2">
                      <p className="text-[11px] font-semibold text-[#A3A3A3]">
                        Additional Custom Links
                      </p>
                      {sharedConfig.additionalLinks.map((lnk) => (
                        <div
                          key={lnk.id}
                          className={`${ADMIN_ELEVATED_CLASS} px-3 py-2 flex items-center justify-between gap-2 text-xs`}
                        >
                          <div className="min-w-0 truncate">
                            <strong className="text-white">{lnk.label}:</strong>{' '}
                            <span className="text-[#A3A3A3]">{lnk.url}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomLink(lnk.id)}
                            aria-label={`Remove ${lnk.label}`}
                            className="text-[#FF3333] hover:opacity-80 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newCustomLink.label}
                          onChange={(e) =>
                            setNewCustomLink((p) => ({ ...p, label: e.target.value }))
                          }
                          placeholder="Label (e.g. LeetCode)"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                        <input
                          type="url"
                          value={newCustomLink.url}
                          onChange={(e) =>
                            setNewCustomLink((p) => ({ ...p, url: e.target.value }))
                          }
                          placeholder="https://..."
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddCustomLink}
                        className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5 inline-flex items-center gap-1`}
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add Custom Link
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* C. Professional Summary */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('summary')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    C. Professional Summary ({currentRoleLabel})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.summary ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.summary && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-2.5">
                    <textarea
                      rows={4}
                      value={effectiveSummary}
                      onChange={(e) =>
                        setSummaryDrafts((prev) => ({
                          ...prev,
                          [selectedRole]: e.target.value,
                        }))
                      }
                      aria-label={`Professional summary for ${currentRoleLabel}`}
                      className={`${ADMIN_INPUT_CLASS} text-xs leading-relaxed`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#A3A3A3]">
                        Saved independently per target position.
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveSummary}
                        className={`${ADMIN_BTN_PRIMARY} text-xs py-2 inline-flex items-center gap-1.5`}
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        Save Summary
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* D. Technical Skills */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('skills')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    D. Technical Skills ({resolvedResumeSkills.length})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.skills ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.skills && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-3">
                    <p className="text-[11px] text-[#A3A3A3]">
                      Select Dashboard skills for {currentRoleLabel} or add position-specific skills.
                    </p>
                    <div className="max-h-44 overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                      {allSkills.map((skill) => {
                        const checked = effectiveSelectedSkillIds.includes(skill.id)
                        return (
                          <button
                            key={skill.id}
                            type="button"
                            onClick={() => handleToggleDashboardSkill(skill.id)}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#FFD600] bg-[#FFD600]/15 text-white'
                                : 'border-[#303030] bg-[#111111] text-[#A3A3A3] hover:text-white'
                            }`}
                          >
                            {skill.name}
                          </button>
                        )
                      })}
                    </div>

                    {(activeRoleConfig.customSkills || []).length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#303030]">
                        <p className="text-[11px] font-semibold text-[#A3A3A3]">
                          Custom Skills ({currentRoleLabel})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(activeRoleConfig.customSkills || []).map((cs) => (
                            <span
                              key={cs.id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#303030] bg-[#242424] text-xs text-white"
                            >
                              {cs.name} ({cs.category})
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomSkill(cs.id)}
                                aria-label={`Delete skill ${cs.name}`}
                                className="text-[#FF3333] cursor-pointer"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#303030] space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newSkillDraft.name}
                          onChange={(e) =>
                            setNewSkillDraft((p) => ({ ...p, name: e.target.value }))
                          }
                          placeholder="Add skill (e.g. GraphQL)"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                        <select
                          value={newSkillDraft.category}
                          onChange={(e) =>
                            setNewSkillDraft((p) => ({ ...p, category: e.target.value }))
                          }
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        >
                          <option value="Frontend">Frontend</option>
                          <option value="Backend">Backend</option>
                          <option value="Database">Database</option>
                          <option value="Tools">Tools &amp; Others</option>
                          <option value="Programming">Core Fundamentals</option>
                        </select>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#A3A3A3] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newSkillDraft.saveToDashboard}
                            onChange={(e) =>
                              setNewSkillDraft((p) => ({
                                ...p,
                                saveToDashboard: e.target.checked,
                              }))
                            }
                            className="accent-[#FFD600]"
                          />
                          Also save to global Dashboard skills
                        </label>
                        <button
                          type="button"
                          onClick={handleAddSkill}
                          className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5 inline-flex items-center gap-1`}
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Add Skill
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* E. Position-Based Projects (Exactly 2) */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('projects')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <FolderKanban className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    E. Projects — {currentRoleLabel} ({structuredProjects.length}/2)
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.projects ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.projects && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-3">
                    <div className="relative">
                      <Search
                        className="w-3.5 h-3.5 text-[#A3A3A3] absolute left-2.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={projectSearchQuery}
                        onChange={(e) => setProjectSearchQuery(e.target.value)}
                        placeholder="Search Dashboard projects..."
                        aria-label="Search Dashboard projects"
                        className={`${ADMIN_INPUT_CLASS} pl-8 py-1.5 text-xs`}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {([0, 1] as const).map((slotIndex) => {
                        const selectedId = currentProjectSlots[slotIndex] || ''
                        const otherId = currentProjectSlots[slotIndex === 0 ? 1 : 0] || ''
                        return (
                          <label
                            key={slotIndex}
                            className="block text-[11px] font-semibold text-[#A3A3A3]"
                          >
                            Project Slot {slotIndex + 1}
                            <select
                              value={selectedId}
                              onChange={(e) => handleProjectSlotChange(slotIndex, e.target.value)}
                              aria-label={`Project Slot ${slotIndex + 1} for ${currentRoleLabel}`}
                              className={`${ADMIN_INPUT_CLASS} mt-1 py-2 text-xs`}
                            >
                              <option value="">-- Select Project --</option>
                              {filteredDropdownProjects.map((proj) => {
                                const isUsedInOther = Boolean(otherId && otherId === proj.id)
                                return (
                                  <option
                                    key={proj.id}
                                    value={proj.id}
                                    disabled={isUsedInOther}
                                  >
                                    {proj.title}
                                    {isUsedInOther ? ' (In other slot)' : ''}
                                  </option>
                                )
                              })}
                            </select>
                          </label>
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleSavePositionProjects}
                      className={`${ADMIN_BTN_PRIMARY} text-xs py-2 inline-flex items-center gap-1.5`}
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      Save {currentRoleLabel} Projects
                    </button>

                    {structuredProjects.length > 0 && (
                      <div className="pt-2 border-t border-[#303030] space-y-2">
                        <p className="text-[11px] font-semibold text-[#A3A3A3]">
                          Structured Project Details (Problem Solved &amp; Key Features)
                        </p>
                        {structuredProjects.map((sp) => {
                          const isEditing = editingProjectId === sp.id
                          const draft = overrideDrafts[sp.id]
                          return (
                            <div key={sp.id} className={`${ADMIN_ELEVATED_CLASS} p-3 space-y-2`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white truncate">
                                  {sp.title}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    isEditing
                                      ? setEditingProjectId(null)
                                      : startEditingProjectBullets(sp.id)
                                  }
                                  className="text-[11px] font-semibold text-[#FFD600] hover:underline cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Edit3 className="w-3 h-3" aria-hidden="true" />
                                  {isEditing ? 'Close' : 'Refine Bullets'}
                                </button>
                              </div>
                              {isEditing && draft && (
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    value={draft.problemSolved}
                                    onChange={(e) =>
                                      setOverrideDrafts((prev) => ({
                                        ...prev,
                                        [sp.id]: { ...draft, problemSolved: e.target.value },
                                      }))
                                    }
                                    placeholder="Problem Solved (1–2 concise lines)"
                                    className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                                  />
                                  <textarea
                                    rows={3}
                                    value={draft.featuresText}
                                    onChange={(e) =>
                                      setOverrideDrafts((prev) => ({
                                        ...prev,
                                        [sp.id]: { ...draft, featuresText: e.target.value },
                                      }))
                                    }
                                    placeholder="One Key Feature per line (max 3)"
                                    className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                                  />
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveProjectBullets(sp.id)}
                                      className={`${ADMIN_BTN_PRIMARY} text-xs py-1.5 px-3`}
                                    >
                                      Save Bullets
                                    </button>
                                    {projectOverrides[sp.id] && (
                                      <button
                                        type="button"
                                        onClick={() => handleClearProjectOverride(sp.id)}
                                        className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5 px-3`}
                                      >
                                        Reset
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* F. Work Experience & Training */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('experience')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    F. Experience &amp; Training ({resolvedResumeExperience.length})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.experience ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.experience && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-3">
                    <div className="space-y-2">
                      {rawExperienceAll.map((exp) => {
                        const checked = effectiveSelectedExpIds.includes(exp.id)
                        const kind = inferExperienceType(exp)
                        return (
                          <div
                            key={exp.id}
                            className={`${ADMIN_ELEVATED_CLASS} p-2.5 flex items-start justify-between gap-2 text-xs`}
                          >
                            <label className="flex items-start gap-2 cursor-pointer min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleExperience(exp.id)}
                                className="mt-0.5 accent-[#FFD600]"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-white">
                                  {exp.role} {exp.company ? `— ${exp.company}` : ''}
                                </p>
                                <p className="text-[11px] text-[#A3A3A3]">
                                  {exp.duration} •{' '}
                                  <span className="uppercase tracking-wider text-[#FFD600]">
                                    {kind}
                                  </span>
                                </p>
                              </div>
                            </label>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExpId(exp.id)
                                  setNewExpDraft({
                                    role: exp.role,
                                    company: exp.company,
                                    duration: exp.duration,
                                    description: exp.description,
                                    entryType: kind,
                                  })
                                }}
                                aria-label={`Edit ${exp.role}`}
                                className="text-[#FFD600] hover:opacity-80 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExperienceEntry(exp.id)}
                                aria-label={`Delete ${exp.role}`}
                                className="text-[#FF3333] hover:opacity-80 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="pt-2 border-t border-[#303030] space-y-2">
                      <p className="text-[11px] font-semibold text-[#A3A3A3]">
                        {editingExpId ? 'Edit Experience / Training Entry' : 'Add Experience / Training Entry'}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newExpDraft.role}
                          onChange={(e) =>
                            setNewExpDraft((p) => ({ ...p, role: e.target.value }))
                          }
                          placeholder="Role / Program Title"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                        <input
                          type="text"
                          value={newExpDraft.company}
                          onChange={(e) =>
                            setNewExpDraft((p) => ({ ...p, company: e.target.value }))
                          }
                          placeholder="Company / Institute"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                        <input
                          type="text"
                          value={newExpDraft.duration}
                          onChange={(e) =>
                            setNewExpDraft((p) => ({ ...p, duration: e.target.value }))
                          }
                          placeholder="Duration (e.g. Jun 2025 – Jul 2025)"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                        <select
                          value={newExpDraft.entryType}
                          onChange={(e) =>
                            setNewExpDraft((p) => ({
                              ...p,
                              entryType: e.target.value as ExperienceEntryType,
                            }))
                          }
                          aria-label="Entry Category"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        >
                          <option value="employment">Work Experience (Employment)</option>
                          <option value="internship">Work Experience (Internship)</option>
                          <option value="training">Professional Training (Separate)</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={newExpDraft.description}
                        onChange={(e) =>
                          setNewExpDraft((p) => ({ ...p, description: e.target.value }))
                        }
                        placeholder="Key contributions or training details (one bullet per line)"
                        className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSaveExperienceEntry}
                          className={`${ADMIN_BTN_PRIMARY} text-xs py-1.5 inline-flex items-center gap-1`}
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          {editingExpId ? 'Update Entry' : 'Add Entry'}
                        </button>
                        {editingExpId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExpId(null)
                              setNewExpDraft({
                                role: '',
                                company: '',
                                duration: '',
                                description: '',
                                entryType: 'employment',
                              })
                            }}
                            className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5`}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* G. Education */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('education')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    G. Education ({effectiveSelectedEduKeys.length})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.education ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.education && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { key: 'bachelors', label: "Bachelor's" },
                          { key: 'diploma', label: 'Diploma' },
                          { key: 'tenth', label: '10th / Secondary' },
                        ] as const
                      ).map((opt) => (
                        <label
                          key={opt.key}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#303030] bg-[#111111] text-xs text-white cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={effectiveSelectedEduKeys.includes(opt.key)}
                            onChange={() => handleToggleEducationKey(opt.key)}
                            className="accent-[#FFD600]"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>

                    {activeEducationData?.bachelors && (
                      <div className={`${ADMIN_ELEVATED_CLASS} p-3 space-y-2`}>
                        <p className="text-[11px] font-bold text-[#FFD600]">Bachelor&apos;s Details</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={activeEducationData.bachelors.degree}
                            onChange={(e) =>
                              setEduDraft({
                                ...(activeEducationData || {}),
                                bachelors: {
                                  ...activeEducationData.bachelors!,
                                  degree: e.target.value,
                                },
                              })
                            }
                            placeholder="Degree"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            value={activeEducationData.bachelors.college}
                            onChange={(e) =>
                              setEduDraft({
                                ...(activeEducationData || {}),
                                bachelors: {
                                  ...activeEducationData.bachelors!,
                                  college: e.target.value,
                                },
                              })
                            }
                            placeholder="College / University"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            value={activeEducationData.bachelors.year}
                            onChange={(e) =>
                              setEduDraft({
                                ...(activeEducationData || {}),
                                bachelors: {
                                  ...activeEducationData.bachelors!,
                                  year: e.target.value,
                                },
                              })
                            }
                            placeholder="Years"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            value={activeEducationData.bachelors.cgpa || ''}
                            onChange={(e) =>
                              setEduDraft({
                                ...(activeEducationData || {}),
                                bachelors: {
                                  ...activeEducationData.bachelors!,
                                  cgpa: e.target.value,
                                },
                              })
                            }
                            placeholder="CGPA (optional)"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveEducationDetails}
                          className={`${ADMIN_BTN_PRIMARY} text-xs py-1.5 inline-flex items-center gap-1`}
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          Save Education
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* H. Certifications */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('certifications')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    H. Certifications ({resolvedResumeCerts.length})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.certifications ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.certifications && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-3">
                    {certifications.map((cert) => (
                      <div
                        key={cert.id}
                        className={`${ADMIN_ELEVATED_CLASS} px-3 py-2 flex items-center justify-between gap-2 text-xs`}
                      >
                        <label className="flex items-center gap-2 cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={effectiveSelectedCertIds.includes(cert.id)}
                            onChange={() => handleToggleCert(cert.id)}
                            className="accent-[#FFD600]"
                          />
                          <span className="truncate text-white">
                            {cert.title} {cert.issuer ? `— ${cert.issuer}` : ''}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteCertification(cert.id)}
                          aria-label={`Delete ${cert.title}`}
                          className="text-[#FF3333] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#303030]">
                      <input
                        type="text"
                        value={newCertDraft.title}
                        onChange={(e) =>
                          setNewCertDraft((p) => ({ ...p, title: e.target.value }))
                        }
                        placeholder="Certificate title"
                        className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs sm:col-span-2`}
                      />
                      <input
                        type="text"
                        value={newCertDraft.year}
                        onChange={(e) =>
                          setNewCertDraft((p) => ({ ...p, year: e.target.value }))
                        }
                        placeholder="Date / Year"
                        className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCertDraft.issuer}
                        onChange={(e) =>
                          setNewCertDraft((p) => ({ ...p, issuer: e.target.value }))
                        }
                        placeholder="Issuer (e.g. freeCodeCamp)"
                        className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs flex-1`}
                      />
                      <button
                        type="button"
                        onClick={handleAddCertification}
                        className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5 inline-flex items-center gap-1 shrink-0`}
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* I. Hobbies & Achievements */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('hobbies')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    I. Hobbies &amp; Achievements ({resolvedHobbies.length + resolvedAchievements.length})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.hobbies ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.hobbies && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-3">
                    <p className="text-[11px] text-[#A3A3A3]">
                      Optional — hidden automatically from the resume when left empty.
                    </p>
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold text-white">Achievements</p>
                      <div className="flex flex-wrap gap-1.5">
                        {resolvedAchievements.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#303030] bg-[#242424] text-xs text-white"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() => handleRemoveHobbyOrAchievement('achievements', idx)}
                              aria-label={`Remove achievement ${item}`}
                              className="text-[#FF3333] cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newAchievementText}
                          onChange={(e) => setNewAchievementText(e.target.value)}
                          placeholder="Add achievement..."
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs flex-1`}
                        />
                        <button
                          type="button"
                          onClick={() => handleAddHobbyOrAchievement('achievements')}
                          className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5`}
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#303030]">
                      <p className="text-[11px] font-semibold text-white">Hobbies</p>
                      <div className="flex flex-wrap gap-1.5">
                        {resolvedHobbies.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#303030] bg-[#242424] text-xs text-white"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() => handleRemoveHobbyOrAchievement('hobbies', idx)}
                              aria-label={`Remove hobby ${item}`}
                              className="text-[#FF3333] cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newHobbyText}
                          onChange={(e) => setNewHobbyText(e.target.value)}
                          placeholder="Add hobby..."
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs flex-1`}
                        />
                        <button
                          type="button"
                          onClick={() => handleAddHobbyOrAchievement('hobbies')}
                          className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5`}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* J. Custom Sections & Section Order */}
              <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => togglePanel('custom')}
                  className={panelHeaderClass}
                >
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    J. Custom Sections &amp; Section Order ({resolvedCustomSections.length})
                  </span>
                  <span className="text-xs text-[#A3A3A3]">
                    {openPanels.custom ? 'Hide' : 'Edit'}
                  </span>
                </button>
                {openPanels.custom && (
                  <div className="p-4 pt-2 border-t border-[#303030] space-y-4">
                    {/* Create Custom Section */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCustomSectionTitle}
                        onChange={(e) => setNewCustomSectionTitle(e.target.value)}
                        placeholder="New section title (e.g. Open Source, Publications)"
                        className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs flex-1`}
                      />
                      <button
                        type="button"
                        onClick={handleCreateCustomSection}
                        className={`${ADMIN_BTN_PRIMARY} text-xs py-1.5 px-3 inline-flex items-center gap-1 shrink-0`}
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Create
                      </button>
                    </div>

                    {resolvedCustomSections.map((sec, sIdx) => (
                      <div key={sec.id} className={`${ADMIN_ELEVATED_CLASS} p-3 space-y-2.5`}>
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) => {
                              const next = resolvedCustomSections.map((s) =>
                                s.id === sec.id ? { ...s, title: e.target.value } : s
                              )
                              void handleUpdateCustomSections(next)
                            }}
                            aria-label={`Title for custom section ${sec.title}`}
                            className={`${ADMIN_INPUT_CLASS} py-1 text-xs font-bold flex-1`}
                          />
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() =>
                                handleUpdateCustomSections(
                                  reorderCustomSectionsList(resolvedCustomSections, sIdx, 'up')
                                )
                              }
                              aria-label={`Move ${sec.title} up`}
                              className="p-1 rounded border border-[#303030] text-[#A3A3A3] hover:text-white disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={sIdx === resolvedCustomSections.length - 1}
                              onClick={() =>
                                handleUpdateCustomSections(
                                  reorderCustomSectionsList(resolvedCustomSections, sIdx, 'down')
                                )
                              }
                              aria-label={`Move ${sec.title} down`}
                              className="p-1 rounded border border-[#303030] text-[#A3A3A3] hover:text-white disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const next = resolvedCustomSections.map((s) =>
                                  s.id === sec.id ? { ...s, enabled: !s.enabled } : s
                                )
                                void handleUpdateCustomSections(next)
                              }}
                              className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                                sec.enabled
                                  ? 'bg-[#FFD600]/20 text-[#FFD600]'
                                  : 'bg-[#111111] text-[#A3A3A3]'
                              }`}
                            >
                              {sec.enabled ? 'Shown' : 'Hidden'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateCustomSections(
                                  resolvedCustomSections.filter((s) => s.id !== sec.id),
                                  'Deleted custom section.'
                                )
                              }
                              aria-label={`Delete ${sec.title}`}
                              className={ADMIN_BTN_DANGER + ' p-1.5'}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <ul className="space-y-1">
                          {sec.entries.map((entry, eIdx) => (
                            <li
                              key={eIdx}
                              className="flex items-center justify-between gap-2 text-xs text-[#A3A3A3] bg-[#111111] px-2.5 py-1.5 rounded-lg"
                            >
                              <span className="truncate">{entry}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = resolvedCustomSections.map((s) =>
                                    s.id === sec.id
                                      ? { ...s, entries: s.entries.filter((_, i) => i !== eIdx) }
                                      : s
                                  )
                                  void handleUpdateCustomSections(next)
                                }}
                                aria-label={`Remove entry ${entry}`}
                                className="text-[#FF3333] cursor-pointer shrink-0"
                              >
                                ×
                              </button>
                            </li>
                          ))}
                        </ul>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newSectionEntryMap[sec.id] || ''}
                            onChange={(e) =>
                              setNewSectionEntryMap((prev) => ({
                                ...prev,
                                [sec.id]: e.target.value,
                              }))
                            }
                            placeholder={`Add bullet to ${sec.title}...`}
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs flex-1`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const entryText = (newSectionEntryMap[sec.id] || '').trim()
                              if (!entryText) return
                              const next = resolvedCustomSections.map((s) =>
                                s.id === sec.id
                                  ? { ...s, entries: [...s.entries, entryText] }
                                  : s
                              )
                              setNewSectionEntryMap((prev) => ({ ...prev, [sec.id]: '' }))
                              void handleUpdateCustomSections(next)
                            }}
                            className={`${ADMIN_BTN_SECONDARY} text-xs py-1.5`}
                          >
                            Add Entry
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Section Ordering */}
                    <div className="pt-2 border-t border-[#303030] space-y-2">
                      <p className="text-[11px] font-semibold text-[#A3A3A3] flex items-center gap-1.5">
                        <LayoutList className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                        Resume Section Order ({currentRoleLabel})
                      </p>
                      <div className="space-y-1">
                        {resolvedSectionOrder.map((secKey, idx) => (
                          <div
                            key={secKey}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#111111] border border-[#303030] text-xs"
                          >
                            <span className="text-white font-medium">
                              {idx + 1}. {RESUME_SECTION_LABELS[secKey]}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveSectionOrder(idx, 'up')}
                                aria-label={`Move ${RESUME_SECTION_LABELS[secKey]} up`}
                                className="p-1 text-[#A3A3A3] hover:text-white disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === resolvedSectionOrder.length - 1}
                                onClick={() => handleMoveSectionOrder(idx, 'down')}
                                aria-label={`Move ${RESUME_SECTION_LABELS[secKey]} down`}
                                className="p-1 text-[#A3A3A3] hover:text-white disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* RIGHT COLUMN: Live Resume Preview */}
        <section
          aria-label="Live Resume Preview"
          className="min-w-0 w-full print:w-full print:m-0 print:p-0"
        >
          <div className="w-full max-w-[794px] mx-auto xl:ml-auto xl:mr-0 print:max-w-none print:w-full space-y-4 print:space-y-0">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#303030] bg-[#1B1B1B] px-4 py-3">
              <div className="inline-flex items-center gap-1 rounded-xl border border-[#303030] bg-[#090909] p-1">
                <button
                  type="button"
                  onClick={() => setPreviewTab('ats')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    previewTab === 'ats'
                      ? 'bg-[#FFD600] text-[#090909]'
                      : 'text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  ATS Resume
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('hr')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    previewTab === 'hr'
                      ? 'bg-[#FFD600] text-[#090909]'
                      : 'text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  HR Resume
                </button>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#A3A3A3]">
                <Eye className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
                <span>
                  Live Preview: <strong className="text-white">{currentRoleLabel}</strong>
                </span>
              </div>
            </div>

            <ResumeDocumentPreview doc={documentData} variant={previewTab} />
          </div>
        </section>
      </div>
    </div>
  )
}
