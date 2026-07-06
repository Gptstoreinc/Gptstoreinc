import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { track } from '../../lib/track';
import { useWizard } from '../../store/wizard';
import SecurityBadge from '../../components/SecurityBadge';
import PlaidLinkModal, { type PlaidResult } from '../../components/mocks/PlaidLinkModal';

function luhnValid(pan: string): boolean {
  let sum = 0;
  let dbl = false;
  for (let i = pan.length - 1; i >= 0; i--) {
    let d = pan.charCodeAt(i) - 48;
    if (d < 0 || d > 9) return false;
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

export default function Step4() {
  const navigate = useNavigate();
  const { applicationId, step4, saveStep, goToStep, reset } = useWizard();
  const [plaidOpen, setPlaidOpen] = useState(false);
  const [pullState, setPullState] = useState<'idle' | 'pulling' | 'done'>(step4.creditScore ? 'done' : 'idle');
  const [creditBand, setCreditBand] = useState<string | null>(null);
  const [card, setCard] = useState({ number: '', exp: '', cvc: '' });
  const [cardState, setCardState] = useState<'idle' | 'tokenizing' | 'done'>(step4.cardToken ? 'done' : 'idle');
  const [cardError, setCardError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const bankLinked = Boolean(step4.plaidItemId);
  const cardDigits = card.number.replace(/\D/g, '');
  const cardLuhnOk = cardDigits.length >= 13 && luhnValid(cardDigits);

  const onLinked = async (r: PlaidResult) => {
    saveStep(4, { plaidItemId: r.plaidItemId, bankName: r.bankName, accountMask: r.accountMask });
    setPlaidOpen(false);
    // Kick off the simulated soft credit pull as soon as the bank is linked.
    setPullState('pulling');
    try {
      const res = await api.post<{ score: number; band: string }>('/api/mock/credit/soft-pull', { applicationId });
      await new Promise((r2) => setTimeout(r2, 900));
      saveStep(4, { creditScore: res.score });
      setCreditBand(res.band);
      setPullState('done');
    } catch (e) {
      setPullState('idle');
      setError(e instanceof Error ? e.message : 'Credit check failed');
    }
  };

  const tokenizeCard = async () => {
    setCardError(null);
    const [mm, yy] = card.exp.split('/').map((s) => s?.trim());
    if (!cardLuhnOk) return setCardError('Card number failed the Luhn check');
    if (!mm || !yy) return setCardError('Expiration must be MM/YY');
    setCardState('tokenizing');
    try {
      const res = await api.post<{ token: string; brand: string; last4: string }>('/api/mock/cards/tokenize', {
        number: cardDigits,
        expMonth: Number(mm),
        expYear: Number(yy),
        cvc: card.cvc,
      });
      saveStep(4, { cardToken: res.token, cardBrand: res.brand, cardLast4: res.last4 });
      setCard({ number: '', exp: '', cvc: '' });
      setCardState('done');
    } catch (e) {
      setCardState('idle');
      setCardError(e instanceof Error ? e.message : 'Tokenization failed');
    }
  };

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await api.patch(`/api/applications/${applicationId}/step/4`, {
        plaidItemId: step4.plaidItemId,
        bankName: step4.bankName,
        accountMask: step4.accountMask,
        cardToken: step4.cardToken || undefined,
        cardBrand: step4.cardBrand || undefined,
        cardLast4: step4.cardLast4 || undefined,
        creditScore: step4.creditScore,
      });
      await api.post(`/api/applications/${applicationId}/submit`);
      track('application_submitted', { hasCard: Boolean(step4.cardToken) });
      const id = applicationId!;
      reset();
      navigate(`/status/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Submission failed');
      setSubmitting(false);
    }
  };

  const formatCardNumber = (v: string) =>
    v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

  return (
    <div className="fc-card space-y-6 p-6 sm:p-8">
      <div>
        <h2 className="font-display text-xl font-semibold">Bank &amp; funding</h2>
        <p className="mt-1 text-sm text-muted">Last step — connect where the money comes from and goes to.</p>
      </div>

      <SecurityBadge>
        <strong className="text-ink">Why we ask:</strong> linking your bank lets us verify income and send your
        advance. We receive a secure token — never your login, account, or routing numbers. Card numbers are
        tokenized by the processor and never stored by Flash Cash.
      </SecurityBadge>

      {/* Bank link */}
      <div className="rounded-xl border border-edge bg-raised p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">1 · Link your checking account</p>
            <p className="text-sm text-muted">
              {bankLinked ? `${step4.bankName} ••••${step4.accountMask} connected` : 'Via Plaid Link (simulated)'}
            </p>
          </div>
          {bankLinked ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">✓ Linked</span>
          ) : (
            <button type="button" className="fc-btn-primary !px-4 !py-2 text-sm" onClick={() => setPlaidOpen(true)}>
              Link bank
            </button>
          )}
        </div>
      </div>

      {/* Credit check */}
      <div className="rounded-xl border border-edge bg-raised p-4">
        <p className="font-medium">2 · Soft credit check</p>
        {pullState === 'idle' && <p className="text-sm text-muted">Runs automatically after your bank is linked. No impact to your score.</p>}
        {pullState === 'pulling' && (
          <p className="mt-1 inline-flex items-center gap-2 text-sm text-muted">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-edge border-t-accent" aria-hidden />
            Contacting bureau (simulated soft inquiry)…
          </p>
        )}
        {pullState === 'done' && step4.creditScore && (
          <div className="fc-rise mt-2 flex items-center justify-between">
            <span className="text-sm text-muted">MockBureau soft pull — no score impact</span>
            <span className="font-display text-2xl font-bold text-accent">
              {step4.creditScore}
              {creditBand && <span className="ml-2 text-sm font-semibold text-success">{creditBand}</span>}
            </span>
          </div>
        )}
      </div>

      {/* Debit card */}
      <div className="rounded-xl border border-edge bg-raised p-4">
        <div className="flex items-center justify-between">
          <p className="font-medium">3 · Debit card for instant funding <span className="text-sm font-normal text-muted">(optional)</span></p>
          {cardState === 'done' && (
            <span className="text-sm font-semibold text-success">✓ {step4.cardBrand} ••••{step4.cardLast4}</span>
          )}
        </div>
        {cardState !== 'done' ? (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-muted">
              Instant transfer needs a debit card; skipping this means free 1–3 day ACH instead.
              <em> Demo tip: 4242 4242 4242 4242 passes the Luhn check.</em>
            </p>
            <div>
              <label htmlFor="card-num" className="fc-label">Card number</label>
              <input
                id="card-num"
                className={`fc-input font-mono ${card.number && !cardLuhnOk ? '!border-danger/60' : ''}`}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                autoComplete="cc-number"
                value={card.number}
                onChange={(e) => setCard((c) => ({ ...c, number: formatCardNumber(e.target.value) }))}
              />
              {card.number && !cardLuhnOk && <p className="fc-error">Number fails the Luhn checksum</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="card-exp" className="fc-label">Expires (MM/YY)</label>
                <input
                  id="card-exp"
                  className="fc-input font-mono"
                  placeholder="12/29"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={card.exp}
                  onChange={(e) => {
                    const d = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setCard((c) => ({ ...c, exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }));
                  }}
                />
              </div>
              <div>
                <label htmlFor="card-cvc" className="fc-label">CVC</label>
                <input
                  id="card-cvc"
                  className="fc-input font-mono"
                  placeholder="123"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                  value={card.cvc}
                  onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, '') }))}
                />
              </div>
            </div>
            {cardError && <p className="fc-error">{cardError}</p>}
            <button
              type="button"
              className="fc-btn-secondary w-full !py-2.5 text-sm"
              disabled={cardState === 'tokenizing' || !cardLuhnOk || !card.exp || !card.cvc}
              onClick={tokenizeCard}
            >
              {cardState === 'tokenizing' ? 'Tokenizing…' : 'Tokenize card (simulated)'}
            </button>
          </div>
        ) : (
          <p className="mt-1 text-xs text-muted">Stored as {step4.cardToken?.slice(0, 18)}… — the number itself was discarded after validation.</p>
        )}
      </div>

      {error && <p className="fc-error">{error}</p>}

      <div className="flex gap-3">
        <button type="button" onClick={() => goToStep(3)} className="fc-btn-secondary flex-1">← Back</button>
        <button
          type="button"
          disabled={!bankLinked || pullState !== 'done' || submitting}
          onClick={submit}
          className="fc-btn-primary flex-[2]"
        >
          {submitting ? 'Submitting…' : 'Submit application ⚡'}
        </button>
      </div>

      {plaidOpen && applicationId && (
        <PlaidLinkModal applicationId={applicationId} onLinked={onLinked} onClose={() => setPlaidOpen(false)} />
      )}
    </div>
  );
}
