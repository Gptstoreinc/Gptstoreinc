import { useRef, useState } from 'react';

// Holographic "advance card" hero prop, styled as a realistic premium debit
// card: EMV chip, contactless mark, embossed PAN and valid-thru, dual-ring
// network-style emblem. 3D tilt + a glare highlight that follows the cursor.
// Pure presentation — the card, like everything else here, is a demo prop.

function Chip() {
  return (
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden>
      <defs>
        <linearGradient id="fcChip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3D27A" />
          <stop offset="0.5" stopColor="#D4A537" />
          <stop offset="1" stopColor="#A87A24" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="44" height="32" rx="6" fill="url(#fcChip)" stroke="#8a5f1b" strokeWidth="0.8" />
      <g stroke="#7a5518" strokeWidth="1.1" fill="none">
        <path d="M1 12 h13 a4 4 0 0 1 4 4 v0 a4 4 0 0 1 -4 4 H1" />
        <path d="M45 12 h-13 a4 4 0 0 0 -4 4 v0 a4 4 0 0 0 4 4 h13" />
        <path d="M23 1 v8 M23 25 v8 M18 9 h10 M18 25 h10" />
        <path d="M18 9 v16 M28 9 v16" />
      </g>
      <rect x="1.8" y="1.8" width="42.4" height="6" rx="4" fill="#FFF3CF" opacity="0.28" />
    </svg>
  );
}

function Contactless() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C9D2E3" strokeWidth="1.7" strokeLinecap="round" aria-hidden opacity="0.85">
      <path d="M6 8.5a9.5 9.5 0 0 1 0 7" />
      <path d="M9.5 6.5a13 13 0 0 1 0 11" />
      <path d="M13 4.5a16.5 16.5 0 0 1 0 15" />
      <path d="M16.5 2.5a20 20 0 0 1 0 19" />
    </svg>
  );
}

function NetworkEmblem() {
  return (
    <span className="inline-flex items-center" aria-hidden>
      <span className="relative flex h-7 w-11">
        <span className="absolute left-0 top-0 h-7 w-7 rounded-full bg-gradient-to-br from-[#F3D27A] to-[#9C6B1F] opacity-90" />
        <span className="absolute right-0 top-0 h-7 w-7 rounded-full bg-gradient-to-br from-[#2A3B60] to-[#141F38] opacity-95 ring-1 ring-[#F3D27A]/30" />
        <svg className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2" viewBox="0 0 96 96" aria-hidden>
          <path d="M 55 10 L 30 52 L 44 54 L 38 86 L 66 42 L 51 40 Z" fill="#FFF3CF" />
        </svg>
      </span>
    </span>
  );
}

const embossDigits = {
  color: '#D7DCE8',
  textShadow: '0 -1px 0 rgba(0,0,0,0.7), 0 1px 1px rgba(255,255,255,0.22)',
} as const;

const embossSmall = {
  color: '#B9C2D4',
  textShadow: '0 -0.5px 0 rgba(0,0,0,0.65), 0 1px 0.5px rgba(255,255,255,0.16)',
} as const;

export default function AdvanceCard({ amount = 500 }: { amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ x: 70, y: 20, o: 0 });

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTransform(`perspective(900px) rotateY(${(px - 0.5) * 12}deg) rotateX(${(py - 0.5) * -12}deg)`);
    setGlare({ x: px * 100, y: py * 100, o: 1 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => { setTransform(''); setGlare((g) => ({ ...g, o: 0 })); }}
      className="relative mx-auto aspect-[1.586] w-full max-w-sm select-none overflow-hidden rounded-2xl p-5 text-left sm:p-6"
      style={{
        transform,
        transition: 'transform 0.15s ease-out',
        background:
          'radial-gradient(130% 100% at 15% 0%, #223252 0%, #141F38 42%, #0B1220 78%, #182339 100%)',
        border: '1px solid rgb(212 165 55 / 0.4)',
        boxShadow:
          '0 32px 64px -24px rgb(0 0 0 / 0.65), inset 0 1px 0 rgb(243 210 122 / 0.35), inset 0 -1px 0 rgb(0 0 0 / 0.55)',
      }}
      aria-hidden
    >
      {/* Brushed diagonal sheen + fine guilloche engraving */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'repeating-linear-gradient(115deg, rgb(255 255 255 / 0.022) 0px, rgb(255 255 255 / 0.022) 1px, transparent 1px, transparent 5px)',
        }}
      />
      <svg className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 text-[#F3D27A]/[0.09]" viewBox="0 0 100 100" fill="none" aria-hidden>
        <g stroke="currentColor" strokeWidth="0.45">
          {[0, 22, 45, 67, 90, 112, 135, 157].map((d) => (
            <ellipse key={d} cx="50" cy="50" rx="47" ry="14" transform={`rotate(${d} 50 50)`} />
          ))}
        </g>
      </svg>

      {/* Cursor-tracking glare */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: glare.o * 0.5 + 0.18,
          background: `radial-gradient(38% 55% at ${glare.x}% ${glare.y}%, rgb(255 245 210 / 0.16), transparent 70%)`,
        }}
      />

      <div className="relative flex h-full flex-col justify-between">
        {/* Top row: brand + contactless */}
        <div className="flex items-start justify-between">
          <span className="flex items-center gap-1.5">
            <svg width="15" height="19" viewBox="0 0 96 96" aria-hidden>
              <defs>
                <linearGradient id="fcCardBolt" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#F3D27A" />
                  <stop offset="1" stopColor="#B98A2A" />
                </linearGradient>
              </defs>
              <path d="M 55 10 L 30 52 L 44 54 L 38 86 L 66 42 L 51 40 Z" fill="url(#fcCardBolt)" />
            </svg>
            <span className="font-display text-[15px] font-bold tracking-tight">
              <span className="text-[#EBE7DB]">Flash</span>
              <span className="bg-gold-gradient bg-clip-text text-transparent">Cash</span>
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#8B93A3]">Debit</span>
            <Contactless />
          </span>
        </div>

        {/* Chip + available advance */}
        <div className="flex items-center gap-4">
          <Chip />
          <div>
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#8B93A3]">Available advance</p>
            <p className="fc-foil font-display text-[26px] font-bold leading-none">${amount}.00</p>
          </div>
        </div>

        {/* Embossed PAN */}
        <p className="font-mono text-[17px] font-semibold tracking-[0.14em] sm:text-lg" style={embossDigits}>
          5312&nbsp;&nbsp;20&#8226;&#8226;&nbsp;&nbsp;&#8226;&#8226;&#8226;&#8226;&nbsp;&nbsp;4242
        </p>

        {/* Bottom row: member, valid thru, emblem */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[8px] uppercase tracking-[0.2em] text-[#8B93A3]">Card member</p>
            <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em]" style={embossSmall}>
              J. A. Rivera
            </p>
          </div>
          <div className="text-center">
            <p className="text-[7px] uppercase tracking-[0.14em] text-[#8B93A3]">Valid thru</p>
            <p className="font-mono text-[11.5px] font-semibold tracking-[0.1em]" style={embossSmall}>12/29</p>
          </div>
          <div className="text-right">
            <NetworkEmblem />
            <p className="mt-0.5 text-right text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#8B93A3]">
              Funds in ~4 min
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
