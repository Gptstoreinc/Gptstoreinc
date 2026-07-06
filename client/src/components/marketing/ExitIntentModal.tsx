import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { track, trackOnce } from '../../lib/track';
import { LogoMark } from '../Logo';

// Exit-intent capture: fires once per session when the cursor leaves the top
// of the viewport (desktop). Recovers abandoning visitors with a low-friction
// re-engagement offer — no email harvested, just a nudge back into the funnel.
export default function ExitIntentModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('fc-exit-shown')) return;
    const onLeave = (e: MouseEvent) => {
      if (e.clientY > 24 || e.relatedTarget) return;
      sessionStorage.setItem('fc-exit-shown', '1');
      setOpen(true);
      trackOnce('exit_intent_shown');
      document.removeEventListener('mouseout', onLeave);
    };
    const arm = setTimeout(() => document.addEventListener('mouseout', onLeave), 6000);
    return () => {
      clearTimeout(arm);
      document.removeEventListener('mouseout', onLeave);
    };
  }, []);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Before you go">
      <div className="fc-card fc-rise w-full max-w-md !bg-canvas p-7 text-center">
        <div className="flex justify-center"><LogoMark size={52} /></div>
        <h3 className="mt-4 font-display text-2xl font-bold">
          60 seconds from an answer
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The eligibility check takes about a minute, uses a <strong className="text-ink">soft inquiry only</strong>,
          and shows your exact flat fee before you commit to anything.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Link
            to="/apply"
            onClick={() => { track('cta_click', { placement: 'exit_intent' }); setOpen(false); }}
            className="fc-btn-primary w-full"
          >
            Check my amount →
          </Link>
          <button type="button" className="py-2 text-sm text-muted transition hover:text-ink" onClick={() => setOpen(false)}>
            No thanks, I'll pay the overdraft fee
          </button>
        </div>
        <p className="mt-3 text-[11px] text-muted/70">Portfolio demo — no real credit checks or funding.</p>
      </div>
    </div>
  );
}
