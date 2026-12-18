export const ADMIN_INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#0A0B0F] border border-white/15 rounded-xl text-sm text-white placeholder-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#B4FF39] transition-all'

export const ADMIN_CARD_CLASS =
  'bg-[#12141C] border border-white/10 rounded-2xl p-6'

export const ADMIN_BTN_PRIMARY =
  'px-5 py-2.5 bg-[#B4FF39] hover:bg-[#C7FF66] text-[#0A0B0F] font-semibold rounded-xl transition-colors text-sm disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-2'

export const ADMIN_BTN_SECONDARY =
  'px-4 py-2 bg-[#181B25] hover:border-[#B4FF39]/40 text-white hover:text-[#B4FF39] border border-white/10 font-medium rounded-xl transition-colors text-xs cursor-pointer inline-flex items-center justify-center gap-1.5'

export const ADMIN_BTN_DANGER =
  'text-xs text-red-300 hover:bg-red-500/20 bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5'

export function VisibilityBadge({ isPublic }: { isPublic: boolean }) {
  return (
    <span
      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
        isPublic
          ? 'bg-[#B4FF39]/15 text-[#B4FF39] border border-[#B4FF39]/30'
          : 'bg-[#181B25] text-[#9CA3AF] border border-white/10'
      }`}
    >
      {isPublic ? 'Public' : 'Private'}
    </span>
  )
}
