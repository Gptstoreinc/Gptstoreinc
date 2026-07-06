import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { applications } from './routes/applications.js';
import { mocks } from './routes/mocks.js';
import { db } from './db.js';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Simple in-memory rate limit on write endpoints (the outline calls for
// rate limiting + bot protection on form endpoints).
const hits = new Map<string, { count: number; reset: number }>();
app.use('/api', (req, res, next) => {
  if (req.method === 'GET') return next();
  const key = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.reset) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    return next();
  }
  entry.count += 1;
  if (entry.count > 120) return res.status(429).json({ error: 'Too many requests, slow down.' });
  next();
});

app.use('/api/applications', applications);
app.use('/api/mock', mocks);

// Social-proof aggregate — a seeded base plus real funded rows. Never
// exposes individual applicant data.
app.get('/api/stats/funded-week', (_req, res) => {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM applications WHERE funded_at IS NOT NULL AND funded_at > datetime('now', '-7 days')")
    .get() as { n: number };
  const dayOfYear = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 0)) / 86_400_000);
  res.json({ fundedThisWeek: 1187 + (dayOfYear % 97) + row.n });
});

// First-party funnel analytics sink (UTM attribution + A/B variant + event).
// Nothing personal is accepted — just the anonymous visitor token the client
// minted for itself.
app.post('/api/track', (req, res) => {
  const { event, visitor, variant, path: pagePath, utm, props } = req.body ?? {};
  if (!event || typeof event !== 'string') return res.status(400).json({ error: 'event required' });
  db.prepare(
    'INSERT INTO marketing_events (visitor, event, variant, path, utm_source, utm_medium, utm_campaign, props) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    String(visitor ?? '').slice(0, 64) || null,
    event.slice(0, 64),
    String(variant ?? '').slice(0, 32) || null,
    String(pagePath ?? '').slice(0, 256) || null,
    utm?.source?.slice(0, 80) ?? null,
    utm?.medium?.slice(0, 80) ?? null,
    utm?.campaign?.slice(0, 80) ?? null,
    props ? JSON.stringify(props).slice(0, 2000) : null
  );
  res.status(204).end();
});

// Simple funnel rollup for the demo: events by name + variant.
app.get('/api/track/summary', (_req, res) => {
  const rows = db
    .prepare('SELECT event, variant, COUNT(*) AS n FROM marketing_events GROUP BY event, variant ORDER BY n DESC')
    .all();
  res.json({ funnel: rows });
});

// Aggregate landing-page stats band (seeded demo numbers + real funded rows).
app.get('/api/stats/landing', (_req, res) => {
  const funded = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(requested_amount),0) AS amt FROM applications WHERE funded_at IS NOT NULL').get() as { n: number; amt: number };
  res.json({
    totalAdvanced: 4_812_350 + funded.amt,
    members: 23_400 + funded.n,
    avgMinutesToFund: 4,
    rating: 4.8,
  });
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'flash-cash-server', mode: 'demo' }));

// Serve the built client in production mode, with SPA fallback.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Flash Cash demo server listening on http://localhost:${PORT}`);
});
