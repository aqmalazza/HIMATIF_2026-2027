/** Tiga lapisan dari inti logo kabinet: rancang, uji, dan rilis. Hanya hiasan. */
export function Layers({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 124" fill="none" aria-hidden="true" className={className}>
      <path d="M60 4 116 32 60 60 4 32Z" className="fill-cyan" data-lapis />
      <path
        d="M6 60 60 87 114 60"
        className="stroke-langit"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-lapis
      />
      <path
        d="M6 90 60 117 114 90"
        className="stroke-royal"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-lapis
      />
    </svg>
  )
}
