import { useState } from 'react';
import { money } from '../../lib/fees';

export default function BudgetWidget() {
  const [income, setIncome] = useState('');
  const [rent, setRent] = useState('');
  const [bills, setBills] = useState('');

  const i = Number(income) || 0;
  const disposable = i - (Number(rent) || 0) - (Number(bills) || 0);
  const hasInput = income !== '';

  const field = (
    label: string,
    value: string,
    set: (v: string) => void,
    placeholder: string
  ) => (
    <div>
      <label className="fc-label">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">$</span>
        <input
          inputMode="numeric"
          className="fc-input !pl-8"
          value={value}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value.replace(/[^\d]/g, ''))}
        />
      </div>
    </div>
  );

  return (
    <div className="fc-card p-6">
      <h3 className="font-display text-xl font-semibold">Paycheck-to-paycheck check</h3>
      <p className="mt-1 text-sm text-muted">Three numbers → what's actually left this month. Nothing is stored.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {field('Monthly income', income, setIncome, '3200')}
        {field('Rent / mortgage', rent, setRent, '1400')}
        {field('Remaining bills', bills, setBills, '900')}
      </div>
      <div className="mt-5 rounded-xl border border-edge bg-raised p-4">
        {hasInput ? (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Left after essentials</p>
            <p className={`font-display text-2xl font-bold ${disposable >= 0 ? 'text-success' : 'text-danger'}`}>
              {money(disposable)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">Enter your income to see your disposable amount.</p>
        )}
        {hasInput && disposable < 200 && (
          <p className="mt-2 text-xs text-muted">
            Tight month? A small advance can bridge to payday — but only borrow what the fee makes worth it.
          </p>
        )}
      </div>
    </div>
  );
}
