import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';

// Simulated Twilio Verify / SendGrid one-time-code flow. The server returns
// the code and we render it as a fake device notification — demo only.
export default function OtpModal({
  applicationId,
  channel,
  destination,
  onVerified,
  onClose,
}: {
  applicationId: string;
  channel: 'email' | 'phone';
  destination: string;
  onVerified: () => void;
  onClose: () => void;
}) {
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [state, setState] = useState<'sending' | 'ready' | 'verifying' | 'error'>('sending');
  const [error, setError] = useState<string | null>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const sentOnce = useRef(false);

  const send = () => {
    setState('sending');
    setError(null);
    api
      .post<{ demoCode: string }>('/api/mock/otp/send', { applicationId, channel, destination })
      .then((d) => {
        setDemoCode(d.demoCode);
        setState('ready');
        setTimeout(() => inputs.current[0]?.focus(), 50);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Could not send code');
        setState('error');
      });
  };

  useEffect(() => {
    if (sentOnce.current) return;
    sentOnce.current = true;
    send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verify = async (code: string) => {
    setState('verifying');
    setError(null);
    try {
      await api.post('/api/mock/otp/verify', { applicationId, channel, code });
      onVerified();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid code');
      setState('ready');
      setDigits(Array(6).fill(''));
      inputs.current[0]?.focus();
    }
  };

  const handleDigit = (i: number, value: string) => {
    const v = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    if (v && i < 5) inputs.current[i + 1]?.focus();
    const code = next.join('');
    if (code.length === 6) verify(code);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) {
      e.preventDefault();
      setDigits(text.split(''));
      verify(text);
    }
  };

  const label = channel === 'email' ? 'email' : 'text message';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label={`Verify your ${channel}`}>
      <div className="fc-card fc-rise w-full max-w-md !bg-canvas p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Verify your {channel}</h3>
            <p className="mt-1 text-sm text-muted">We sent a 6-digit code by {label} to <strong className="text-ink">{destination}</strong>.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted transition hover:text-ink">✕</button>
        </div>

        {/* Fake device notification showing the code — the demo stand-in for a real SMS/email */}
        {demoCode && (
          <div className="fc-rise mt-4 flex items-center gap-3 rounded-xl border border-edge bg-surface p-3 shadow-card">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-gradient text-lg" aria-hidden>
              {channel === 'email' ? '✉️' : '💬'}
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{channel === 'email' ? 'Inbox (simulated)' : 'Messages (simulated)'}</p>
              <p className="truncate text-muted">
                Your Flash Cash code is <strong className="tracking-widest text-accent">{demoCode}</strong>
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 flex justify-between gap-2" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              value={d}
              onChange={(e) => handleDigit(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
              }}
              inputMode="numeric"
              maxLength={1}
              aria-label={`Digit ${i + 1}`}
              className="fc-input h-12 w-12 !px-0 text-center font-display text-xl font-bold"
              disabled={state === 'verifying' || state === 'sending'}
            />
          ))}
        </div>

        {state === 'sending' && <p className="mt-3 text-sm text-muted">Sending code…</p>}
        {state === 'verifying' && <p className="mt-3 text-sm text-muted">Checking…</p>}
        {error && <p className="fc-error mt-3">{error}</p>}

        <button type="button" onClick={send} disabled={state === 'sending'} className="mt-4 text-sm font-medium text-accent transition hover:opacity-80">
          Resend code
        </button>
      </div>
    </div>
  );
}
