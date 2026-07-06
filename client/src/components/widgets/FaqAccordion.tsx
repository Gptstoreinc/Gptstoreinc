import { useState } from 'react';

const FAQS = [
  {
    q: 'How fast do I get the money?',
    a: 'With instant transfer to a debit card, funds typically arrive within minutes of approval. Standard ACH to your bank account arrives in 1–3 business days and is always free.',
  },
  {
    q: 'Does applying affect my credit score?',
    a: 'No. We use a soft inquiry to check your credit, which never affects your score. There is no hard credit pull at any point.',
  },
  {
    q: 'What does a cash advance cost?',
    a: 'A flat fee of $2.99 plus 2% of the amount — a $250 advance costs $7.99 total. No interest, no late fees, no tips. Expressed as an APR for a 14-day advance, that is about 83%.',
  },
  {
    q: 'What do I need to qualify?',
    a: 'Regular income, an active checking account you can link, being 18 or older (19 in AL and NE), and a valid SSN or ITIN. Approval is based on income patterns, not your credit score.',
  },
  {
    q: 'How do repayments work?',
    a: 'You choose a repayment date aligned with your next payday. With autopay on, the advance plus fee is withdrawn automatically that day. You can repay early anytime at no extra cost.',
  },
  {
    q: 'Is my information safe?',
    a: 'Bank credentials are entered through a secure linking flow, so we never see your username or password — we only receive a token. Card numbers are tokenized by the processor and never touch our servers. SSNs are stored encrypted in a separate vault.',
  },
];

export default function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <section aria-labelledby="faq-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h2 id="faq-heading" className="font-display text-2xl font-semibold sm:text-3xl">
        Frequently asked questions
      </h2>
      <div className="mt-6 divide-y divide-edge overflow-hidden rounded-2xl border border-edge bg-surface">
        {FAQS.map((f, i) => (
          <div key={f.q}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium transition hover:bg-raised"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
            >
              {f.q}
              <span className={`text-accent transition-transform ${open === i ? 'rotate-45' : ''}`} aria-hidden>
                +
              </span>
            </button>
            {open === i && <p className="fc-rise px-5 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
