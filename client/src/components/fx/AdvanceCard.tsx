import { useRef, useState } from 'react';
import { LogoMark } from '../Logo';

// Holographic "advance card" hero prop — 3D tilt tracking the pointer,
// foil shimmer, embossed guilloche corner. Pure presentation.
export default function AdvanceCard({ amount = 500 }: { amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTransform(`perspective(900px) rotateY(${px * 10}deg) rotateX(${py * -10}deg)`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setTransform('')}
      className="fc-holo-card mx-auto aspect-[8/5] w-full max-w-sm p-6 text-left text-[#EBE7DB]"
      style={{ transform }}
      aria-hidden
    >
      <svg className="absolute right-3 top-3 h-24 w-24 text-[#F3D27A]/10" viewBox="0 0 100 100" fill="none">
        <g stroke="currentColor" strokeWidth="0.6">
          {[0, 30, 60, 90, 120, 150].map((d) => (
            <ellipse key={d} cx="50" cy="50" rx="46" ry="15" transform={`rotate(${d} 50 50)`} />
          ))}
        </g>
      </svg>

      <div className="flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <LogoMark size={40} />
          <span className="rounded-full border border-[#F3D27A]/30 bg-[#F3D27A]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3D27A]">
            Instant
          </span>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8B93A3]">Available advance</p>
          <p className="fc-foil font-display text-4xl font-bold leading-tight">${amount}.00</p>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#8B93A3]">Member</p>
            <p className="font-mono text-sm tracking-widest">•••• 4242</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#8B93A3]">Funds in</p>
            <p className="font-display text-sm font-semibold text-[#1FAA6E]">~ 4 min</p>
          </div>
        </div>
      </div>
    </div>
  );
}
