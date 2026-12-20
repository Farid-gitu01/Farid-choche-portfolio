'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  computeAttendanceMonthStats,
  getTodayDateKey,
  type AttendanceCalendarCell,
  type LearnerAttendanceRecord,
} from '@/lib/learner-data'
import {
  LEARNER_BTN_PRIMARY,
  LEARNER_BTN_SECONDARY,
  LEARNER_CARD_CLASS,
  LEARNER_INPUT_CLASS,
  SectionHeader,
  StatCard,
} from '@/components/learner/LearnerUI'
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Flame,
  ShieldAlert,
  XCircle,
} from 'lucide-react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

export function AttendanceSection({
  attendance,
  onMarkAttendance,
  onCorrectPastAttendance,
  embedded = false,
}: {
  attendance: Record<string, LearnerAttendanceRecord>
  onMarkAttendance: (params: {
    date: string
    status: LearnerAttendanceRecord['status']
    studyMinutes?: number
    focusTrack?: string
    notes?: string
    source: 'manual' | 'correction'
  }) => Promise<void>
  onCorrectPastAttendance: (params: {
    date: string
    status: LearnerAttendanceRecord['status']
    studyMinutes?: number
    focusTrack?: string
    notes?: string
  }) => Promise<void>
  embedded?: boolean
}) {
  const todayKey = getTodayDateKey()
  const [todayYear, todayMonth] = todayKey.split('-').map(Number)
  const [viewYear, setViewYear] = useState(todayYear)
  const [viewMonth, setViewMonth] = useState(todayMonth - 1)
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)

  const [todayMinutes, setTodayMinutes] = useState('90')
  const [todayTrack, setTodayTrack] = useState('MERN & DSA')
  const [todayNotes, setTodayNotes] = useState('')
  const [markingToday, setMarkingToday] = useState(false)

  // Graph interactive hover state
  const [hoveredDailyKey, setHoveredDailyKey] = useState<string | null>(null)
  const [hoveredWeekKey, setHoveredWeekKey] = useState<string | null>(null)
  const [hoveredMonthKey, setHoveredMonthKey] = useState<string | null>(null)

  // Safe past correction state
  const [correctionOpen, setCorrectionOpen] = useState(false)
  const [correctionConfirm, setCorrectionConfirm] = useState(false)
  const [corrStatus, setCorrStatus] = useState<LearnerAttendanceRecord['status']>('present')
  const [corrMinutes, setCorrMinutes] = useState('60')
  const [corrTrack, setCorrTrack] = useState('MERN & DSA')
  const [corrNotes, setCorrNotes] = useState('')
  const [savingCorrection, setSavingCorrection] = useState(false)

  const stats = useMemo(
    () => computeAttendanceMonthStats(attendance, viewYear, viewMonth, todayKey),
    [attendance, viewYear, viewMonth, todayKey]
  )

  const selectedCell: AttendanceCalendarCell | undefined = useMemo(
    () =>
      stats.cells.find((c) => c.dateKey === selectedDateKey) ??
      stats.cells.find((c) => c.isCurrentMonth),
    [stats.cells, selectedDateKey]
  )

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const goCurrentMonth = () => {
    setViewYear(todayYear)
    setViewMonth(todayMonth - 1)
    setSelectedDateKey(todayKey)
  }

  const handleMarkToday = async (e: React.FormEvent) => {
    e.preventDefault()
    if (stats.todayMarked) return
    setMarkingToday(true)
    try {
      const mins = Number(todayMinutes)
      await onMarkAttendance({
        date: todayKey,
        status: 'present',
        studyMinutes: Number.isFinite(mins) && mins > 0 ? mins : undefined,
        focusTrack: todayTrack.trim() || 'General',
        notes: todayNotes.trim() || undefined,
        source: 'manual',
      })
      setSelectedDateKey(todayKey)
      setTodayNotes('')
    } finally {
      setMarkingToday(false)
    }
  }

  const handleSelectCell = (cell: AttendanceCalendarCell) => {
    setSelectedDateKey(cell.dateKey)
    setCorrectionOpen(false)
    setCorrectionConfirm(false)
    setCorrStatus(cell.record?.status ?? 'present')
    setCorrMinutes(cell.record?.studyMinutes ? String(cell.record.studyMinutes) : '60')
    setCorrTrack(cell.record?.focusTrack || 'MERN & DSA')
    setCorrNotes(cell.record?.notes || '')
  }

  const handleSavePastCorrection = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCell || !selectedCell.isPast || !correctionConfirm) return
    setSavingCorrection(true)
    try {
      const mins = Number(corrMinutes)
      await onCorrectPastAttendance({
        date: selectedCell.dateKey,
        status: corrStatus,
        studyMinutes:
          corrStatus === 'present' && Number.isFinite(mins) && mins > 0 ? mins : undefined,
        focusTrack: corrTrack.trim() || undefined,
        notes: corrNotes.trim() || undefined,
      })
      setCorrectionOpen(false)
      setCorrectionConfirm(false)
    } finally {
      setSavingCorrection(false)
    }
  }

  const hoveredDaily = stats.dailyAttendanceActivity.find((d) => d.dateKey === hoveredDailyKey)
  const hoveredWeek = stats.weeklyAttendanceTrend.find((w) => w.weekKey === hoveredWeekKey)
  const hoveredMonth = stats.monthlyBreakdown.find((m) => m.monthKey === hoveredMonthKey)
  const totalPresentPlusAbsent = stats.totalAttended + stats.totalMissed

  return (
    <div className="space-y-6">
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#B4FF39]">
              Consistency &amp; Discipline
            </p>
            <h3 className="text-xl font-bold text-white tracking-tight">
              Daily Attendance Calendar &amp; Analytics
            </h3>
            <p className="text-xs text-[#9CA3AF]">
              Mark today present directly from Overview, inspect past dates, and track streaks &amp; attendance trends.
            </p>
          </div>
          <button type="button" onClick={goCurrentMonth} className={LEARNER_BTN_SECONDARY}>
            <CalendarCheck className="w-4 h-4 text-[#B4FF39]" />
            Jump to Today ({todayKey})
          </button>
        </div>
      ) : (
        <SectionHeader
          eyebrow="Consistency & Discipline"
          title="Daily Attendance Calendar"
          description="Track real daily study attendance with monthly calendar alignment, streaks, and persistent Firebase history."
          action={
            <button type="button" onClick={goCurrentMonth} className={LEARNER_BTN_SECONDARY}>
              <CalendarCheck className="w-4 h-4 text-[#B4FF39]" />
              Jump to Today ({todayKey})
            </button>
          }
        />
      )}

      {/* Attendance Statistics Near Calendar (6 explicit metrics) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          label="Total Present Days"
          value={stats.totalAttended}
          sublabel="Recorded in Firebase"
          accent
        />
        <StatCard
          label="Total Absent Days"
          value={stats.totalMissed}
          sublabel="Past unmarked (no future)"
        />
        <StatCard
          label="Overall Attendance"
          value={`${stats.overallPct}%`}
          sublabel={`${stats.totalAttended}/${Math.max(0, totalPresentPlusAbsent)} days`}
          progressPct={stats.overallPct}
        />
        <StatCard
          label="Current Month"
          value={`${stats.monthlyPct}%`}
          sublabel={`${stats.monthlyAttended} present · ${stats.monthlyMissed} absent`}
          progressPct={stats.monthlyPct}
        />
        <StatCard
          label="Current Streak"
          value={`${stats.currentStreak}d`}
          sublabel={stats.todayMarked ? "Today's check-in done" : 'Mark today to extend'}
        />
        <StatCard
          label="Longest Streak"
          value={`${stats.longestStreak}d`}
          sublabel="Best consecutive run"
        />
      </div>

      {/* Today's Check-In Bar */}
      <div
        className={`rounded-2xl border p-5 ${
          stats.todayMarked
            ? 'border-emerald-500/35 bg-emerald-500/10'
            : 'border-[#B4FF39]/35 bg-[#12141C]'
        }`}
      >
        {stats.todayMarked ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#B4FF39] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-white">
                  Attendance Already Recorded for Today ({todayKey})
                </p>
                <p className="text-xs text-[#D1D5DB] mt-0.5">
                  {[
                    stats.todayRecord?.focusTrack ? `Focus: ${stats.todayRecord.focusTrack}` : null,
                    stats.todayRecord?.studyMinutes
                      ? `${stats.todayRecord.studyMinutes} mins`
                      : null,
                    stats.todayRecord?.notes || null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Present · Duplicate check-in prevented automatically.'}
                </p>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-full bg-[#B4FF39] text-[#0A0B0F] text-xs font-bold inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              Present Today
            </span>
          </div>
        ) : (
          <form onSubmit={handleMarkToday} className="space-y-3">
            <div>
              <h4 className="text-base font-bold text-white">
                Today&apos;s Attendance Status ({todayKey}): Not Marked Yet
              </h4>
              <p className="text-xs text-[#9CA3AF]">
                Click Mark Present once you complete or start your study session. Duplicate entries for today are blocked automatically.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="number"
                min={10}
                max={720}
                value={todayMinutes}
                onChange={(e) => setTodayMinutes(e.target.value)}
                placeholder="Study minutes"
                aria-label="Today's study minutes"
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={todayTrack}
                onChange={(e) => setTodayTrack(e.target.value)}
                placeholder="Track studied (MERN, DSA, CS...)"
                aria-label="Track studied today"
                className={LEARNER_INPUT_CLASS}
              />
              <input
                type="text"
                value={todayNotes}
                onChange={(e) => setTodayNotes(e.target.value)}
                placeholder="Session note (optional)..."
                aria-label="Attendance session note"
                className={LEARNER_INPUT_CLASS}
              />
              <button type="submit" disabled={markingToday} className={LEARNER_BTN_PRIMARY}>
                <CalendarCheck className="w-4 h-4" />
                {markingToday ? 'Recording...' : 'Mark Present'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Calendar + Date Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className={`${LEARNER_CARD_CLASS} xl:col-span-2 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="text-lg font-bold text-white">{monthLabel}</h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className={LEARNER_BTN_SECONDARY}
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className={LEARNER_BTN_SECONDARY}
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Status Legend */}
          <div className="flex flex-wrap gap-3 text-[11px] text-[#D1D5DB]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B4FF39]" /> Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" /> Absent (Past)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-[#B4FF39]" /> Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Excused
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" /> Future
            </span>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF] py-1.5"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {stats.cells.map((cell) => {
              const isSelected = cell.dateKey === selectedDateKey
              let styleClass =
                'border-white/10 bg-[#0A0B0F] text-[#9CA3AF] hover:border-white/25'
              let badge = ''

              if (cell.status === 'attended') {
                styleClass =
                  'border-[#B4FF39]/40 bg-[#B4FF39]/15 text-[#B4FF39] hover:border-[#B4FF39]'
                badge = '✓'
              } else if (cell.status === 'missed') {
                styleClass =
                  'border-red-500/25 bg-red-500/5 text-red-300 hover:border-red-400/50'
                badge = '×'
              } else if (cell.status === 'excused') {
                styleClass =
                  'border-sky-500/30 bg-sky-500/10 text-sky-300 hover:border-sky-400'
                badge = '•'
              } else if (cell.status === 'pending_today') {
                styleClass =
                  'border-[#B4FF39] bg-[#B4FF39]/5 text-white ring-1 ring-[#B4FF39]/60'
                badge = 'Today'
              } else if (cell.status === 'future') {
                styleClass = 'border-white/5 bg-[#0A0B0F]/40 text-[#4B5563]'
              }

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => handleSelectCell(cell)}
                  aria-label={`Attendance date ${cell.dateKey}: ${
                    cell.status === 'attended'
                      ? 'present'
                      : cell.status === 'missed'
                        ? 'absent'
                        : cell.status
                  }`}
                  className={`min-h-[56px] sm:min-h-[64px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between text-left transition-all cursor-pointer ${styleClass} ${
                    !cell.isCurrentMonth ? 'opacity-45' : ''
                  } ${isSelected ? 'ring-2 ring-white' : ''}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold">{cell.dayNumber}</span>
                    {badge && (
                      <span className="text-[10px] font-mono font-bold leading-none">
                        {badge}
                      </span>
                    )}
                  </div>
                  {cell.record?.studyMinutes ? (
                    <span className="text-[10px] font-mono opacity-85 truncate w-full">
                      {cell.record.studyMinutes}m
                    </span>
                  ) : cell.isToday && cell.status === 'pending_today' ? (
                    <span className="text-[9px] font-mono text-[#B4FF39] truncate w-full">
                      Unmarked
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        {/* Date Details & Safe Past Correction Panel */}
        <div className={`${LEARNER_CARD_CLASS} space-y-4`}>
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#B4FF39]">
              Selected Date Inspector
            </p>
            <h4 className="text-lg font-bold text-white mt-0.5">
              {selectedCell?.dateKey || selectedDateKey}
            </h4>
          </div>

          {selectedCell && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#9CA3AF]">Status</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
                      selectedCell.status === 'attended'
                        ? 'bg-[#B4FF39]/15 text-[#B4FF39]'
                        : selectedCell.status === 'missed'
                          ? 'bg-red-500/15 text-red-300'
                          : selectedCell.status === 'excused'
                            ? 'bg-sky-500/15 text-sky-300'
                            : selectedCell.status === 'pending_today'
                              ? 'bg-amber-500/15 text-amber-200'
                              : 'bg-white/5 text-[#9CA3AF]'
                    }`}
                  >
                    {selectedCell.status === 'attended' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {selectedCell.status === 'missed' && <XCircle className="w-3.5 h-3.5" />}
                    {selectedCell.status === 'attended'
                      ? 'Present'
                      : selectedCell.status === 'missed'
                        ? 'Absent'
                        : selectedCell.status === 'excused'
                          ? 'Excused'
                          : selectedCell.status === 'pending_today'
                            ? 'Today (Not Marked Yet)'
                            : 'Future Date'}
                  </span>
                </div>

                {selectedCell.record ? (
                  <>
                    {selectedCell.record.studyMinutes !== undefined && (
                      <p className="text-xs text-[#D1D5DB] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#B4FF39]" />
                        Study duration: <strong>{selectedCell.record.studyMinutes} minutes</strong>
                      </p>
                    )}
                    {selectedCell.record.focusTrack && (
                      <p className="text-xs text-[#D1D5DB]">
                        Focus track: <strong>{selectedCell.record.focusTrack}</strong>
                      </p>
                    )}
                    {selectedCell.record.notes && (
                      <p className="text-xs text-[#9CA3AF] pt-1 border-t border-white/10">
                        {selectedCell.record.notes}
                      </p>
                    )}
                    <p className="text-[10px] font-mono text-[#6B7280]">
                      Source: {selectedCell.record.source}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-[#9CA3AF]">
                    {selectedCell.isFuture
                      ? 'Future dates cannot be marked early and are never counted as absent.'
                      : selectedCell.isToday
                        ? 'Use Mark Present above to record today’s attendance.'
                        : 'No attendance check-in was recorded for this past day.'}
                  </p>
                )}
              </div>

              {selectedCell.isPast && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCorrectionOpen((prev) => !prev)
                      setCorrectionConfirm(false)
                    }}
                    className={`${LEARNER_BTN_SECONDARY} w-full`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {correctionOpen ? 'Hide Past Correction' : 'Correct Past Attendance'}
                  </button>

                  {correctionOpen && (
                    <form
                      onSubmit={handleSavePastCorrection}
                      className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-3"
                    >
                      <div className="flex items-start gap-2 text-xs text-amber-200">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          Past corrections are saved with{' '}
                          <code className="text-white">source: correction</code> without auto-marking other dates.
                        </span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-white mb-1">
                          Corrected Status
                        </label>
                        <select
                          value={corrStatus}
                          onChange={(e) =>
                            setCorrStatus(e.target.value as LearnerAttendanceRecord['status'])
                          }
                          className={LEARNER_INPUT_CLASS}
                        >
                          <option value="present">Present</option>
                          <option value="excused">Excused / Rest Day</option>
                          <option value="missed">Absent</option>
                        </select>
                      </div>

                      {corrStatus === 'present' && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min={10}
                            max={720}
                            value={corrMinutes}
                            onChange={(e) => setCorrMinutes(e.target.value)}
                            placeholder="Minutes"
                            className={LEARNER_INPUT_CLASS}
                          />
                          <input
                            type="text"
                            value={corrTrack}
                            onChange={(e) => setCorrTrack(e.target.value)}
                            placeholder="Track"
                            className={LEARNER_INPUT_CLASS}
                          />
                        </div>
                      )}

                      <input
                        type="text"
                        value={corrNotes}
                        onChange={(e) => setCorrNotes(e.target.value)}
                        placeholder="Reason / study note..."
                        className={LEARNER_INPUT_CLASS}
                      />

                      <label className="flex items-start gap-2 text-xs text-[#D1D5DB] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={correctionConfirm}
                          onChange={(e) => setCorrectionConfirm(e.target.checked)}
                          className="mt-0.5 accent-[#B4FF39]"
                        />
                        <span>Confirm updating attendance record for {selectedCell.dateKey}.</span>
                      </label>

                      <button
                        type="submit"
                        disabled={!correctionConfirm || savingCorrection}
                        className={`${LEARNER_BTN_PRIMARY} w-full`}
                      >
                        {savingCorrection ? 'Saving Correction...' : 'Save Past Correction'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Attendance Graph Card (Daily, Present vs Absent, Weekly Trend, Monthly %) */}
      <div id="overview-attendance-graph" className={`${LEARNER_CARD_CLASS} space-y-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#B4FF39]" />
              Attendance Graph &amp; Consistency Trends
            </h4>
            <p className="text-xs text-[#9CA3AF]">
              Updates live as attendance is marked or corrected (future dates are excluded).
            </p>
          </div>
          <span className="text-xs font-mono text-[#B4FF39]">
            Present {stats.totalAttended}d · Absent {stats.totalMissed}d · {stats.overallPct}% overall
          </span>
        </div>

        {/* Present vs Absent Ratio Bar */}
        <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white">Present vs Absent Days (Tracked Window)</span>
            <span className="font-mono text-[#D1D5DB]">
              <span className="text-[#B4FF39] font-bold">{stats.totalAttended} Present</span>
              {' · '}
              <span className="text-red-300 font-bold">{stats.totalMissed} Absent</span>
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-red-500/25 border border-white/10 overflow-hidden flex">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.overallPct}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="h-full bg-[#B4FF39]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 1. Daily Attendance Activity (14 days) */}
          <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-sm font-bold text-white">Daily Attendance (14 Days)</h5>
              <span className="text-[11px] font-mono text-[#9CA3AF]">
                {hoveredDaily
                  ? `${hoveredDaily.dateKey}: ${
                      hoveredDaily.status === 'pending_today'
                        ? 'Today (Unmarked)'
                        : hoveredDaily.status
                    }${hoveredDaily.minutes > 0 ? ` (${hoveredDaily.minutes}m)` : ''}`
                  : 'Hover bar'}
              </span>
            </div>
            <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 items-end h-28 pt-2">
              {stats.dailyAttendanceActivity.map((day) => {
                const maxMins = Math.max(
                  60,
                  ...stats.dailyAttendanceActivity.map((d) => d.minutes)
                )
                const barHeight =
                  day.status === 'present'
                    ? day.minutes > 0
                      ? Math.max(35, Math.round((day.minutes / maxMins) * 100))
                      : 75
                    : day.status === 'excused'
                      ? 45
                      : day.status === 'pending_today'
                        ? 30
                        : 18

                const barColor =
                  day.status === 'present'
                    ? 'bg-[#B4FF39]'
                    : day.status === 'excused'
                      ? 'bg-sky-400'
                      : day.status === 'pending_today'
                        ? 'bg-amber-300/70'
                        : 'bg-red-400/50'

                return (
                  <div
                    key={day.dateKey}
                    onMouseEnter={() => setHoveredDailyKey(day.dateKey)}
                    onMouseLeave={() =>
                      setHoveredDailyKey((prev) => (prev === day.dateKey ? null : prev))
                    }
                    className="h-full flex flex-col items-center justify-end gap-1 cursor-pointer"
                  >
                    <div className="w-full h-20 rounded bg-[#12141C] flex items-end overflow-hidden p-0.5">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${barHeight}%` }}
                        transition={{ duration: 0.45 }}
                        className={`w-full rounded-sm ${barColor} ${
                          hoveredDailyKey === day.dateKey ? 'brightness-125' : ''
                        }`}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-[#9CA3AF] truncate w-full text-center">
                      {day.dateKey.slice(8)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 2. Weekly Attendance Trend (6 Weeks) */}
          <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-sm font-bold text-white">Weekly Attendance Trend</h5>
              <span className="text-[11px] font-mono text-[#B4FF39]">
                {hoveredWeek
                  ? `${hoveredWeek.presentCount}P/${hoveredWeek.absentCount}A (${hoveredWeek.pct}%)`
                  : 'Last 6 wks'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
              {stats.weeklyAttendanceTrend.map((wk) => (
                <div
                  key={wk.weekKey}
                  onMouseEnter={() => setHoveredWeekKey(wk.weekKey)}
                  onMouseLeave={() =>
                    setHoveredWeekKey((prev) => (prev === wk.weekKey ? null : prev))
                  }
                  className="h-full flex flex-col items-center justify-end gap-1 cursor-pointer"
                >
                  <span className="text-[10px] font-mono text-[#9CA3AF]">{wk.pct}%</span>
                  <div className="w-full max-w-[32px] h-16 rounded-lg bg-[#12141C] border border-white/10 flex items-end overflow-hidden p-0.5">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${wk.pct}%` }}
                      transition={{ duration: 0.45 }}
                      className={`w-full rounded ${
                        hoveredWeekKey === wk.weekKey ? 'bg-[#D6FF7D]' : 'bg-[#B4FF39]'
                      }`}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-[#9CA3AF] truncate">{wk.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Monthly Attendance Percentage (6 Months) */}
          <div className="rounded-xl border border-white/10 bg-[#0A0B0F] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-sm font-bold text-white">Monthly Attendance %</h5>
              <span className="text-[11px] font-mono text-[#B4FF39]">
                {hoveredMonth
                  ? `${hoveredMonth.label}: ${hoveredMonth.attended}P / ${hoveredMonth.missed}A (${hoveredMonth.pct}%)`
                  : '6-month trend'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
              {stats.monthlyBreakdown.map((m) => (
                <div
                  key={m.monthKey}
                  onMouseEnter={() => setHoveredMonthKey(m.monthKey)}
                  onMouseLeave={() =>
                    setHoveredMonthKey((prev) => (prev === m.monthKey ? null : prev))
                  }
                  className="h-full flex flex-col items-center justify-end gap-1 cursor-pointer"
                >
                  <span className="text-[10px] font-mono text-[#9CA3AF]">{m.pct}%</span>
                  <div className="w-full max-w-[32px] h-16 rounded-lg bg-[#12141C] border border-white/10 flex items-end overflow-hidden p-0.5">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${m.pct}%` }}
                      transition={{ duration: 0.45 }}
                      className={`w-full rounded ${
                        hoveredMonthKey === m.monthKey ? 'bg-[#D6FF7D]' : 'bg-[#B4FF39]'
                      }`}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-[#9CA3AF]">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
