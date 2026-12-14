/**
 * Building illustrations ("like in Heroes" — design document). Vector scenes, so they stay sharp at
 * any size: a strip of sky, the horizon of the planet and a silhouette that tells what the building does.
 */
const ACCENT = {
  INDUSTRY: '#ffb547',
  SCIENCE: '#b98cff',
  STORAGE: '#f2c879',
  SHIP_YARD: '#5af5ff',
  HARBOUR: '#7fd8ff',
  ATTACK: '#ff6b6b',
  DEFENSE: '#6dffa8',
  EMPTY: '#5af5ff',
};

const STARS = [
  [12, 8], [30, 18], [48, 6], [70, 14], [92, 5], [110, 20], [128, 9], [148, 16], [20, 30], [138, 30], [84, 26],
];

const SCENES = {
  INDUSTRY: (a) => (
    <>
      <path d="M34 66V44l14 8v-8l14 8v-8l14 8V30h8v36z" fill="#1d2a30" stroke={a} strokeWidth="1.2" />
      <rect x="92" y="26" width="7" height="40" fill="#1d2a30" stroke={a} strokeWidth="1.2" />
      <rect x="104" y="36" width="6" height="30" fill="#1d2a30" stroke={a} strokeWidth="1.2" />
      <g fill={a} opacity="0.85">
        <rect x="40" y="56" width="5" height="4" />
        <rect x="54" y="56" width="5" height="4" />
        <rect x="68" y="56" width="5" height="4" />
      </g>
      <g fill="#c9d6db" opacity="0.45">
        <circle cx="95" cy="20" r="4" />
        <circle cx="99" cy="13" r="5.5" />
        <circle cx="106" cy="31" r="3.5" />
        <circle cx="110" cy="24" r="4.5" />
      </g>
      <circle cx="78" cy="58" r="3" fill={a}>
        <animate attributeName="opacity" values="1;0.4;1" dur="2.4s" repeatCount="indefinite" />
      </circle>
    </>
  ),
  SCIENCE: (a) => (
    <>
      <path d="M46 66a34 30 0 0 1 68 0z" fill="#1d2430" stroke={a} strokeWidth="1.2" />
      <path d="M58 66a22 20 0 0 1 44 0" fill="none" stroke={a} strokeWidth="0.8" opacity="0.6" />
      <path d="M80 36V18" stroke={a} strokeWidth="1.6" />
      <path d="M68 22a14 6 0 0 0 24 0z" fill="#1d2430" stroke={a} strokeWidth="1.2" transform="rotate(-18 80 22)" />
      <circle cx="80" cy="16" r="2.4" fill={a}>
        <animate attributeName="r" values="2.4;4;2.4" dur="2s" repeatCount="indefinite" />
      </circle>
      <g fill={a} opacity="0.9">
        <rect x="66" y="55" width="4" height="6" />
        <rect x="78" y="52" width="4" height="9" />
        <rect x="90" y="55" width="4" height="6" />
      </g>
    </>
  ),
  STORAGE: (a) => (
    <>
      {[40, 64, 88].map((x) => (
        <g key={x}>
          <rect x={x} y="36" width="18" height="30" rx="2" fill="#262a26" stroke={a} strokeWidth="1.2" />
          <ellipse cx={x + 9} cy="36" rx="9" ry="3" fill="#2f342e" stroke={a} strokeWidth="1.2" />
          <path d={`M${x} 46h18M${x} 56h18`} stroke={a} strokeWidth="0.7" opacity="0.6" />
        </g>
      ))}
      <rect x="110" y="52" width="14" height="14" fill="#2f342e" stroke={a} strokeWidth="1.2" />
      <path d="m110 52 14 14m0-14-14 14" stroke={a} strokeWidth="0.7" opacity="0.6" />
    </>
  ),
  SHIP_YARD: (a) => (
    <>
      <path d="M30 66V22h4v44M30 24h70v3H34" fill="#1a2a30" stroke={a} strokeWidth="1.2" />
      <path d="M84 27v12" stroke={a} strokeWidth="1" />
      <path d="M80 39h8l-2 4h-4z" fill={a} />
      <path d="M48 54h66l10 5-10 5H52l-6-5z" fill="#1a2a30" stroke={a} strokeWidth="1.2" />
      <path d="M60 54v10M74 54v10M88 54v10" stroke={a} strokeWidth="0.7" opacity="0.6" />
      <circle cx="84" cy="44" r="1.5" fill="#fff">
        <animate attributeName="opacity" values="1;0;1" dur="0.9s" repeatCount="indefinite" />
      </circle>
    </>
  ),
  HARBOUR: (a) => (
    <>
      <path d="M26 66h108v-6H26z" fill="#1a2a30" stroke={a} strokeWidth="1.2" />
      <ellipse cx="56" cy="58" rx="20" ry="4" fill="none" stroke={a} strokeWidth="1" opacity="0.8" />
      <ellipse cx="104" cy="58" rx="20" ry="4" fill="none" stroke={a} strokeWidth="1" opacity="0.8" />
      <path d="M40 50h30l8 3-8 3H44l-4-3z" fill="#1a2a30" stroke={a} strokeWidth="1.2" />
      <path d="M78 22v38" stroke={a} strokeWidth="1.4" />
      <circle cx="78" cy="22" r="2.6" fill={a}>
        <animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite" />
      </circle>
      <path d="M96 34h18l6 2-6 2H96" fill="none" stroke={a} strokeWidth="1" strokeDasharray="2 2" />
    </>
  ),
  ATTACK: (a) => (
    <>
      <path d="M36 66V40h6v-4h6v4h6v-4h6v4h6v26z" fill="#2a1c1f" stroke={a} strokeWidth="1.2" />
      <path d="M96 66V40h6v-4h6v4h6v-4h6v4h6v26z" fill="#2a1c1f" stroke={a} strokeWidth="1.2" />
      <path d="M66 66V30h28v36z" fill="#2a1c1f" stroke={a} strokeWidth="1.2" />
      <path d="M80 30V12" stroke={a} strokeWidth="1.2" />
      <path d="M80 12h14l-4 4 4 4H80z" fill={a} />
      <path d="M74 66v-12a6 6 0 0 1 12 0v12" fill="#0c0c0c" stroke={a} strokeWidth="1" />
    </>
  ),
  DEFENSE: (a) => (
    <>
      <path d="M30 66a50 44 0 0 1 100 0" fill={a} opacity="0.1" stroke={a} strokeWidth="1.2" />
      <path d="M44 66a36 30 0 0 1 72 0" fill="none" stroke={a} strokeWidth="0.7" opacity="0.5" strokeDasharray="3 3" />
      {[52, 80, 108].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="56" width="12" height="10" fill="#1b2a22" stroke={a} strokeWidth="1.2" />
          <path d={`M${x} 56l7-8`} stroke={a} strokeWidth="2" />
        </g>
      ))}
      <circle cx="80" cy="30" r="1.8" fill="#fff">
        <animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" />
      </circle>
    </>
  ),
  EMPTY: (a) => (
    <>
      <path d="M56 66l8-10h32l8 10z" fill="none" stroke={a} strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
      <path d="M80 44v12M74 50h12" stroke={a} strokeWidth="1.6" opacity="0.8" />
    </>
  ),
};

export default function BuildingArt({ type, className = '' }) {
  const key = SCENES[type] ? type : 'EMPTY';
  const accent = ACCENT[key];
  const gradientId = `sky-${key}`;
  return (
    <svg className={className} viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050b14" />
          <stop offset="0.7" stopColor="#0d2433" />
          <stop offset="1" stopColor={accent} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={`url(#${gradientId})`} />
      {STARS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.7" fill="#fff" opacity="0.7" />
      ))}
      <path d="M-10 90V70q90-14 180 0v20z" fill="#0b1418" />
      <path d="M-10 70q90-14 180 0" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="1" />
      {SCENES[key](accent)}
    </svg>
  );
}
