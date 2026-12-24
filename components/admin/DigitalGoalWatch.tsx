'use client'

import { useEffect, useMemo, useState } from 'react'
import { computeGoalCountdown, selectWatchPrimaryGoal } from '@/lib/admin-analytics'
import type { LearnerReadStatus } from '@/lib/admin-demo-data'
import type { LearnerMilestone } from '@/lib/learner-data'
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, Lock, Target } from 'lucide-react'

interface DigitalGoalWatchProps {
  learnerGoals: LearnerMilestone[]
  learnerReadStatus: LearnerReadStatus
  demoMode: boolean
}

export default function DigitalGoalWatch({
  learnerGoals,
  learnerReadStatus,
  demoMode,
}: DigitalGoalWatchProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const summary = useMemo(
    () => selectWatchPrimaryGoal(learnerGoals, nowMs),
    [learnerGoals, nowMs]
  )

  const goalsList = summary.orderedGoals
  const clampedIdx =
    goalsList.length > 0 ? Math.min(selectedIndex, goalsList.length - 1) : 0
  const displayedGoal = goalsList[clampedIdx] ?? summary.activeGoal

  const countdown = useMemo(
    () =>
      displayedGoal
        ? computeGoalCountdown(displayedGoal.targetDate, displayedGoal.completed, nowMs)
        : null,
    [displayedGoal, nowMs]
  )

  const localTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'
    } catch {
      return 'Local'
    }
  }, [])

  const localClockStr = useMemo(() => {
    return new Date(nowMs).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }, [nowMs])

  const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, '0')

  return (
    <div
      className="bg-[#1B1B1B] border border-[#303030] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
      data-testid="digital-goal-watch"
    >
      {/* Watch Top Bezel */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#FFD600] shrink-0" />
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#A3A3A3] truncate">
            Digital Goal Watch
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#242424] border border-[#303030] text-[#A3A3A3] shrink-0">
          <Lock className="w-2.5 h-2.5 text-[#FFD600]" aria-hidden="true" />
          {demoMode ? 'Demo' : 'Read-Only'}
        </span>
      </div>

      {/* Watch Face Screen */}
      <div className="bg-[#090909] border border-[#303030] rounded-xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#A3A3A3] border-b border-[#303030]/80 pb-2.5">
          <span className="inline-flex items-center gap-1.5 text-[#FFFFFF] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
            {localClockStr}
          </span>
          <span className="truncate">{localTimezone}</span>
        </div>

        {!displayedGoal ? (
          <div className="py-5 text-center space-y-2">
            <Target className="w-6 h-6 text-[#A3A3A3] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#FFFFFF]">
              {learnerReadStatus === 'rules_pending'
                ? 'Learner Sync Awaiting Rules Deploy'
                : 'No Learner Goals Recorded'}
            </p>
            <p className="text-xs text-[#A3A3A3] leading-relaxed">
              {learnerReadStatus === 'rules_pending'
                ? 'Deploy updated database.rules.json or click Load Demo Data to preview countdowns.'
                : 'Goals and milestones saved in Learner Studio appear here automatically.'}
            </p>
          </div>
        ) : (
          <>
            {/* Active Goal Header + Carousel Switcher */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD600]">
                  {displayedGoal.category || 'Milestone'}
                </span>
                <h4 className="text-sm font-bold text-[#FFFFFF] mt-0.5 line-clamp-2 leading-snug">
                  {displayedGoal.title}
                </h4>
              </div>
              {goalsList.length > 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous goal in watch"
                    onClick={() =>
                      setSelectedIndex((prev) => (prev - 1 + goalsList.length) % goalsList.length)
                    }
                    className="p-1 rounded-lg bg-[#1B1B1B] border border-[#303030] text-[#A3A3A3] hover:text-[#FFD600] hover:border-[#FFD600]/50 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono text-[#A3A3A3] px-1 tabular-nums">
                    {clampedIdx + 1}/{goalsList.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next goal in watch"
                    onClick={() => setSelectedIndex((prev) => (prev + 1) % goalsList.length)}
                    className="p-1 rounded-lg bg-[#1B1B1B] border border-[#303030] text-[#A3A3A3] hover:text-[#FFD600] hover:border-[#FFD600]/50 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Digital Timer Display */}
            {countdown?.state === 'completed' ? (
              <div className="rounded-lg bg-[#242424] border border-[#FFD600]/40 px-3 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#FFD600]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-mono font-bold uppercase">Goal Completed</span>
                </div>
                {countdown.targetDate && (
                  <span className="text-[11px] font-mono text-[#A3A3A3]">
                    {countdown.targetDate}
                  </span>
                )}
              </div>
            ) : countdown?.state === 'no_deadline' ? (
              <div className="rounded-lg bg-[#1B1B1B] border border-[#303030] px-3 py-3 text-center">
                <p className="text-xs font-mono font-semibold text-[#A3A3A3]">
                  NO DEADLINE SET
                </p>
                <p className="text-[11px] text-[#737373] mt-0.5">
                  Add a target date in Learner Studio to activate countdown
                </p>
              </div>
            ) : countdown?.state === 'expired' ? (
              <div className="rounded-lg bg-[#FF3333]/10 border border-[#FF3333]/50 px-3 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase text-[#FF3333] font-bold">
                  <span className="inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                    Deadline Expired
                  </span>
                  <span>{countdown.targetDate}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center font-mono tabular-nums">
                  {[
                    { v: pad2(countdown.days), u: 'DAYS' },
                    { v: pad2(countdown.hours), u: 'HRS' },
                    { v: pad2(countdown.minutes), u: 'MIN' },
                    { v: pad2(countdown.seconds), u: 'SEC' },
                  ].map((seg) => (
                    <div
                      key={seg.u}
                      className="rounded bg-[#090909] border border-[#FF3333]/40 py-1.5"
                    >
                      <p className="text-base font-bold text-[#FF3333] leading-none">{seg.v}</p>
                      <p className="text-[9px] text-[#A3A3A3] mt-1">{seg.u}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : countdown ? (
              <div className="rounded-lg bg-[#1B1B1B] border border-[#303030] px-3 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase text-[#A3A3A3]">
                  <span>Countdown to Deadline</span>
                  <span className="text-[#FFD600]">{countdown.targetDate}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center font-mono tabular-nums">
                  {[
                    { v: pad2(countdown.days), u: 'DAYS' },
                    { v: pad2(countdown.hours), u: 'HRS' },
                    { v: pad2(countdown.minutes), u: 'MIN' },
                    { v: pad2(countdown.seconds), u: 'SEC' },
                  ].map((seg) => (
                    <div
                      key={seg.u}
                      className="rounded bg-[#090909] border border-[#303030] py-1.5"
                    >
                      <p className="text-base font-bold text-[#FFD600] leading-none">{seg.v}</p>
                      <p className="text-[9px] text-[#A3A3A3] mt-1">{seg.u}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Next Milestone & Completion Strip */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#A3A3A3]">Milestone Completion</span>
                <span className="font-mono font-bold text-[#FFD600]">
                  {summary.completionPct}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#242424] overflow-hidden">
                <div
                  className="h-full bg-[#FFD600] transition-all duration-300"
                  style={{ width: `${summary.completionPct}%` }}
                />
              </div>

              {summary.nextUpcoming && summary.nextUpcoming.id !== displayedGoal.id && (
                <p className="text-[11px] text-[#A3A3A3] truncate">
                  Next: <span className="text-[#FFFFFF]">{summary.nextUpcoming.title}</span>
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Bottom Stats Strip */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-[#242424] border border-[#303030] px-2 py-2">
          <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">Done</p>
          <p className="text-sm font-bold text-[#FFD600] tabular-nums">{summary.completedCount}</p>
        </div>
        <div className="rounded-xl bg-[#242424] border border-[#303030] px-2 py-2">
          <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">Pending</p>
          <p className="text-sm font-bold text-[#FFFFFF] tabular-nums">{summary.pendingCount}</p>
        </div>
        <div className="rounded-xl bg-[#242424] border border-[#303030] px-2 py-2">
          <p className="text-[10px] font-mono uppercase text-[#A3A3A3]">Overdue</p>
          <p
            className={`text-sm font-bold tabular-nums ${
              summary.overdueCount > 0 ? 'text-[#FF3333]' : 'text-[#A3A3A3]'
            }`}
          >
            {summary.overdueCount}
          </p>
        </div>
      </div>
    </div>
  )
}
