import { Link } from 'react-router-dom';
import AdvanceCalculator from '../components/widgets/AdvanceCalculator';
import BudgetWidget from '../components/widgets/BudgetWidget';
import AprComparison from '../components/widgets/AprComparison';
import EligibilityChecker from '../components/widgets/EligibilityChecker';
import FaqAccordion from '../components/widgets/FaqAccordion';
import SocialProof from '../components/widgets/SocialProof';
import { LogoMark } from '../components/Logo';

const productJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FinancialProduct',
  name: 'Flash Cash Instant Cash Advance',
  description:
    'Cash advance up to $500 with no hard credit pull. Flat fee of $2.99 + 2%, no interest, funds as soon as today.',
  feesAndCommissionsSpecification: 'Flat fee: $2.99 + 2% of advance amount. No interest. No late fees.',
  provider: { '@type': 'Organization', name: 'Flash Cash (demo)' },
};

const TRUST_ITEMS = [
  { icon: '🛡', text: 'No hard credit pull' },
  { icon: '⚡', text: 'Funds as soon as today' },
  { icon: '🔒', text: 'Bank-level encryption' },
];

const STEPS = [
  { n: '1', title: 'Tell us what you need', text: 'Pick an amount from $50–$500 and a repayment date that matches your payday.' },
  { n: '2', title: 'Verify it’s you', text: 'Basic info plus quick email and phone verification. Soft credit check only.' },
  { n: '3', title: 'Link your bank', text: 'Connect your checking account securely — we see a token, never your login.' },
  { n: '4', title: 'Get funded', text: 'Instant to your debit card, or free next-day to your bank account.' },
];

export default function Landing() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 text-center sm:pt-24">
          <div className="flex justify-center"><SocialProof /></div>
          <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">
            Instant cash advance —{' '}
            <span className="bg-gold-gradient bg-clip-text text-transparent">up to $500</span> in minutes
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            A same-day cash advance app with no credit check surprises: soft inquiry only, one flat fee, zero
            interest. Built for the week before payday.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/apply" className="fc-btn-primary px-8 py-4 text-lg shadow-glow">Get Started →</Link>
            <a href="#calculator" className="fc-btn-secondary px-8 py-4 text-lg">See the real cost</a>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {TRUST_ITEMS.map((t) => (
              <span key={t.text} className="fc-chip !text-sm">
                <span aria-hidden>{t.icon}</span> {t.text}
              </span>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-md text-xs text-muted/80">
            Cost disclosure: a $250 advance repaid in 14 days costs $7.99 — an equivalent APR of 83.3%. Shown
            here with the same prominence as everything else, because that’s how it should be.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-center font-display text-2xl font-semibold sm:text-3xl">
          Four steps, about three minutes
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="fc-card p-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-gradient font-display text-lg font-bold text-[#221602]">
                {s.n}
              </span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section id="calculator" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14" aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-center font-display text-2xl font-semibold sm:text-3xl">
          Know before you borrow
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-muted">
          Free tools — use them even if you never apply.
        </p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <AdvanceCalculator />
          <AprComparison />
          <BudgetWidget />
          <EligibilityChecker />
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14">
        <FaqAccordion />
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="fc-card flex flex-col items-center gap-5 p-8 text-center sm:p-12">
          <LogoMark size={56} />
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">Payday is closer than it feels.</h2>
          <p className="max-w-md text-muted">Bridge the gap with one flat fee — and see every cent of it before you commit.</p>
          <Link to="/apply" className="fc-btn-primary px-8 py-4 text-lg">Get Started →</Link>
        </div>
      </section>
    </div>
  );
}
