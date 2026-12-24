export const OBSIDIAN_TOKENS = {
  bgMain: '#090909',
  bgSidebar: '#111111',
  bgCard: '#1B1B1B',
  bgElevated: '#242424',
  accentPrimary: '#FFD600',
  accentDanger: '#FF3333',
  textMain: '#FFFFFF',
  textSecondary: '#A3A3A3',
  border: '#303030',
} as const

export const ADMIN_INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#090909] border border-[#303030] rounded-xl text-sm text-[#FFFFFF] placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:border-[#FFD600] transition-colors'

export const ADMIN_CARD_CLASS =
  'bg-[#1B1B1B] border border-[#303030] rounded-2xl p-5 sm:p-6 shadow-[0_8px_28px_rgba(0,0,0,0.35)]'

export const ADMIN_ELEVATED_CLASS =
  'bg-[#242424] border border-[#303030] rounded-xl p-4'

export const ADMIN_BTN_PRIMARY =
  'px-5 py-2.5 bg-[#FFD600] hover:bg-[#FFE033] text-[#090909] font-semibold rounded-xl transition-colors text-sm disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090909]'

export const ADMIN_BTN_SECONDARY =
  'px-4 py-2 bg-[#242424] hover:border-[#FFD600]/60 text-[#FFFFFF] hover:text-[#FFD600] border border-[#303030] font-medium rounded-xl transition-colors text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]'

export const ADMIN_BTN_DANGER =
  'text-xs text-[#FF3333] hover:bg-[#FF3333]/20 bg-[#FF3333]/10 border border-[#FF3333]/35 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3333]'

export function VisibilityBadge({ isPublic }: { isPublic: boolean }) {
  return (
    <span
      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
        isPublic
          ? 'bg-[#FFD600]/15 text-[#FFD600] border-[#FFD600]/35'
          : 'bg-[#242424] text-[#A3A3A3] border-[#303030]'
      }`}
    >
      {isPublic ? 'Public' : 'Private'}
    </span>
  )
}

export function AdminSkeletonGrid() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading admin workspace">
      <div className="h-24 rounded-2xl bg-[#1B1B1B] border border-[#303030]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-[#1B1B1B] border border-[#303030]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 rounded-2xl bg-[#1B1B1B] border border-[#303030]" />
        <div className="h-64 rounded-2xl bg-[#1B1B1B] border border-[#303030]" />
      </div>
    </div>
  )
}
