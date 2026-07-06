import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, type Application } from '../lib/api';
import { money } from '../lib/fees';

interface Schedule {
  principal: number;
  fee: number;
  total: number;
  dueDate: string | null;
  autopay: boolean;
  installments: { label: string; amount: number; due: string | null }[];
}

const STAGES = [
  { key: 'submitted', label: 'Started', blurb: 'Application received' },
  { key: 'verifying', label: 'Verifying', blurb: 'Checking income & identity' },
  { key: 'approved', label: 'Approved', blurb: 'Advance approved' },
  { key: 'funded', label: 'Funded', blurb: 'Money on the way' },
] as const;

function stageIndex(status: string): number {
  if (status === 'funded') return 3;
  if (status === 'approved') return 2;
  if (status === 'verifying') return 1;
  return 0;
}

export default function Status() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<Application | null>(null);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<{ at: string; text: string }[]>([]);
  const seenStages = useRef(new Set<string>());

  const pushNotification = useCallback((text: string) => {
    setNotifications((n) => [{ at: new Date().toLocaleTimeString(), text }, ...n].slice(0, 6));
  }, []);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const a = await api.get<Application>(`/api/applications/${id}`);
        if (cancelled) return;
        setApp(a);
        setError(null);
        // Simulated push/SMS notifications on stage transitions.
        const idx = stageIndex(a.status);
        for (let s = 1; s <= idx; s++) {
          const stage = STAGES[s]!;
          if (!seenStages.current.has(stage.key)) {
            seenStages.current.add(stage.key);
            if (stage.key === 'approved') pushNotification(`🎉 Approved for ${money(Number(a.requested_amount ?? 0))}!`);
            if (stage.key === 'funded') pushNotification('⚡ Funds sent — instant transfers land in minutes.');
            if (stage.key === 'verifying') pushNotification('🔎 We started verifying your application.');
          }
        }
        if (a.status !== 'funded') timer = setTimeout(poll, 2000);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load application');
      }
    };
    poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [id, pushNotification]);

  useEffect(() => {
    if (!id || !app) return;
    api.get<Schedule>(`/api/applications/${id}/schedule`).then(setSchedule).catch(() => {});
  }, [id, app?.autopay_enabled, app?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const idx = useMemo(() => (app ? stageIndex(app.status) : 0), [app]);

  const toggleAutopay = async () => {
    if (!id || !app) return;
    const updated = await api.patch<Application>(`/api/applications/${id}/autopay`, {
      enabled: !app.autopay_enabled,
    });
    setApp(updated);
  };

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="fc-card p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Application not found</h1>
          <p className="mt-2 text-muted">{error}</p>
        </div>
      </div>
    );
  }
  if (!app) return <div className="mx-auto max-w-2xl px-4 py-16 text-muted">Loading your application…</div>;

  const funded = app.status === 'funded';

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <header>
        <h1 className="font-display text-3xl font-bold">
          {funded ? 'You’re funded ⚡' : 'Application status'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {app.full_name} · {money(Number(app.requested_amount ?? 0))} advance · #{app.application_id.slice(0, 8)}
        </p>
      </header>

      {/* Status tracker */}
      <section className="fc-card p-6" aria-label="Application progress tracker">
        <ol className="relative space-y-6">
          {STAGES.map((stage, i) => {
            const done = i < idx || funded;
            const current = i === idx && !funded;
            return (
              <li key={stage.key} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold transition ${
                      done
                        ? 'border-success bg-success text-white'
                        : current
                          ? 'fc-pulse-dot border-accent bg-accent/20 text-accent'
                          : 'border-edge bg-surface text-muted'
                    }`}
                  >
                    {done ? '✓' : i + 1}
                  </span>
                  {i < STAGES.length - 1 && (
                    <span className={`mt-1 h-8 w-0.5 rounded ${done ? 'bg-success' : 'bg-edge'}`} aria-hidden />
                  )}
                </div>
                <div className="pt-1">
                  <p className={`font-semibold ${current ? 'text-accent' : done ? 'text-ink' : 'text-muted'}`}>
                    {stage.label}
                  </p>
                  <p className="text-sm text-muted">{stage.blurb}</p>
                </div>
              </li>
            );
          })}
        </ol>
        {funded && app.card_last4 && (
          <p className="mt-4 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
            Sent instantly to your {app.card_brand} debit card ••••{app.card_last4}.
          </p>
        )}
        {funded && !app.card_last4 && (
          <p className="mt-4 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
            Sent via ACH to {app.bank_name} ••••{app.account_mask} — arrives in 1–3 business days.
          </p>
        )}
      </section>

      {/* Repayment schedule */}
      {schedule && (
        <section className="fc-card p-6" aria-label="Repayment schedule">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Repayment</h2>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <span className="text-muted">Auto-pay</span>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(app.autopay_enabled)}
                onClick={toggleAutopay}
                className={`relative h-6 w-11 rounded-full transition ${app.autopay_enabled ? 'bg-success' : 'bg-edge'}`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    app.autopay_enabled ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </label>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Advance</dt><dd className="font-medium">{money(schedule.principal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Flat fee (no interest)</dt><dd className="font-medium">{money(schedule.fee)}</dd></div>
            <div className="flex justify-between border-t border-edge pt-2">
              <dt className="font-semibold">Total due {schedule.dueDate ? `on ${schedule.dueDate}` : ''}</dt>
              <dd className="font-display text-lg font-bold text-accent">{money(schedule.total)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted">
            {app.autopay_enabled
              ? `Auto-pay will withdraw from ${app.bank_name} ••••${app.account_mask} on the due date. Repay early anytime at no cost.`
              : 'Auto-pay is off — you’ll need to repay manually by the due date.'}
          </p>
        </section>
      )}

      {/* Build credit module */}
      <section className="fc-card p-6" aria-label="Credit building">
        <h2 className="font-display text-lg font-semibold">Build credit while you repay</h2>
        <p className="mt-1 text-sm text-muted">
          We report on-time repayments to the bureaus (simulated), so every advance you pay back on schedule
          can nudge your score up.
        </p>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-edge bg-raised p-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Current score (soft pull)</p>
            <p className="font-display text-3xl font-bold text-accent">{app.credit_score ?? '—'}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold text-success">+3 pts potential</p>
            <p className="text-muted">per on-time repayment</p>
          </div>
        </div>
      </section>

      {/* Notifications feed */}
      <section className="fc-card p-6" aria-label="Notifications">
        <h2 className="font-display text-lg font-semibold">Notifications <span className="text-sm font-normal text-muted">(simulated push/SMS)</span></h2>
        {notifications.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Updates will appear here as your application moves.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {notifications.map((n, i) => (
              <li key={i} className="fc-rise flex items-center justify-between rounded-lg border border-edge bg-raised px-3 py-2 text-sm">
                <span>{n.text}</span>
                <span className="ml-3 shrink-0 text-xs text-muted">{n.at}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
