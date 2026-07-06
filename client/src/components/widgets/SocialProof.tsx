import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export default function SocialProof() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      api
        .get<{ fundedThisWeek: number }>('/api/stats/funded-week')
        .then((d) => !cancelled && setCount(d.fundedThisWeek))
        .catch(() => {});
    load();
    const t = setInterval(load, 30_000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  if (count === null) return null;
  return (
    <p className="fc-chip fc-rise">
      <span className="fc-pulse-dot h-2 w-2 rounded-full bg-success" aria-hidden />
      <span>
        <strong className="font-semibold text-ink">{count.toLocaleString()}</strong> people got funded this week
      </span>
    </p>
  );
}
