import { useEffect, useState } from 'react';

// "Apply by 5 PM local for same-day funding" countdown — a real EWA tactic.
// Rolls to tomorrow's cutoff after 5 PM so it never shows zero.
function nextCutoff(): Date {
  const d = new Date();
  d.setHours(17, 0, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d;
}

export default function CutoffCountdown({ className = '' }: { className?: string }) {
  const [left, setLeft] = useState(() => nextCutoff().getTime() - Date.now());
  const sameDay = new Date().getHours() < 17;

  useEffect(() => {
    const t = setInterval(() => setLeft(nextCutoff().getTime() - Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <span className={`fc-chip !border-accent/40 !bg-accent/10 ${className}`}>
      <span aria-hidden>⏱</span>
      <span>
        Apply in{' '}
        <strong className="font-mono font-semibold tabular-nums text-accent">
          {pad(h)}:{pad(m)}:{pad(s)}
        </strong>{' '}
        for {sameDay ? 'same-day' : 'next-day'} funding
      </span>
    </span>
  );
}
