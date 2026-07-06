import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { api } from '../../lib/api';
import { useWizard } from '../../store/wizard';
import SecurityBadge from '../../components/SecurityBadge';
import OtpModal from '../../components/mocks/OtpModal';

const schema = z.object({
  ssn: z.string().regex(/^\d{3}-?\d{2}-?\d{4}$/, 'Enter a 9-digit SSN or ITIN'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/, 'Enter a 10-digit US phone number'),
});
type FormData = z.infer<typeof schema>;

export default function Step3() {
  const { applicationId, step3, saveStep, goToStep } = useWizard();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(Boolean(step3.ssnLast4));
  const [otpChannel, setOtpChannel] = useState<'email' | 'phone' | null>(null);
  const emailVerified = Boolean(step3.emailVerified);
  const phoneVerified = Boolean(step3.phoneVerified);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      ssn: step3.ssnLast4 ? `•••-••-${step3.ssnLast4}` : '',
      email: step3.email ?? '',
      phone: step3.phone ?? '',
    },
  });

  const digits = (v: string) => v.replace(/\D/g, '');

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    const ssn = digits(data.ssn);
    const phone = digits(data.phone);
    // If the SSN field still shows the mask from a previous save, don't resubmit it.
    if (data.ssn.includes('•')) {
      saveStep(3, { email: data.email, phone });
      setSaved(true);
      return;
    }
    if (ssn.length !== 9) {
      setServerError('Enter your full 9-digit SSN or ITIN');
      return;
    }
    try {
      await api.patch(`/api/applications/${applicationId}/step/3`, { ssn, email: data.email, phone });
      saveStep(3, { ssnLast4: ssn.slice(-4), email: data.email, phone });
      setSaved(true);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const canContinue = saved && emailVerified && phoneVerified;

  return (
    <div className="fc-card space-y-5 p-6 sm:p-8">
      <div>
        <h2 className="font-display text-xl font-semibold">Verify your identity</h2>
        <p className="mt-1 text-sm text-muted">The sensitive part — here's exactly why we need each field.</p>
      </div>

      <SecurityBadge>
        <strong className="text-ink">Why we ask:</strong> your SSN/ITIN confirms your identity with a soft
        inquiry — never a hard pull. It's encrypted in a separate vault; after you save, only the last 4 digits
        are ever shown again. <em>(Demo tip: use a fake number like 123-45-6789.)</em>
      </SecurityBadge>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label htmlFor="ssn" className="fc-label">SSN or ITIN</label>
          <input
            id="ssn"
            className="fc-input font-mono tracking-wider"
            placeholder="123-45-6789"
            autoComplete="off"
            inputMode="numeric"
            disabled={saved}
            {...register('ssn')}
          />
          {saved && step3.ssnLast4 && (
            <p className="mt-1 text-xs text-success">Saved securely — showing last 4 only (•••-••-{step3.ssnLast4})</p>
          )}
          {errors.ssn && <p className="fc-error">{errors.ssn.message}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="fc-label">Email</label>
            <input id="email" type="email" className="fc-input" placeholder="you@example.com" autoComplete="email" disabled={emailVerified} {...register('email')} />
            {errors.email && <p className="fc-error">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="fc-label">Mobile phone</label>
            <input id="phone" type="tel" className="fc-input" placeholder="(555) 201-8890" autoComplete="tel" disabled={phoneVerified} {...register('phone')} />
            {errors.phone && <p className="fc-error">{errors.phone.message}</p>}
          </div>
        </div>

        {!saved && (
          <button type="submit" disabled={isSubmitting} className="fc-btn-primary w-full">
            {isSubmitting ? 'Encrypting & saving…' : 'Save & continue to verification'}
          </button>
        )}
      </form>

      {saved && (
        <div className="space-y-3">
          {(['email', 'phone'] as const).map((channel) => {
            const verified = channel === 'email' ? emailVerified : phoneVerified;
            const dest = channel === 'email' ? getValues('email') || step3.email : getValues('phone') || step3.phone;
            return (
              <div key={channel} className="flex items-center justify-between rounded-xl border border-edge bg-raised p-4">
                <div>
                  <p className="text-sm font-medium capitalize">{channel} verification</p>
                  <p className="text-xs text-muted">{dest}</p>
                </div>
                {verified ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
                    Verified
                  </span>
                ) : (
                  <button type="button" className="fc-btn-secondary !px-4 !py-2 text-sm" onClick={() => setOtpChannel(channel)}>
                    Send code
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {serverError && <p className="fc-error">{serverError}</p>}

      <div className="flex gap-3">
        <button type="button" onClick={() => goToStep(2)} className="fc-btn-secondary flex-1">← Back</button>
        <button type="button" disabled={!canContinue} onClick={() => goToStep(4)} className="fc-btn-primary flex-[2]">
          {canContinue ? 'Continue →' : 'Verify email & phone to continue'}
        </button>
      </div>

      {otpChannel && applicationId && (
        <OtpModal
          applicationId={applicationId}
          channel={otpChannel}
          destination={(otpChannel === 'email' ? getValues('email') || step3.email : digits(getValues('phone') || step3.phone || '')) ?? ''}
          onVerified={() => {
            saveStep(3, otpChannel === 'email' ? { emailVerified: true } : { phoneVerified: true });
            setOtpChannel(null);
          }}
          onClose={() => setOtpChannel(null)}
        />
      )}
    </div>
  );
}
