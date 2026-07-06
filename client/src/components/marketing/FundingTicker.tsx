import { useMemo } from 'react';

// Horizontal ticker of recent (simulated) fundings — the fintech "activity
// tape". Deterministic pseudo-random rows, clearly labeled simulated.
const NAMES = ['Maya', 'DeShawn', 'Alex', 'Priya', 'Sam', 'Rosa', 'Tyler', 'Kim', 'Jordan', 'Elena', 'Marcus', 'Aisha'];
const CITIES = ['Austin TX', 'Columbus OH', 'Phoenix AZ', 'Tampa FL', 'Denver CO', 'Memphis TN', 'Fresno CA', 'Newark NJ', 'Boise ID', 'Tulsa OK', 'Reno NV', 'Toledo OH'];

export default function FundingTicker() {
  const rows = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        name: NAMES[(i * 5) % NAMES.length]!,
        city: CITIES[(i * 7) % CITIES.length]!,
        amount: 50 + (((i * 137) % 10) * 50),
        mins: 2 + ((i * 53) % 44),
      })),
    []
  );

  const Item = ({ r }: { r: (typeof rows)[number] }) => (
    <span className="mx-6 inline-flex items-center gap-2 text-sm text-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
      <strong className="font-semibold text-ink">{r.name}</strong> in {r.city} got{' '}
      <strong className="font-semibold text-accent">${r.amount}</strong>
      <span className="text-xs">· {r.mins} min ago</span>
    </span>
  );

  return (
    <div className="fc-marquee relative overflow-hidden border-y border-edge/60 bg-surface/50 py-2.5" aria-label="Recent funding activity (simulated)">
      <div className="fc-marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {rows.map((r, i) => (
              <Item key={`${dup}-${i}`} r={r} />
            ))}
            <span className="mx-6 text-xs uppercase tracking-widest text-muted/60">simulated activity · demo</span>
          </div>
        ))}
      </div>
    </div>
  );
}
