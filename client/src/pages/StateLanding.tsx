import { Link, useParams } from 'react-router-dom';
import Seo, { SITE_URL } from '../components/Seo';
import { stateBySlug, STATES } from '../data/states';
import { computeFee, money } from '../lib/fees';
import AdvanceCalculator from '../components/widgets/AdvanceCalculator';
import FaqAccordion from '../components/widgets/FaqAccordion';
import Reveal from '../components/fx/Reveal';
import CutoffCountdown from '../components/marketing/CutoffCountdown';
import { track } from '../lib/track';

// Location-aware landing variant (/cash-advance/[state]) — advance products
// are state-regulated, so each state gets its own indexable page with
// availability, age floor, and max amount, plus breadcrumb structured data.
export default function StateLanding() {
  const { state: slug } = useParams<{ state: string }>();
  const st = slug ? stateBySlug(slug) : undefined;

  if (!st) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold">State not found</h1>
        <p className="mt-3 text-muted">We couldn't find that location. Browse all states below.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {STATES.map((s) => (
            <Link key={s.abbr} to={`/cash-advance/${s.slug}`} className="fc-chip hover:border-accent/60">
              {s.name}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const fee = computeFee(250);
  const title = st.available
    ? `Cash Advance in ${st.name} – Up to $${st.maxAmount} Same Day | Flash Cash`
    : `Cash Advance in ${st.name} – Coming Soon | Flash Cash`;
  const description = st.available
    ? `Get an instant cash advance in ${st.name}: up to $${st.maxAmount} with no hard credit pull, one flat fee (${money(fee)} on $250), funds as soon as today. ${st.minAge}+ only.`
    : `Flash Cash isn't live in ${st.name} yet. See when same-day cash advances launch in ${st.name} and check availability in nearby states.`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Cash Advance by State', item: `${SITE_URL}/cash-advance/${st.slug}` },
        { '@type': 'ListItem', position: 3, name: st.name },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FinancialProduct',
      name: `Flash Cash Instant Cash Advance — ${st.name}`,
      areaServed: { '@type': 'State', name: st.name },
      description,
      feesAndCommissionsSpecification: 'Flat fee: $2.99 + 2% of advance amount. No interest. No late fees.',
      provider: { '@type': 'Organization', name: 'Flash Cash (demo)' },
    },
  ];

  const neighbors = STATES.filter((s) => s.abbr !== st.abbr && s.available).slice(0, 12);

  return (
    <div>
      <Seo title={title} description={description} path={`/cash-advance/${st.slug}`} jsonLd={jsonLd} />

      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14">
        <nav className="text-xs text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-accent">Home</Link> <span aria-hidden>›</span> Cash advance{' '}
          <span aria-hidden>›</span> <span className="text-ink">{st.name}</span>
        </nav>

        <div className="mt-6 grid items-start gap-10 lg:grid-cols-2">
          <div>
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">
              {st.available ? (
                <>Instant cash advance in <span className="fc-foil">{st.name}</span></>
              ) : (
                <>Flash Cash is coming to <span className="fc-foil">{st.name}</span></>
              )}
            </h1>
            {st.available ? (
              <>
                <p className="mt-4 max-w-lg text-lg text-muted">
                  {st.name} residents can get up to <strong className="text-ink">${st.maxAmount}</strong> with a
                  soft credit check only, one flat fee, and zero interest. Funds as soon as today.
                </p>
                <div className="mt-5"><CutoffCountdown /></div>
                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex gap-2"><span className="text-success">✓</span> Available statewide in {st.name} ({st.minAge}+)</li>
                  <li className="flex gap-2"><span className="text-success">✓</span> {money(fee)} flat fee on a $250 advance — disclosed up front, equal prominence</li>
                  <li className="flex gap-2"><span className="text-success">✓</span> No hard credit pull, no interest, no late fees, no tips</li>
                </ul>
                <Link
                  to="/apply"
                  onClick={() => track('cta_click', { placement: 'state_page', state: st.abbr })}
                  className="fc-btn-primary mt-7 px-8 py-4 text-lg shadow-glow"
                >
                  Apply in {st.name} →
                </Link>
              </>
            ) : (
              <>
                <p className="mt-4 max-w-lg text-lg text-muted">
                  Cash advance products are licensed state-by-state, and we're not live in {st.name} yet. We're
                  working with {st.name} regulators to launch — check a nearby state or come back soon.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {neighbors.slice(0, 6).map((s) => (
                    <Link key={s.abbr} to={`/cash-advance/${s.slug}`} className="fc-chip hover:border-accent/60">
                      {s.name} →
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
          {st.available && (
            <Reveal><AdvanceCalculator /></Reveal>
          )}
        </div>
      </section>

      {st.available && (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <FaqAccordion />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="font-display text-xl font-semibold">Cash advance by state</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STATES.map((s) => (
            <Link
              key={s.abbr}
              to={`/cash-advance/${s.slug}`}
              className={`fc-chip hover:border-accent/60 ${s.abbr === st.abbr ? '!border-accent !text-accent' : ''} ${!s.available ? 'opacity-60' : ''}`}
            >
              {s.name}{!s.available && ' (soon)'}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
