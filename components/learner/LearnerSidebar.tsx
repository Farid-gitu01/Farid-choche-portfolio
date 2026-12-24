'use client'

import Link from 'next/link'
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  Code2,
  Cpu,
  Flame,
  FolderGit2,
  FolderTree,
  History,
  Layers,
  LayoutDashboard,
  Link2,
  ListChecks,
  LogOut,
  Route,
  Settings,
  Target,
} from 'lucide-react'

export type LearnerTab =
  | 'overview'
  | 'paths'
  | 'mern'
  | 'dsa'
  | 'cs_fundamentals'
  | 'modules'
  | 'topics'
  | 'daily'
  | 'assignments'
  | 'practice'
  | 'projects'
  | 'resources'
  | 'analytics'
  | 'history'
  | 'goals'
  | 'settings'

interface NavItem {
  id: LearnerTab
  label: string
  icon: React.ReactNode
  badge?: string
}

interface NavGroup {
  heading: string
  items: NavItem[]
}

export function LearnerSidebar({
  activeTab,
  onSelectTab,
  userEmail,
  displayName,
  onLogout,
  todayPendingCount,
}: {
  activeTab: LearnerTab
  onSelectTab: (tab: LearnerTab) => void
  userEmail: string | null
  displayName?: string
  onLogout: () => void
  todayPendingCount: number
}) {
  const groups: NavGroup[] = [
    {
      heading: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'paths', label: 'Learning Paths', icon: <Route className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Core Tracks',
      items: [
        { id: 'mern', label: 'MERN / Full-Stack', icon: <Code2 className="w-4 h-4" /> },
        { id: 'dsa', label: 'DSA with C++', icon: <BookOpen className="w-4 h-4" /> },
        {
          id: 'cs_fundamentals',
          label: 'CS Fundamentals',
          icon: <Cpu className="w-4 h-4" />,
        },
      ],
    },
    {
      heading: 'Curriculum',
      items: [
        { id: 'modules', label: 'Modules & Submodules', icon: <Layers className="w-4 h-4" /> },
        { id: 'topics', label: 'Topic-wise Learning', icon: <FolderTree className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Daily Workflow',
      items: [
        {
          id: 'daily',
          label: 'Daily Targets & Tasks',
          icon: <CalendarCheck className="w-4 h-4" />,
          badge: todayPendingCount > 0 ? String(todayPendingCount) : undefined,
        },
        { id: 'assignments', label: 'Assignments', icon: <ListChecks className="w-4 h-4" /> },
        { id: 'practice', label: 'Practice', icon: <Flame className="w-4 h-4" /> },
        { id: 'projects', label: 'Project Tracking', icon: <FolderGit2 className="w-4 h-4" /> },
        { id: 'resources', label: 'Resources & Notes', icon: <Link2 className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Insights & Account',
      items: [
        { id: 'analytics', label: 'Progress Analytics', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'history', label: 'Learning History', icon: <History className="w-4 h-4" /> },
        { id: 'goals', label: 'Goals & Milestones', icon: <Target className="w-4 h-4" /> },
        { id: 'settings', label: 'Profile & Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ]

  return (
    <div className="flex flex-col h-full bg-[#12141C] border-r border-white/10 text-white">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B4FF39] shadow-[0_0_8px_#B4FF39]" />
            Learner Studio
          </h1>
          <Link
            href="/"
            className="text-[11px] font-mono text-[#9CA3AF] hover:text-[#B4FF39] transition-colors"
          >
            Portfolio ↗
          </Link>
        </div>
        <p className="text-xs text-[#9CA3AF] mt-1">Private Learning OS</p>
      </div>

      <nav aria-label="Learner workspace navigation" className="flex-1 p-3.5 space-y-5 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.heading} className="space-y-1">
            <p className="px-3 text-[10px] font-mono uppercase tracking-widest text-[#6B7280]">
              {group.heading}
            </p>
            {group.items.map((item) => {
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B4FF39] text-[#0A0B0F] font-semibold'
                      : 'text-[#9CA3AF] hover:bg-[#B4FF39]/10 hover:text-[#B4FF39]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        active ? 'bg-[#0A0B0F] text-[#B4FF39]' : 'bg-[#B4FF39]/15 text-[#B4FF39]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 bg-[#0A0B0F]">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-[#B4FF39]/10 border border-[#B4FF39]/30 flex items-center justify-center text-xs font-bold text-[#B4FF39] uppercase shrink-0">
            {(displayName || userEmail || 'LN').slice(0, 2)}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">
              {displayName || userEmail}
            </p>
            <p className="text-[10px] text-[#9CA3AF] truncate">{userEmail || 'Learner Account'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-300 border border-red-500/30 font-medium hover:bg-red-500/20 transition-colors text-xs cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  )
}
