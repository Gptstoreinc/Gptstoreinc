import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { computeFee, equivalentApr, money } from '../../lib/fees';

export default function AdvanceCalculator() {
  const [amount, setAmount] = useState(250);
  const [days, setDays] = useState(14);

  const fee = useMemo(() => computeFee(amount), [amount]);
  const apr = useMemo(() => equivalentApr(amount, days), [amount, days]);

  return (
    <div className="fc-card p-6">
      <h3 className="font-display text-xl font-semibold">Cash advance calculator</h3>
      <p className="mt-1 text-sm text-muted">Drag to see the full cost before you apply. No surprises.</p>

      <div className="mt-5 space-y-5">
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="calc-amount" className="fc-label !mb-0">Advance amount</label>
            <span className="font-display text-2xl font-bold text-accent">{money(amount)}</span>
          </div>
          <input
            id="calc-amount"
            type="range"
            min={50}
            max={500}
            step={10}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="fc-range mt-2"
            style={{ ['--fill' as string]: `${((amount - 50) / 450) * 100}%` }}
          />
          <div className="mt-1 flex justify-between text-xs text-muted"><span>$50</span><span>$500</span></div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="calc-days" className="fc-label !mb-0">Repay in</label>
            <span className="font-semibold">{days} days</span>
          </div>
          <input
            id="calc-days"
            type="range"
            min={5}
            max={31}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="fc-range mt-2"
            style={{ ['--fill' as string]: `${((days - 5) / 26) * 100}%` }}
          />
          <div className="mt-1 flex justify-between text-xs text-muted"><span>5 days</span><span>31 days</span></div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-edge bg-raised p-4 text-center">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Flat fee</p>
          <p className="font-display text-lg font-bold">{money(fee)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">You repay</p>
          <p className="font-display text-lg font-bold text-success">{money(amount + fee)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Equiv. APR*</p>
          <p className="font-display text-lg font-bold">{apr.toFixed(1)}%</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">
        *Cost shown as APR for comparison, disclosed with equal prominence. Flat fee — no interest, no late fees.
      </p>
      <Link to="/apply" className="fc-btn-primary mt-4 w-full">Get {money(amount)} now →</Link>
    </div>
  );
}
