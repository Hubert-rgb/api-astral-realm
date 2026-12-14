/**
 * Resource / indicator icons from the design document.
 * One main icon per resource; the context is shown by a small variant badge in the bottom-right corner:
 *   produce    – amount produced per cycle
 *   storage    – amount stored / storage capacity
 *   multiplier – production modifier of the planet
 *   capacity   – slots / room (harbour, garrison)
 *   level      – level of a building or ship
 */

const COLORS = {
  industry: 'var(--c-industry)',
  science: 'var(--c-science)',
  defence: 'var(--c-defence)',
  army: 'var(--c-army)',
  harbour: 'var(--c-accent)',
  shipyard: 'var(--c-accent)',
  storage: 'var(--c-industry)',
  time: 'var(--c-accent)',
  planet: 'var(--c-accent)',
};

const GLYPHS = {
  // gear with a lightning bolt — industry points
  industry: (
    <>
      <path
        d="M10.3 2h3.4l.5 2.6a7.6 7.6 0 0 1 2 .9l2.2-1.5 2.4 2.4-1.5 2.2c.4.6.7 1.3.9 2l2.6.5v3.4l-2.6.5a7.6 7.6 0 0 1-.9 2l1.5 2.2-2.4 2.4-2.2-1.5a7.6 7.6 0 0 1-2 .9l-.5 2.6h-3.4l-.5-2.6a7.6 7.6 0 0 1-2-.9l-2.2 1.5-2.4-2.4 1.5-2.2a7.6 7.6 0 0 1-.9-2L2 13.7v-3.4l2.6-.5c.2-.7.5-1.4.9-2L4 5.6 6.4 3.2l2.2 1.5c.6-.4 1.3-.7 2-.9z"
        fill="currentColor"
        opacity="0.9"
      />
      <circle cx="12" cy="12" r="5" fill="#0c0c0c" />
      <path d="M12.8 8.6 10.2 12.6h1.9l-.9 2.8 2.7-4h-1.9z" fill="currentColor" />
    </>
  ),
  // atom — science points
  science: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)" />
      </g>
      <circle cx="12" cy="12" r="2.4" fill="currentColor" />
    </>
  ),
  // shield — planet defence
  defence: (
    <>
      <path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z" fill="currentColor" opacity="0.9" />
      <path d="M12 5.2 7 7.1v3.9c0 3.4 2.1 6.3 5 7.6z" fill="#0c0c0c" opacity="0.35" />
    </>
  ),
  // helmet — army divisions
  army: (
    <>
      <path d="M3 14a9 9 0 0 1 18 0v2h-6l-1 4h-4l-1-4H3z" fill="currentColor" opacity="0.9" />
      <path d="M12 5v9M7 14h10" stroke="#0c0c0c" strokeWidth="1.4" opacity="0.5" />
    </>
  ),
  // anchor — harbour slots
  harbour: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="5" r="2.2" />
      <path d="M12 7.2V21M8 11h8M4.5 14.5c.6 3.6 3.7 6.5 7.5 6.5s6.9-2.9 7.5-6.5" />
    </g>
  ),
  // wrench + hull — shipyard
  shipyard: (
    <>
      <path d="M2 15h20l-3 5H5z" fill="currentColor" opacity="0.9" />
      <path d="M6 15V9l4-2v8M10 11h8l-2 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M14 3v6" stroke="currentColor" strokeWidth="1.6" />
    </>
  ),
  // crate — storage
  storage: (
    <>
      <path d="M12 2 3 6.5v11L12 22l9-4.5v-11z" fill="currentColor" opacity="0.9" />
      <path d="M3 6.5 12 11l9-4.5M12 11v11" fill="none" stroke="#0c0c0c" strokeWidth="1.4" opacity="0.6" />
    </>
  ),
  // hourglass — cycle timer
  time: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M6 2h12M6 22h12M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 6-10 6-10 10s10 4 10 10" />
    </g>
  ),
  // ringed planet
  planet: (
    <>
      <circle cx="12" cy="12" r="6" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="11" ry="3.6" fill="none" stroke="currentColor" strokeWidth="1.4" transform="rotate(-20 12 12)" />
    </>
  ),
};

const BADGES = {
  produce: <path d="M18 15.2v5.6M15.2 18h5.6" stroke="#0c0c0c" strokeWidth="1.8" strokeLinecap="round" />,
  storage: <path d="M15.4 16.2h5.2v4.2h-5.2zM15.4 18.1h5.2" fill="none" stroke="#0c0c0c" strokeWidth="1.3" />,
  multiplier: <path d="m15.9 15.9 4.2 4.2m0-4.2-4.2 4.2" stroke="#0c0c0c" strokeWidth="1.8" strokeLinecap="round" />,
  capacity: <path d="M15.4 20.4v-4.8h5.2v4.8" fill="none" stroke="#0c0c0c" strokeWidth="1.5" />,
  level: <path d="m15.4 19.4 2.6-2.6 2.6 2.6" fill="none" stroke="#0c0c0c" strokeWidth="1.8" strokeLinecap="round" />,
};

export const VARIANT_LABEL = {
  produce: 'produced per cycle',
  storage: 'stored',
  multiplier: 'production multiplier',
  capacity: 'capacity',
  level: 'level',
};

export default function ResourceIcon({ type, variant, size = 22, title, className = '' }) {
  const label = title ?? [type, variant && VARIANT_LABEL[variant]].filter(Boolean).join(' – ');
  return (
    <svg
      className={`resource-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ color: COLORS[type] || 'currentColor', flex: 'none' }}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {variant ? (
        <>
          <mask id={`cut-${type}-${variant}`}>
            <rect width="24" height="24" fill="#fff" />
            <circle cx="18" cy="18" r="7.4" fill="#000" />
          </mask>
          <g mask={`url(#cut-${type}-${variant})`}>{GLYPHS[type]}</g>
          <circle cx="18" cy="18" r="5.6" fill="currentColor" />
          {BADGES[variant]}
        </>
      ) : (
        GLYPHS[type]
      )}
    </svg>
  );
}
