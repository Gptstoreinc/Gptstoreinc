import { Link } from 'react-router-dom';
import { LogoMark } from './Logo';
import { STATES } from '../data/states';

const POPULAR = ['texas', 'california', 'florida', 'ohio', 'pennsylvania', 'georgia', 'arizona', 'north-carolina'];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-edge/70 bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <nav className="mb-8 border-b border-edge/60 pb-6" aria-label="Cash advance by state">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Popular states</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
            {STATES.filter((s) => POPULAR.includes(s.slug)).map((s) => (
              <Link key={s.abbr} to={`/cash-advance/${s.slug}`} className="text-muted transition hover:text-accent">
                Cash advance in {s.name}
              </Link>
            ))}
          </div>
        </nav>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div>
              <p className="font-display text-lg font-bold">
                Flash<span className="bg-gold-gradient bg-clip-text text-transparent">Cash</span>
              </p>
              <p className="text-xs text-muted">Cash advances, instantly.</p>
            </div>
          </div>
          <div className="max-w-xl space-y-2 text-xs leading-relaxed text-muted">
            <p className="font-semibold text-ink/80">Demo disclosure</p>
            <p>
              Flash Cash is a portfolio demonstration project. It is not a real financial product, does not move
              money, and is not affiliated with any bank, lender, or money transmitter. Bank linking, card
              tokenization, credit checks, and SMS/email verification are all simulated.
            </p>
            <p>
              Cost disclosure (shown with equal prominence to speed claims): a $250 advance repaid in 14 days
              costs a flat $7.99 fee — an equivalent APR of 83.3%. No interest, no late fees, no tips in this
              model. Advance products are regulated state-by-state; availability would vary.
            </p>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted/70">
          © {new Date().getFullYear()} Flash Cash (demo) · Built with React, Express &amp; simulated integrations
        </p>
      </div>
    </footer>
  );
}
