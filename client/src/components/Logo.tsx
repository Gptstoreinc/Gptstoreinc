// Flash Cash brand mark, v2: lightning bolt striking through an engraved
// gold coin on a gilded navy plate. Hand-tuned SVG (multi-stop bevel golds,
// radial plate sheen, coin-edge ticks, drop-shadowed bolt) so it stays crisp
// at any size and matches /public/flash-cash-logo.svg (the favicon) exactly.
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden focusable="false">
      <defs>
        <linearGradient id="fcGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F8E3A3" />
          <stop offset="0.22" stopColor="#F3D27A" />
          <stop offset="0.52" stopColor="#D4A537" />
          <stop offset="0.82" stopColor="#A87A24" />
          <stop offset="1" stopColor="#9C6B1F" />
        </linearGradient>
        <linearGradient id="fcGoldEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF3CF" />
          <stop offset="0.5" stopColor="#F3D27A" />
          <stop offset="1" stopColor="#B98A2A" />
        </linearGradient>
        <radialGradient id="fcPlate" cx="0.3" cy="0.22" r="1.05">
          <stop offset="0" stopColor="#1E2C4C" />
          <stop offset="0.45" stopColor="#111B31" />
          <stop offset="1" stopColor="#0B1220" />
        </radialGradient>
        <radialGradient id="fcGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#D4A537" stopOpacity="0.4" />
          <stop offset="0.65" stopColor="#D4A537" stopOpacity="0.12" />
          <stop offset="1" stopColor="#D4A537" stopOpacity="0" />
        </radialGradient>
        <filter id="fcBoltShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.6" floodColor="#000000" floodOpacity="0.55" />
        </filter>
        <mask id="fcRingCut">
          <rect width="96" height="96" fill="#fff" />
          <path
            d="M 55 10 L 30 52 L 44 54 L 38 86 L 66 42 L 51 40 Z"
            fill="#000"
            stroke="#000"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </mask>
      </defs>

      <rect x="3" y="3" width="90" height="90" rx="22" fill="url(#fcPlate)" />
      <rect x="4.2" y="4.2" width="87.6" height="87.6" rx="21" fill="none" stroke="url(#fcGoldEdge)" strokeWidth="1.5" opacity="0.85" />
      <rect x="7" y="7" width="82" height="82" rx="18.5" fill="none" stroke="#F3D27A" strokeWidth="0.6" opacity="0.18" />

      <circle cx="48" cy="50" r="38" fill="url(#fcGlow)" />

      <g mask="url(#fcRingCut)">
        <circle cx="48" cy="50" r="27.5" fill="none" stroke="url(#fcGold)" strokeWidth="5.5" />
        <circle cx="48" cy="50" r="21.5" fill="none" stroke="#F3D27A" strokeWidth="1.4" opacity="0.5" strokeDasharray="1 4.2" />
        <circle cx="48" cy="50" r="27.5" fill="none" stroke="#FFF3CF" strokeWidth="0.7" opacity="0.35" />
      </g>

      <path
        d="M 55 10 L 30 52 L 44 54 L 38 86 L 66 42 L 51 40 Z"
        fill="url(#fcGold)"
        stroke="url(#fcGoldEdge)"
        strokeWidth="1"
        strokeLinejoin="round"
        filter="url(#fcBoltShadow)"
      />

      <circle cx="48" cy="50" r="2.6" fill="url(#fcGoldEdge)" />
    </svg>
  );
}

export function LogoLockup({ size = 42 }: { size?: number }) {
  return (
    <span className="group inline-flex items-center gap-3">
      <span className="transition-transform duration-300 [filter:drop-shadow(0_2px_8px_rgb(212_165_55/0.3))] group-hover:scale-105 group-hover:[filter:drop-shadow(0_3px_12px_rgb(212_165_55/0.5))]">
        <LogoMark size={size} />
      </span>
      <span className="leading-none">
        <span className="font-display text-[23px] font-bold leading-none tracking-tight">
          <span className="text-ink">Flash</span>
          <span className="fc-foil">Cash</span>
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[8.5px] font-semibold uppercase tracking-[0.24em] text-muted">
          Cash advances
          <svg width="7" height="9" viewBox="0 0 96 96" aria-hidden className="shrink-0">
            <path d="M 55 10 L 30 52 L 44 54 L 38 86 L 66 42 L 51 40 Z" fill="#D4A537" />
          </svg>
          Instantly
        </span>
      </span>
    </span>
  );
}
