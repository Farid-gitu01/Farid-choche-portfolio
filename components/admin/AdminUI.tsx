export const ADMIN_INPUT_CLASS =
  'w-full px-3 py-2.5 bg-white border border-[#EAEAEA] rounded-xl text-sm text-[#111111] placeholder-[#999999] focus:outline-none focus:ring-2 focus:ring-[#6C3BFF] transition-all'

export const ADMIN_CARD_CLASS =
  'bg-white border border-[#EAEAEA] rounded-2xl p-6'

export const ADMIN_BTN_PRIMARY =
  'px-5 py-2.5 bg-[#6C3BFF] hover:bg-[#592EE0] text-white font-semibold rounded-xl transition-colors text-sm disabled:opacity-40 cursor-pointer'

export const ADMIN_BTN_SECONDARY =
  'px-4 py-2 bg-white hover:bg-[#F1EDFF] text-[#111111] hover:text-[#6C3BFF] border border-[#EAEAEA] font-medium rounded-xl transition-colors text-xs cursor-pointer'

export const ADMIN_BTN_DANGER =
  'text-xs text-red-700 hover:bg-red-100 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer'

export function VisibilityBadge({ isPublic }: { isPublic: boolean }) {
  return (
    <span
      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
        isPublic
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          : 'bg-[#F7F7F9] text-[#666666] border border-[#EAEAEA]'
      }`}
    >
      {isPublic ? 'Public' : 'Private'}
    </span>
  )
}
