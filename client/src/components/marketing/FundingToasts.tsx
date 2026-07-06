import { useEffect, useState } from 'react';

// Periodic social-proof toasts ("Maya just got $300"). Simulated + labeled.
// First one appears after 8s, then every ~19s; capped at 4 per page view.
const EVENTS = [
  { name: 'Maya R.', city: 'Austin, TX', amount: 300 },
  { name: 'DeShawn W.', city: 'Columbus, OH', amount: 150 },
  { name: 'Priya K.', city: 'Phoenix, AZ', amount: 450 },
  { name: 'Sam T.', city: 'Tampa, FL', amount: 200 },
];

export default function FundingToasts() {
  const [toast, setToast] = useState<(typeof EVENTS)[number] | null>(null);

  useEffect(() => {
    let shown = 0;
    let hideTimer: ReturnType<typeof setTimeout>;
    const showNext = () => {
      if (shown >= 4) return;
      setToast(EVENTS[shown % EVENTS.length]!);
      shown += 1;
      hideTimer = setTimeout(() => setToast(null), 5500);
    };
    const first = setTimeout(showNext, 8000);
    const loop = setInterval(showNext, 19000);
    return () => {
      clearTimeout(first);
      clearTimeout(hideTimer);
      clearInterval(loop);
    };
  }, []);

  if (!toast) return null;
  return (
    <div className="fc-rise fixed bottom-20 left-4 z-40 sm:bottom-6" role="status">
      <div className="fc-glass flex items-center gap-3 p-3 pr-4 shadow-card">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-gradient text-base" aria-hidden>⚡</span>
        <div className="text-sm">
          <p>
            <strong className="font-semibold">{toast.name}</strong> in {toast.city} just got{' '}
            <strong className="font-semibold text-accent">${toast.amount}</strong>
          </p>
          <p className="text-[11px] text-muted">simulated activity · demo</p>
        </div>
        <button type="button" onClick={() => setToast(null)} aria-label="Dismiss" className="ml-2 text-muted hover:text-ink">✕</button>
      </div>
    </div>
  );
}
