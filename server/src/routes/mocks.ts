import { Router } from 'express';
import crypto from 'node:crypto';
import { db, audit, touch } from '../db.js';

// Every endpoint in this router is a SIMULATION. Nothing here talks to Plaid,
// Stripe, Twilio, or a credit bureau — it exists so the demo flow works
// end-to-end without real keys or real financial data.
export const mocks = Router();

/* ---------------------------------- OTP ---------------------------------- */
// Simulated Twilio Verify / SendGrid. The code is RETURNED to the client and
// shown on screen — obviously never do this outside a demo.

mocks.post('/otp/send', (req, res) => {
  const { applicationId, channel, destination } = req.body ?? {};
  if (!applicationId || !['email', 'phone'].includes(channel) || !destination) {
    return res.status(400).json({ error: 'applicationId, channel (email|phone), destination required' });
  }
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  db.prepare('UPDATE otp_codes SET consumed=1 WHERE application_id=? AND channel=? AND consumed=0').run(
    applicationId,
    channel
  );
  db.prepare(
    "INSERT INTO otp_codes (application_id, channel, destination, code, expires_at) VALUES (?, ?, ?, ?, datetime('now', '+10 minutes'))"
  ).run(applicationId, channel, destination, code);
  audit(applicationId, '3', 'system', `otp:send:${channel}`);
  res.json({
    sent: true,
    channel,
    destination,
    // Demo-only: surfaced so the UI can render a fake SMS/email notification.
    demoCode: code,
    expiresInSeconds: 600,
  });
});

mocks.post('/otp/verify', (req, res) => {
  const { applicationId, channel, code } = req.body ?? {};
  if (!applicationId || !['email', 'phone'].includes(channel) || !code) {
    return res.status(400).json({ error: 'applicationId, channel, code required' });
  }
  const row = db
    .prepare(
      "SELECT id FROM otp_codes WHERE application_id=? AND channel=? AND code=? AND consumed=0 AND expires_at > datetime('now') ORDER BY id DESC LIMIT 1"
    )
    .get(applicationId, channel, String(code)) as { id: number } | undefined;
  if (!row) return res.status(422).json({ verified: false, error: 'Invalid or expired code' });
  db.prepare('UPDATE otp_codes SET consumed=1 WHERE id=?').run(row.id);
  const column = channel === 'email' ? 'email_verified' : 'phone_verified';
  db.prepare(`UPDATE applications SET ${column}=1 WHERE application_id=?`).run(applicationId);
  touch(applicationId);
  audit(applicationId, '3', 'system', `otp:verified:${channel}`);
  res.json({ verified: true, channel });
});

/* --------------------------------- Plaid --------------------------------- */
// Simulated Plaid Link: fixed institution list, fake credentials accepted,
// deterministic accounts. Returns an item token reference — never raw
// account/routing numbers.

const INSTITUTIONS = [
  { id: 'ins_mock_chase', name: 'Chase', color: '#117ACA' },
  { id: 'ins_mock_boa', name: 'Bank of America', color: '#E31837' },
  { id: 'ins_mock_wells', name: 'Wells Fargo', color: '#D71E28' },
  { id: 'ins_mock_citi', name: 'Citi', color: '#056DAE' },
  { id: 'ins_mock_usbank', name: 'U.S. Bank', color: '#0C2074' },
  { id: 'ins_mock_capone', name: 'Capital One', color: '#004977' },
  { id: 'ins_mock_chime', name: 'Chime', color: '#1EC677' },
  { id: 'ins_mock_ally', name: 'Ally Bank', color: '#650360' },
];

mocks.get('/plaid/institutions', (_req, res) => {
  res.json({ institutions: INSTITUTIONS });
});

