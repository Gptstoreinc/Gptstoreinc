import { useState } from 'react';
import { Link } from 'react-router-dom';

const QUESTIONS = [
  { id: 'employed', text: 'Do you have regular income (job, gig work, or benefits)?' },
  { id: 'bank', text: 'Do you have a checking account in your name?' },
  { id: 'adult', text: 'Are you 18 or older?' },
] as const;

export default function EligibilityChecker() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const answered = Object.keys(answers).length;
  const allYes = answered === QUESTIONS.length && Object.values(answers).every(Boolean);
  const anyNo = Object.values(answers).some((v) => !v);

  return (
    <div className="fc-card p-6">
      <h3 className="font-display text-xl font-semibold">Do I qualify?</h3>
      <p className="mt-1 text-sm text-muted">Three quick questions. No personal info collected, no credit impact.</p>
      <div className="mt-5 space-y-4">
        {QUESTIONS.map((q) => (
          <fieldset key={q.id}>
            <legend className="text-sm font-medium">{q.text}</legend>
            <div className="mt-2 flex gap-2">
              {[true, false].map((val) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: val }))}
                  className={`rounded-lg border px-4 py-1.5 text-sm font-medium transition ${
                    answers[q.id] === val
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-edge bg-surface text-muted hover:border-accent/50'
                  }`}
                >
                  {val ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      {allYes && (
        <div className="fc-rise mt-5 rounded-xl border border-success/40 bg-success/10 p-4">
          <p className="font-semibold text-success">You may qualify for up to $500 ⚡</p>
          <p className="mt-1 text-sm text-muted">The full application takes about 3 minutes.</p>
          <Link to="/apply" className="fc-btn-primary mt-3 !py-2 text-sm">Start my application →</Link>
        </div>
      )}
      {answered === QUESTIONS.length && anyNo && (
        <div className="fc-rise mt-5 rounded-xl border border-edge bg-raised p-4 text-sm text-muted">
          Based on these answers you may not qualify today — most approvals need steady income, a checking
          account, and being 18+.
        </div>
      )}
    </div>
  );
}
