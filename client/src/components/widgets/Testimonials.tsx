import Reveal from '../fx/Reveal';

const TESTIMONIALS = [
  {
    name: 'Maya R.',
    city: 'Austin, TX',
    stars: 5,
    text: 'Car died on a Tuesday, paid the mechanic by Wednesday morning. The fee was exactly what the calculator said — no games.',
    amount: '$300 advance',
  },
  {
    name: 'DeShawn W.',
    city: 'Columbus, OH',
    stars: 5,
    text: 'I’ve used the payday places. Never again — this was $7.99 instead of $37, and it didn’t touch my credit.',
    amount: '$250 advance',
  },
  {
    name: 'Priya K.',
    city: 'Phoenix, AZ',
    stars: 4,
    text: 'The whole application really was about three minutes. Autopay took it back on payday and I never thought about it again.',
    amount: '$450 advance',
  },
];

function Stars({ n }: { n: number }) {
  return (
    <span className="text-accent" aria-label={`${n} out of 5 stars`}>
      {'★'.repeat(n)}
      <span className="text-edge">{'★'.repeat(5 - n)}</span>
    </span>
  );
}

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="testimonials-heading">
      <Reveal>
        <h2 id="testimonials-heading" className="text-center font-display text-2xl font-semibold sm:text-3xl">
          Members who bridged the gap
        </h2>
        <p className="mt-2 text-center text-sm text-muted">
          Illustrative demo testimonials — this portfolio build has no real members.
        </p>
      </Reveal>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={t.name} delay={i * 120}>
            <figure className="fc-glass h-full p-6">
              <Stars n={t.stars} />
              <blockquote className="mt-3 text-sm leading-relaxed text-ink/90">“{t.text}”</blockquote>
              <figcaption className="mt-4 flex items-center justify-between text-sm">
                <span>
                  <strong className="font-semibold">{t.name}</strong>
                  <span className="block text-xs text-muted">{t.city}</span>
                </span>
                <span className="fc-chip">{t.amount}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
