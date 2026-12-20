import { Plus } from 'lucide-react'

export const LEARNER_INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#0A0B0F] border border-white/15 rounded-xl text-sm text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all'

export const LEARNER_CARD_CLASS =
  'bg-[#12141C] border border-white/10 rounded-2xl p-5 sm:p-6'

export const LEARNER_BTN_PRIMARY =
  'px-4 py-2.5 bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold rounded-xl transition-colors text-xs sm:text-sm disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-2'

export const LEARNER_BTN_SECONDARY =
  'px-3.5 py-2 bg-[#181B25] hover:border-[#B4FF39]/40 text-white hover:text-[#B4FF39] border border-white/10 font-medium rounded-xl transition-colors text-xs cursor-pointer inline-flex items-center justify-center gap-1.5'

export const LEARNER_BTN_DANGER =
  'text-xs text-red-300 hover:bg-red-500/20 bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5'

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1">
        {eyebrow && (
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#B4FF39]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
        <p className="text-sm text-[#9CA3AF] max-w-2xl">{description}</p>
      </div>
      {action && <div className="min-w-0 max-w-full sm:shrink-0">{action}</div>}
    </div>
  )
}

export function StatCard({
  label,
  value,
  sublabel,
  accent = false,
  progressPct,
}: {
  label: string
  value: string | number
  sublabel?: string
  accent?: boolean
  progressPct?: number
}) {
  return (
    <div className={LEARNER_CARD_CLASS}>
      <p className="text-[11px] font-mono uppercase tracking-wider text-[#9CA3AF]">{label}</p>
      <p className={`text-2xl font-bold mt-1.5 ${accent ? 'text-[#B4FF39]' : 'text-white'}`}>
        {value}
      </p>
      {sublabel && <p className="text-xs text-[#9CA3AF] mt-1">{sublabel}</p>}
      {typeof progressPct === 'number' && (
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-3">
          <div
            className="h-full bg-[#B4FF39] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>
      )}
    </div>
  )
}

export function ProgressBar({
  pct,
  height = 'h-2',
}: {
  pct: number
  height?: 'h-1.5' | 'h-2' | 'h-2.5'
}) {
  const clamped = Math.min(100, Math.max(0, pct))
  return (
    <div className={`w-full ${height} rounded-full bg-white/10 overflow-hidden`}>
      <div
        className="h-full bg-[#B4FF39] transition-all duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

export function EmptyGuide({
  title,
  instruction,
  actionLabel,
  onAction,
}: {
  title: string
  instruction: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-[#0A0B0F]/60 p-8 text-center space-y-3">
      <h4 className="text-base font-bold text-white">{title}</h4>
      <p className="text-sm text-[#9CA3AF] max-w-lg mx-auto">{instruction}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className={LEARNER_BTN_PRIMARY}>
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  )
}
