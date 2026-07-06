import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { track } from '../../lib/track';

// Mobile sticky bottom CTA — appears after the visitor scrolls past the hero.
export default function StickyCta() {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname.startsWith('/apply') || pathname.startsWith('/status')) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-canvas/90 p-3 backdrop-blur transition-transform duration-300 sm:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <Link
        to="/apply"
        onClick={() => track('cta_click', { placement: 'sticky_mobile' })}
        className="fc-btn-primary w-full !py-3.5"
      >
        Get up to $500 → <span className="text-xs font-normal opacity-80">3-min application</span>
      </Link>
    </div>
  );
}
