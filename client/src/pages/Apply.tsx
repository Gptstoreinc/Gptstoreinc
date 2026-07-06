import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useWizard } from '../store/wizard';
import ProgressBar from '../components/ProgressBar';
import CutoffCountdown from '../components/marketing/CutoffCountdown';
import { track } from '../lib/track';
import Step1 from './steps/Step1';
import Step2 from './steps/Step2';
import Step3 from './steps/Step3';
import Step4 from './steps/Step4';

// Rough time-remaining nudge per step — reducing perceived effort measurably
// lifts multi-step form completion.
const TIME_LEFT = ['', '~3 min left', '~2 min left', '~90 sec left', '~45 sec left'];

export default function Apply() {
  const { applicationId, setApplicationId, step, maxStepReached, goToStep } = useWizard();
  const [error, setError] = useState<string | null>(null);

  // The moment the wizard opens, create the application record — a skeleton
  // row with a UUID exists before any personal data is entered.
  useEffect(() => {
    if (applicationId) return;
    api
      .post<{ applicationId: string }>('/api/applications/start')
      .then((d) => {
        setApplicationId(d.applicationId);
        track('application_started');
      })
      .catch(() => setError('Could not reach the Flash Cash server. Is it running on port 4000?'));
  }, [applicationId, setApplicationId]);

  // Funnel instrumentation: which step the applicant is looking at.
  useEffect(() => {
    if (applicationId) track('step_view', { step });
  }, [applicationId, step]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold">Your advance application</h1>
          <CutoffCountdown />
        </div>
        <p className="mt-1 text-sm text-muted">
          Autosaves at every step · {TIME_LEFT[step]}
          {applicationId ? ` · Application ${applicationId.slice(0, 8)}…` : ''}
        </p>
      </header>
      <ProgressBar step={step} maxStepReached={maxStepReached} onNavigate={goToStep} />
      {error && (
        <div className="mt-6 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm text-danger">{error}</div>
      )}
      {!error && !applicationId && <p className="mt-8 text-muted">Creating your application…</p>}
      {applicationId && (
        <div className="fc-rise mt-8" key={step}>
          {step === 1 && <Step1 />}
          {step === 2 && <Step2 />}
          {step === 3 && <Step3 />}
          {step === 4 && <Step4 />}
        </div>
      )}
    </div>
  );
}
