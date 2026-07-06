import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useWizard } from '../store/wizard';
import ProgressBar from '../components/ProgressBar';
import Step1 from './steps/Step1';
import Step2 from './steps/Step2';
import Step3 from './steps/Step3';
import Step4 from './steps/Step4';

export default function Apply() {
  const { applicationId, setApplicationId, step, maxStepReached, goToStep } = useWizard();
  const [error, setError] = useState<string | null>(null);

  // The moment the wizard opens, create the application record — a skeleton
  // row with a UUID exists before any personal data is entered.
  useEffect(() => {
    if (applicationId) return;
    api
      .post<{ applicationId: string }>('/api/applications/start')
      .then((d) => setApplicationId(d.applicationId))
      .catch(() => setError('Could not reach the Flash Cash server. Is it running on port 4000?'));
  }, [applicationId, setApplicationId]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold">Your advance application</h1>
        <p className="mt-1 text-sm text-muted">
          Autosaves at every step{applicationId ? ` · Application ${applicationId.slice(0, 8)}…` : ''}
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
