import { Link, useLocation } from 'react-router-dom';
import { LogoLockup } from './Logo';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-40 border-b border-edge/70 bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" aria-label="Flash Cash home">
          <LogoLockup />
        </Link>
        <div className="flex items-center gap-3">
          <span className="fc-chip hidden sm:inline-flex" title="Portfolio demo — no real money moves">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Demo mode
          </span>
          <ThemeToggle />
          {pathname !== '/apply' && (
            <Link to="/apply" className="fc-btn-primary !px-4 !py-2 text-sm">
              Get Started →
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
