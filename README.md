# ⚡ Flash Cash — demo cash-advance fintech app

A portfolio/demo **earned-wage-access style cash advance** web app. The full product flow works
end-to-end — landing page → 4-step application → decisioning → funded dashboard — with **every
external integration simulated**. No real API keys, no real money, no real financial data.

> **This is not a real financial product.** Plaid, Stripe/Marqeta, Twilio/SendGrid, and the credit
> bureau are all replaced by realistic mocks so the experience can be demoed safely.

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| Wizard state | Zustand (persisted) |
| Forms | React Hook Form + Zod (per-step schemas) |
| Backend | Node/Express (TypeScript) |
| Database | SQLite via better-sqlite3 (stand-in for Postgres) |
| Layout | Monorepo: `/client` + `/server` npm workspaces |

## Run it

```bash
npm install
npm run dev        # server on :4000, client on :5173 (proxied /api)
```

Open http://localhost:5173.

**Demo inputs:** any name/address · SSN `123-45-6789` · OTP codes are shown on screen ·
any bank username/password in the simulated Plaid modal · card `4242 4242 4242 4242`, any
future expiry, any CVC.

## What's implemented

**Landing page** — SEO title/meta, `FinancialProduct` + `FAQPage` JSON-LD, trust bar, live
social-proof counter, cash-advance calculator (fee + equal-prominence APR disclosure),
paycheck budget widget, cost-comparison chart (vs payday loan / overdraft), eligibility
pre-checker, FAQ accordion, dark/light theme toggle.

**Application wizard** — skeleton record + UUID v7 issued the moment the wizard opens
(`POST /api/applications/start`), then each step `PATCH`es the same row:

1. **Purpose** — reason, $50–$500 slider, pay-cycle-bounded repayment date
2. **Personal** — legal name, DOB with state age gate (18+, 19+ AL/NE), address with simulated autocomplete
3. **Identity** — SSN masked after save (full SSN → separate AES-256-GCM "vault" table, last-4 elsewhere), email + phone OTP (simulated; code rendered as a fake device notification)
4. **Bank & card** — simulated Plaid Link modal (institution → credentials → account picker), simulated soft credit pull (deterministic score), debit-card tokenization with Luhn validation (PAN validated in memory, never stored)

**Dashboard** — live status tracker (Started → Verifying → Approved → Funded, timed
decisioning simulation), repayment schedule with auto-pay toggle, build-credit module,
simulated push/SMS notification feed.

**Server** — Express + SQLite with `applications`, `applicant_pii_vault` (encrypted),
`application_audit_log` (immutable trail of every touch), `otp_codes`, and
`marketing_events` tables; rate limiting on write endpoints; mock routers for
Plaid/cards/credit/OTP under `/api/mock/*`.

**Visual FX layer** — animated hero backdrop (drifting gold aurora, counter-rotating
guilloche rosettes, floating currency glyphs), holographic 3D-tilt "advance card" prop,
gold-foil shimmer text and button sheen, live funding ticker tape, count-up stats band,
glassmorphism panels with gradient edges, scroll-reveal sections, and full
`prefers-reduced-motion` support.

**Advanced SEO** — per-route title/description/canonical/OG/Twitter meta (no helmet
dependency), `FinancialProduct` + `Organization` + `FAQPage` + `BreadcrumbList` JSON-LD,
51 indexable geo landing pages at `/cash-advance/[state]` (state-regulated availability,
age floors, max amounts, internal-link hub + footer links), `robots.txt`, `sitemap.xml`
(53 URLs), and a PWA `site.webmanifest`.

**Conversion/marketing layer** — first-party funnel analytics (`/api/track` +
`marketing_events`: UTM capture, anonymous visitor id, events from page view → step views
→ submit; rollup at `/api/track/summary`), sticky 50/50 headline A/B test (speed vs cost
framing), same-day-cutoff countdown chip, exit-intent recovery modal, abandoned-application
resume banner, simulated social-proof funding toasts and ticker (labeled as demo), mobile
sticky CTA, and per-step "time left" nudges in the wizard.

## Brand

Dark mode: deep navy `#0B1220`, amber/gold accent `#D4A537` (gradient `#F3D27A → #9C6B1F`),
emerald `#1FAA6E`. Light mode: warm ivory `#F7F4EE`, bronze `#9C6B1F`, emerald `#158F5C`.
Fraunces display / Inter body. Film-grain + guilloche currency texture at ~4% opacity.
Logo: gold coin-with-lightning-bolt mark on a navy rounded-square plate (`client/public/flash-cash-logo.svg`).