mocks.post('/plaid/connect', (req, res) => {
  const { applicationId, institutionId, username } = req.body ?? {};
  const institution = INSTITUTIONS.find((i) => i.id === institutionId);
  if (!applicationId || !institution || !username) {
    return res.status(400).json({ error: 'applicationId, institutionId, username required' });
  }
  const seed = crypto.createHash('sha256').update(`${applicationId}:${institutionId}:${username}`).digest();
  const mask = (offset: number) => String(1000 + (seed.readUInt16BE(offset) % 9000));
  const balance = (offset: number, base: number, range: number) =>
    Math.round((base + (seed.readUInt16BE(offset) % range) + seed[offset + 2]! / 100) * 100) / 100;
  const plaidItemId = `item_mock_${seed.toString('hex').slice(0, 16)}`;
  audit(applicationId, '4', 'system', `plaid:link:${institution.name}`);
  res.json({
    plaidItemId,
    institution: { id: institution.id, name: institution.name },
    accounts: [
      {
        accountId: `acc_mock_${seed.toString('hex').slice(16, 28)}`,
        name: `${institution.name} Checking`,
        subtype: 'checking',
        mask: mask(0),
        availableBalance: balance(2, 180, 2400),
      },
      {
        accountId: `acc_mock_${seed.toString('hex').slice(28, 40)}`,
        name: `${institution.name} Savings`,
        subtype: 'savings',
        mask: mask(4),
        availableBalance: balance(6, 40, 5200),
      },
    ],
  });
});

/* ------------------------------ Card tokenizer ---------------------------- */
// Simulated Stripe/Marqeta tokenization. Luhn-validates, detects brand,
// returns a token — the PAN is validated in memory and never persisted.

function luhnValid(pan: string): boolean {
  let sum = 0;
  let dbl = false;
  for (let i = pan.length - 1; i >= 0; i--) {
    let d = pan.charCodeAt(i) - 48;
    if (d < 0 || d > 9) return false;
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function detectBrand(pan: string): string {
  if (/^4/.test(pan)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(pan)) return 'Mastercard';
  if (/^3[47]/.test(pan)) return 'Amex';
  if (/^6(011|5)/.test(pan)) return 'Discover';
  return 'Card';
}

mocks.post('/cards/tokenize', (req, res) => {
  const { number, expMonth, expYear, cvc } = req.body ?? {};
  const pan = String(number ?? '').replace(/[\s-]/g, '');
  if (pan.length < 13 || pan.length > 19 || !luhnValid(pan)) {
    return res.status(422).json({ error: 'Card number failed validation (Luhn check)' });
  }
  const month = Number(expMonth);
  const year = Number(expYear);
  const fullYear = year < 100 ? 2000 + year : year;
  const now = new Date();
  if (!(month >= 1 && month <= 12) || fullYear < now.getFullYear() ||
      (fullYear === now.getFullYear() && month < now.getMonth() + 1)) {
    return res.status(422).json({ error: 'Card is expired or expiration is invalid' });
  }
  if (!/^\d{3,4}$/.test(String(cvc ?? ''))) {
    return res.status(422).json({ error: 'Invalid CVC' });
  }
  res.json({
    token: `tok_mock_${crypto.randomBytes(10).toString('hex')}`,
    brand: detectBrand(pan),
    last4: pan.slice(-4),
    // Reminder rendered in the demo UI:
    note: 'Simulated tokenization — card number was validated in memory and discarded.',
  });
});

/* ------------------------------- Credit pull ------------------------------ */
// Simulated soft-inquiry bureau (Array / Experian Connect). Deterministic
// score derived from the applicant's name + DOB so repeat pulls agree.

mocks.post('/credit/soft-pull', (req, res) => {
  const { applicationId } = req.body ?? {};
  const app = db
    .prepare('SELECT full_name, date_of_birth FROM applications WHERE application_id=?')
    .get(applicationId ?? '') as { full_name?: string; date_of_birth?: string } | undefined;
  if (!app?.full_name || !app?.date_of_birth) {
    return res.status(409).json({ error: 'Complete personal info (Step 2) before the credit check' });
  }
  const seed = crypto.createHash('sha256').update(`${app.full_name}|${app.date_of_birth}`).digest();
  const score = 560 + (seed.readUInt16BE(0) % 241); // 560–800
  const band = score >= 740 ? 'Excellent' : score >= 670 ? 'Good' : score >= 600 ? 'Fair' : 'Building';
  audit(applicationId, '4', 'system', `credit:soft-pull:${score}`);
  res.json({ score, band, bureau: 'MockBureau (simulated soft inquiry — no impact to credit)' });
});
