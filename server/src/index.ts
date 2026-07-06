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
