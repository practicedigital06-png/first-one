export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <circle cx="16" cy="16" r="14.5" fill="none" stroke="var(--accent)" strokeWidth="1.4" />
        <path d="M9.5 22 16 8.5 22.5 22" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="16" cy="19.2" r="2" fill="var(--accent)" />
      </svg>
      <span className="font-serif text-[1.35rem] font-semibold tracking-[0.2em] [font-variation-settings:'opsz'_6]">AIVORA</span>
    </span>
  )
}
