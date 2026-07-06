import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { api } from '../../lib/api';
import { computeFee, money, daysUntil, equivalentApr } from '../../lib/fees';
import { track } from '../../lib/track';
import { useWizard } from '../../store/wizard';

const PURPOSES = [
  { value: 'bills', label: 'Bills' },
  { value: 'car_repair', label: 'Car repair' },
  { value: 'medical', label: 'Medical' },
  { value: 'rent', label: 'Rent' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'other', label: 'Other' },
];

function isoDaysFromNow(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().slice(0, 10);
}

const schema = z.object({
  purpose: z.string().min(1, 'Pick a reason'),
  amount: z.coerce.number().min(50).max(500),
  repayDate: z
    .string()
    .min(1, 'Pick a repayment date')
    .refine((v) => v >= isoDaysFromNow(5) && v <= isoDaysFromNow(31), 'Repayment must be 5–31 days out (your next pay cycle)'),
});
type FormData = z.infer<typeof schema>;

export default function Step1() {
  const { applicationId, step1, saveStep, goToStep } = useWizard();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      purpose: step1.purpose ?? '',
      amount: step1.amount ?? 250,
      repayDate: step1.repayDate ?? isoDaysFromNow(14),
    },
  });

  const amount = Number(watch('amount')) || 0;
  const repayDate = watch('repayDate');
  const fee = computeFee(amount);

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    try {
      await api.patch(`/api/applications/${applicationId}/step/1`, data);
      track('step_complete', { step: 1, amount: data.amount, purpose: data.purpose });
      saveStep(1, data);
      goToStep(2);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="fc-card space-y-6 p-6 sm:p-8">
      <div>
        <h2 className="font-display text-xl font-semibold">What do you need it for?</h2>
        <p className="mt-1 text-sm text-muted">This never affects approval — it helps us understand our members.</p>
      </div>

      <div>
        <label htmlFor="purpose" className="fc-label">Reason for advance</label>
        <select id="purpose" className="fc-input" {...register('purpose')}>
          <option value="" disabled>Select a reason…</option>
          {PURPOSES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        {errors.purpose && <p className="fc-error">{errors.purpose.message}</p>}
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="amount" className="fc-label !mb-0">Requested amount</label>
          <span className="font-display text-2xl font-bold text-accent">{money(amount)}</span>
        </div>
        <input
          id="amount"
          type="range"
          min={50}
          max={500}
          step={10}
          className="fc-range mt-2"
          style={{ ['--fill' as string]: `${((amount - 50) / 450) * 100}%` }}
          {...register('amount')}
        />
        <div className="mt-1 flex justify-between text-xs text-muted"><span>$50</span><span>$500</span></div>
        {errors.amount && <p className="fc-error">{errors.amount.message}</p>}
      </div>

      <div>
        <label htmlFor="repayDate" className="fc-label">Desired repayment date</label>
        <input
          id="repayDate"
          type="date"
          min={isoDaysFromNow(5)}
          max={isoDaysFromNow(31)}
          className="fc-input"
          {...register('repayDate')}
        />
        <p className="mt-1 text-xs text-muted">Usually your next payday — 5 to 31 days from today.</p>
        {errors.repayDate && <p className="fc-error">{errors.repayDate.message}</p>}
      </div>

      <div className="rounded-xl border border-edge bg-raised p-4 text-sm">
        <div className="flex justify-between"><span className="text-muted">Flat fee (no interest)</span><span className="font-semibold">{money(fee)}</span></div>
        <div className="mt-1 flex justify-between"><span className="text-muted">Total to repay {repayDate ? `on ${repayDate}` : ''}</span><span className="font-semibold text-success">{money(amount + fee)}</span></div>
        {repayDate && (
          <div className="mt-1 flex justify-between text-xs text-muted">
            <span>Equivalent APR (disclosed for comparison)</span>
            <span>{equivalentApr(amount, daysUntil(repayDate)).toFixed(1)}%</span>
          </div>
        )}
      </div>

      {serverError && <p className="fc-error">{serverError}</p>}
      <button type="submit" disabled={isSubmitting} className="fc-btn-primary w-full">
        {isSubmitting ? 'Saving…' : 'Continue →'}
      </button>
    </form>
  );
}
