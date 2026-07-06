import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdvanceCalculator from '../components/widgets/AdvanceCalculator';
import BudgetWidget from '../components/widgets/BudgetWidget';
import AprComparison from '../components/widgets/AprComparison';
import EligibilityChecker from '../components/widgets/EligibilityChecker';
import FaqAccordion from '../components/widgets/FaqAccordion';
import SocialProof from '../components/widgets/SocialProof';
import Testimonials from '../components/widgets/Testimonials';
import HeroBackdrop from '../components/fx/HeroBackdrop';
import AdvanceCard from '../components/fx/AdvanceCard';
import Reveal from '../components/fx/Reveal';
import CountUp from '../components/fx/CountUp';
import FundingTicker from '../components/marketing/FundingTicker';
import CutoffCountdown from '../components/marketing/CutoffCountdown';
import Seo from '../components/Seo';
import { api } from '../lib/api';
import { headlineVariant, track } from '../lib/track';
import { STATES } from '../data/states';

const productJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FinancialProduct',
  name: 'Flash Cash Instant Cash Advance',
  description:
    'Cash advance up to $500 with no hard credit pull. Flat fee of $2.99 + 2%, no interest, funds as soon as today.',
  feesAndCommissionsSpecification: 'Flat fee: $2.99 + 2% of advance amount. No interest. No late fees.',
  provider: { '@type': 'Organization', name: 'Flash Cash (demo)' },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Flash Cash (demo)',
  url: 'https://flashcash.example',
  logo: 'https://flashcash.example/flash-cash-logo.svg',
  slogan: 'Cash advances, instantly',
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

interface LandingStats { totalAdvanced: number; members: number; avgMinutesToFund: number; rating: number }

export default function Landing() {
  const variant = headlineVariant();
  const [stats, setStats] = useState<LandingStats | null>(null);

  useEffect(() => {
    track('page_view', { page: 'landing' });
    api.get<LandingStats>('/api/stats/landing').then(setStats).catch(() => {});
  }, []);

  const ctaClick = (placement: string) => () => track('cta_click', { placement });

  return (
    <div>
      <Seo
        title="Cash Advance Online – Get Up to $500 in Minutes | Flash Cash"
        description="Instant cash advance up to $500 with no hard credit pull. Same-day funding, one flat fee, zero interest. Free calculator shows the full cost before you apply."
        path="/"
        jsonLd={[productJsonLd, orgJsonLd]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <HeroBackdrop />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
          <div className="text-center lg:text-left">
            <div className="flex justify-center lg:justify-start"><SocialProof /></div>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight sm:text-6xl">
              {variant === 'speed' ? (
                <>Instant cash advance — <span className="fc-foil">up to $500</span> in minutes</>
              ) : (
                <><span className="fc-foil">$7.99 flat</span> beats a $35 overdraft — every time</>
              )}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-muted lg:mx-0">
              {variant === 'speed'
                ? 'A same-day cash advance app with no credit check surprises: soft inquiry only, one flat fee, zero interest. Built for the week before payday.'
                : 'Get up to $500 before payday for one small flat fee. No interest, no hard credit pull, no late fees — and you see the full cost before you commit.'}
            </p>
            <div className="mt-6 flex justify-center lg:justify-start"><CutoffCountdown /></div>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link to="/apply" onClick={ctaClick('hero')} className="fc-btn-primary px-8 py-4 text-lg shadow-glow">
                Get Started →
              </Link>
              <a href="#calculator" onClick={ctaClick('hero_secondary')} className="fc-btn-secondary px-8 py-4 text-lg">
                See the real cost
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {TRUST_ITEMS.map((t) => (
                <span key={t.text} className="fc-chip !text-sm">
                  <span aria-hidden>{t.icon}</span> {t.text}
                </span>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-md text-xs text-muted/80 lg:mx-0">
              Cost disclosure: a $250 advance repaid in 14 days costs $7.99 — an equivalent APR of 83.3%. Shown
              with the same prominence as everything else, because that’s how it should be.
            </p>
          </div>
          <Reveal delay={150} className="hidden sm:block">
            <AdvanceCard amount={500} />
          </Reveal>
        </div>
      </section>

      {/* Live funding tape */}
      <FundingTicker />

      {/* Stats band */}
      <section className="mx-auto max-w-6xl px-4 py-12" aria-label="Flash Cash by the numbers (demo figures)">
        <Reveal>
          <div className="fc-glass grid grid-cols-2 gap-6 p-6 text-center sm:p-8 lg:grid-cols-4">
            <div>
              <p className="fc-foil font-display text-3xl font-bold sm:text-4xl">
                $<CountUp value={stats?.totalAdvanced ?? 4_812_350} />
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted">advanced to members</p>
            </div>
            <div>
              <p className="fc-foil font-display text-3xl font-bold sm:text-4xl">
                <CountUp value={stats?.members ?? 23_400} />
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted">members</p>
            </div>
            <div>
              <p className="fc-foil font-display text-3xl font-bold sm:text-4xl">
                ~<CountUp value={stats?.avgMinutesToFund ?? 4} /> min
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted">avg time to funds</p>
            </div>
            <div>
              <p className="fc-foil font-display text-3xl font-bold sm:text-4xl">
                <CountUp value={stats?.rating ?? 4.8} format={(n) => n.toFixed(1)} /> ★
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted">member rating (demo)</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="how-heading">
        <Reveal>
          <h2 id="how-heading" className="text-center font-display text-2xl font-semibold sm:text-3xl">
            Four steps, about three minutes
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 100}>
              <div className="fc-card h-full p-5 transition hover:shadow-glow">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-gradient font-display text-lg font-bold text-[#221602]">
                  {s.n}
                </span>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section id="calculator" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12" aria-labelledby="tools-heading">
        <Reveal>
          <h2 id="tools-heading" className="text-center font-display text-2xl font-semibold sm:text-3xl">
            Know before you borrow
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-muted">
            Free tools — use them even if you never apply.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Reveal><AdvanceCalculator /></Reveal>
          <Reveal delay={100}><AprComparison /></Reveal>
          <Reveal><BudgetWidget /></Reveal>
          <Reveal delay={100}><EligibilityChecker /></Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-12">
        <Reveal><FaqAccordion /></Reveal>
      </section>

      {/* State directory — internal-link hub for the geo pages */}
      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="states-heading">
        <Reveal>
          <h2 id="states-heading" className="font-display text-xl font-semibold">Cash advance in your state</h2>
          <p className="mt-1 text-sm text-muted">
            Advance products are regulated state-by-state — find yours for local limits and availability.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {STATES.map((s) => (
              <Link key={s.abbr} to={`/cash-advance/${s.slug}`} className={`fc-chip hover:border-accent/60 ${!s.available ? 'opacity-60' : ''}`}>
                {s.name}{!s.available && ' (soon)'}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Bottom CTA */}
      <section className="relative mx-auto max-w-6xl overflow-hidden px-4 py-10">
        <Reveal>
          <div className="fc-card relative flex flex-col items-center gap-5 overflow-hidden p-8 text-center sm:p-12">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden />
            <AdvanceCard amount={250} />
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Payday is closer than it feels.</h2>
            <p className="max-w-md text-muted">Bridge the gap with one flat fee — and see every cent of it before you commit.</p>
            <Link to="/apply" onClick={ctaClick('bottom')} className="fc-btn-primary px-8 py-4 text-lg">
              Get Started →
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
