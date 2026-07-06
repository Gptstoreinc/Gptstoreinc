import { useMemo } from 'react';

// Layered money-themed backdrop: drifting gold aurora, two counter-rotating
// guilloche rosettes (the engraved-currency motif), and floating coin/bolt
// particle glyphs. Pure CSS/SVG — no canvas, cheap to paint, LCP-safe.

function Rosette({ className, size, petals }: { className?: string; size: number; petals: number }) {
  const ellipses = Array.from({ length: petals }, (_, i) => (i * 180) / petals);
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden
    >
      <g stroke="currentColor" strokeWidth="0.45">
        {ellipses.map((deg) => (
          <ellipse key={deg} cx="100" cy="100" rx="96" ry="34" transform={`rotate(${deg} 100 100)`} />
        ))}
        <circle cx="100" cy="100" r="96" />
        <circle cx="100" cy="100" r="62" />
        <circle cx="100" cy="100" r="30" />
      </g>
    </svg>
  );
}

const GLYPHS = ['$', '¢', '⚡', '●', '$', '⚡'];

export default function HeroBackdrop() {
  // Deterministic particle field so SSR/hydration and re-renders agree.
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        glyph: GLYPHS[i % GLYPHS.length]!,
        left: `${(i * 137.5) % 100}%`,
        size: 10 + ((i * 53) % 14),
        duration: 16 + ((i * 97) % 18),
        delay: -((i * 61) % 20),
        opacity: 0.1 + ((i * 29) % 18) / 100,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Aurora blobs */}
      <div className="fc-aurora absolute -top-40 left-1/2 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" />
      <div className="fc-aurora absolute -left-40 top-40 h-80 w-96 rounded-full bg-success/10 blur-3xl [animation-delay:-6s]" />
      <div className="fc-aurora absolute -right-32 top-10 h-72 w-80 rounded-full bg-[#F3D27A]/10 blur-3xl [animation-delay:-12s]" />

      {/* Engraved rosettes */}
      <Rosette className="fc-rosette absolute -right-32 -top-32 text-accent/[0.13]" size={480} petals={9} />
      <Rosette className="fc-rosette-rev absolute -bottom-48 -left-40 text-accent/[0.1]" size={560} petals={7} />

      {/* Floating currency glyphs */}
      {particles.map((p, i) => (
        <span
          key={i}
          className="fc-particle select-none font-display font-bold"
          style={{
            left: p.left,
            fontSize: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            ['--fc-particle-opacity' as string]: p.opacity,
          }}
        >
          {p.glyph}
        </span>
      ))}

      {/* Soft vignette so content stays readable over the fx */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(var(--fc-canvas))_95%)]" />
    </div>
  );
}
