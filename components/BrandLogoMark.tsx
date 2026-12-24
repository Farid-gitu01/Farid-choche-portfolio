export function BrandLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 7H29L24.5 14H15.5V17.5H24L20.5 23.5H15.5V30H8V7Z"
        fill="url(#fc-gold-gradient)"
      />
      <defs>
        <linearGradient id="fc-gold-gradient" x1="8" y1="7" x2="29" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE548" />
          <stop offset="1" stopColor="#F5B800" />
        </linearGradient>
      </defs>
    </svg>
  )
}
