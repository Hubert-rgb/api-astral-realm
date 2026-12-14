/**
 * Ship icons from the design document: trade transport, military transport and small military ship.
 * INDUSTRY_CARGO and ATTACK_CARGO exist on the backend (ShipType.java); FIGHTER is reserved for the
 * planned small military subtypes.
 */
const SHIPS = {
  INDUSTRY_CARGO: {
    color: 'var(--c-industry)',
    label: 'Trade freighter',
    body: (
      <>
        <path d="M6 20h44l8-4-8-4H10l-4 4z" fill="currentColor" opacity="0.25" />
        <path d="M4 22h46l10-6-10-6H12L4 14z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <rect x="16" y="12.5" width="8" height="7" fill="currentColor" />
        <rect x="26" y="12.5" width="8" height="7" fill="currentColor" opacity="0.75" />
        <rect x="36" y="12.5" width="8" height="7" fill="currentColor" />
        <path d="M4 14 0 12v12l4-2" fill="currentColor" opacity="0.8" />
        <circle cx="53" cy="16" r="1.6" fill="#fff" />
      </>
    ),
  },
  ATTACK_CARGO: {
    color: 'var(--c-army)',
    label: 'Troop carrier',
    body: (
      <>
        <path d="M2 16 12 8h30l20 8-20 8H12z" fill="currentColor" opacity="0.22" />
        <path d="M2 16 12 8h30l20 8-20 8H12z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 12h22l6 4-6 4H14z" fill="currentColor" />
        <path d="M20 8 26 2h8l-2 6M20 24l6 6h8l-2-6" fill="currentColor" opacity="0.85" />
        <path d="M44 16h12" stroke="#fff" strokeWidth="1.4" />
      </>
    ),
  },
  FIGHTER: {
    color: 'var(--c-accent)',
    label: 'Fighter',
    body: (
      <>
        <path d="M8 16 30 10l26 6-26 6z" fill="currentColor" opacity="0.3" />
        <path d="M8 16 30 10l26 6-26 6z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M24 11 18 2h8l10 9M24 21l-6 9h8l10-9" fill="currentColor" />
        <circle cx="40" cy="16" r="2" fill="#fff" />
      </>
    ),
  },
};

export default function ShipIcon({ type, size = 44, className = '' }) {
  const ship = SHIPS[type] || SHIPS.FIGHTER;
  return (
    <svg
      className={className}
      width={size}
      height={size / 2}
      viewBox="0 0 64 32"
      style={{ color: ship.color, flex: 'none' }}
      role="img"
      aria-label={ship.label}
    >
      <title>{ship.label}</title>
      {ship.body}
    </svg>
  );
}
