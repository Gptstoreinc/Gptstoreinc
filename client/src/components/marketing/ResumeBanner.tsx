import { Link } from 'react-router-dom';
import { useWizard } from '../../store/wizard';
import { track } from '../../lib/track';

const STEP_LABELS = ['', 'loan details', 'personal info', 'identity verification', 'bank & card'];

// Abandoned-application recovery: if the visitor has wizard progress saved
// locally, greet them with a one-click way back to their exact step.
export default function ResumeBanner() {
  const { applicationId, maxStepReached, step1 } = useWizard();
  if (!applicationId || maxStepReached < 2) return null;

  return (
    <div className="border-b border-accent/25 bg-accent/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <p className="text-sm">
          <span aria-hidden>👋</span> Welcome back — your{' '}
          <strong className="font-semibold text-accent">${step1.amount ?? '—'}</strong> application is saved at{' '}
          <strong className="font-semibold">step {maxStepReached} of 4</strong> ({STEP_LABELS[maxStepReached]}).
        </p>
        <Link
          to="/apply"
          onClick={() => track('cta_click', { placement: 'resume_banner', step: maxStepReached })}
          className="fc-btn-primary !px-4 !py-1.5 text-sm"
        >
          Resume application →
        </Link>
      </div>
    </div>
  );
}
