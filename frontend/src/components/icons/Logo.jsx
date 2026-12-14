/** "Astral Realms" logo: ringed planet emblem + wordmark. */
export default function Logo({ size = 40, showText = true, className = '' }) {
  return (
    <span className={`logo ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id="logo-core" cx="0.35" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#5af5ff" />
            <stop offset="1" stopColor="#0b4a55" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="14" fill="url(#logo-core)" />
        <ellipse cx="32" cy="32" rx="29" ry="9" fill="none" stroke="#5af5ff" strokeWidth="2.5" transform="rotate(-24 32 32)" />
        <path d="M46 18a14 14 0 0 1 0 0" />
        <path d="M32 2l2.4 6.6L32 7l-2.4 1.6z M60 30l-6 2 6 2-1.4-2z" fill="#fff" />
      </svg>
      {showText && (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: size * 0.5,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--c-accent)',
            textShadow: '0 0 12px rgba(90,245,255,0.55)',
            whiteSpace: 'nowrap',
          }}
        >
          Astral <span style={{ color: '#fff' }}>Realms</span>
        </span>
      )}
    </span>
  );
}
