import { useState } from 'react';
import { money } from '../../lib/fees';

// Cost of borrowing $250 for 14 days — typical published figures for the
// comparison products; Flash Cash uses the demo's flat-fee model.
const ROWS = [
  { label: 'Flash Cash', cost: 7.99, apr: 83, brand: true, note: 'flat fee, no interest' },
  { label: 'Typical payday loan', cost: 37.5, apr: 391, brand: false, note: '$15 per $100 borrowed' },
  { label: 'Bank overdraft', cost: 35, apr: 913, brand: false, note: 'single overdraft fee' },
];

export default function AprComparison() {
  const [hovered, setHovered] = useState<string | null>(null);
  const max = Math.max(...ROWS.map((r) => r.cost));

  return (
    <div className="fc-card p-6">
      <h3 className="font-display text-xl font-semibold">What $250 for two weeks really costs</h3>
      <p className="mt-1 text-sm text-muted">Same money, same 14 days — three very different price tags.</p>

      <div className="mt-6 space-y-4" role="img" aria-label="Bar chart comparing borrowing costs: Flash Cash $7.99, typical payday loan $37.50, bank overdraft $35.00">
        {ROWS.map((row) => (
          <div
            key={row.label}
            onMouseEnter={() => setHovered(row.label)}
            onMouseLeave={() => setHovered(null)}
            className="cursor-default"
          >
            <div className="flex items-baseline justify-between text-sm">
              <span className={`font-medium ${row.brand ? 'text-accent' : 'text-ink'}`}>{row.label}</span>
              <span className="font-semibold tabular-nums">
                {money(row.cost)}
                <span className="ml-2 text-xs font-normal text-muted">≈ {row.apr}% APR</span>
              </span>
            </div>
            <div className="mt-1.5 h-5 w-full overflow-hidden rounded-r" >
              <div
                className={`h-full rounded-r transition-all duration-500 ${
                  row.brand ? 'bg-gold-gradient' : 'bg-[#7A7264] dark:bg-[#7B89A3]'
                } ${hovered && hovered !== row.label ? 'opacity-60' : ''}`}
                style={{ width: `${Math.max(6, (row.cost / max) * 100)}%` }}
              />
            </div>
            {hovered === row.label && <p className="mt-1 text-xs text-muted fc-rise">{row.note}</p>}
          </div>
        ))}
      </div>

      <p className="mt-5 text-xs text-muted">
        Payday figure: CFPB-cited typical $15 per $100 for 14 days (391% APR). Overdraft: common $35 fee treated
        as a 14-day $250 shortfall. APR equivalents disclosed for comparison with equal prominence.
      </p>
    </div>
  );
}
