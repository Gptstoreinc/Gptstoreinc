import { Router } from 'express';
import { v7 as uuidv7 } from 'uuid';
import { z } from 'zod';
import { db, audit, touch } from '../db.js';
import { encryptPii } from '../crypto.js';

export const applications = Router();

const SAFE_COLUMNS = `application_id, status, loan_purpose, requested_amount, repay_date,
  full_name, date_of_birth, address_line1, address_line2, city, state, zip,
  email, email_verified, phone, phone_verified, ssn_last4, credit_score,
  plaid_item_id, bank_name, account_mask, card_brand, card_last4,
  autopay_enabled, submitted_at, approved_at, funded_at, created_at, updated_at`;

function getApplication(id: string): Record<string, unknown> | undefined {
  return db.prepare(`SELECT ${SAFE_COLUMNS} FROM applications WHERE application_id = ?`).get(id) as
    | Record<string, unknown>
    | undefined;
}

// Simulated decisioning: once submitted, the application advances on a timer —
// verifying for ~8s, approved for ~8s more, then funded.
function advanceLifecycle(app: Record<string, unknown>): Record<string, unknown> {
  if (!app.submitted_at || app.status === 'funded') return app;
  const submitted = new Date(String(app.submitted_at) + 'Z').getTime();
  const elapsed = (Date.now() - submitted) / 1000;
  let next: 'verifying' | 'approved' | 'funded' | null = null;
  if (elapsed >= 16) next = 'funded';
  else if (elapsed >= 8) next = 'approved';
  else next = 'verifying';
  if (next && next !== app.status) {
    const id = String(app.application_id);
    if (next === 'approved' || next === 'funded') {
      db.prepare(
        "UPDATE applications SET status = ?, approved_at = COALESCE(approved_at, datetime('now')) WHERE application_id = ?"
      ).run(next, id);
    }
    if (next === 'funded') {
      db.prepare(
        "UPDATE applications SET funded_at = COALESCE(funded_at, datetime('now')) WHERE application_id = ?"
      ).run(id);
    }
    if (next === 'verifying') {
      db.prepare('UPDATE applications SET status = ? WHERE application_id = ?').run(next, id);
    }
    audit(id, null, 'system', `status:${next}`);
    return getApplication(id)!;
  }
  return app;
}

applications.post('/start', (req, res) => {
  const applicationId = uuidv7();
  db.prepare("INSERT INTO applications (application_id, status) VALUES (?, 'started')").run(applicationId);
  audit(applicationId, null, 'user', 'application:start');
  res.cookie('fc_app_id', applicationId, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
  res.status(201).json({ applicationId });
});

applications.get('/:id', (req, res) => {
  const app = getApplication(req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  res.json(advanceLifecycle(app));
});

const step1Schema = z.object({
  purpose: z.enum(['bills', 'car_repair', 'medical', 'rent', 'groceries', 'other']),
  amount: z.number().min(50).max(500),
  repayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const step2Schema = z.object({
  fullName: z.string().min(2).max(120),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  addressLine1: z.string().min(3).max(160),
  addressLine2: z.string().max(160).optional().default(''),
  city: z.string().min(1).max(80),
  state: z.string().length(2),
  zip: z.string().regex(/^\d{5}$/),
});

const step3Schema = z.object({
  ssn: z.string().regex(/^\d{9}$/),
  email: z.string().email(),
  phone: z.string().regex(/^\d{10}$/),
});

const step4Schema = z.object({
  plaidItemId: z.string().startsWith('item_mock_'),
  bankName: z.string().min(1),
  accountMask: z.string().regex(/^\d{4}$/),
  cardToken: z.string().startsWith('tok_mock_').optional(),
  cardBrand: z.string().optional(),
  cardLast4: z.string().regex(/^\d{4}$/).optional(),
  creditScore: z.number().int().min(300).max(850),
});

applications.patch('/:id/step/:step', (req, res) => {
  const { id } = req.params;
  const step = Number(req.params.step);
  const app = getApplication(id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  if (app.submitted_at) return res.status(409).json({ error: 'Application already submitted' });

  try {
    if (step === 1) {
      const d = step1Schema.parse({ ...req.body, amount: Number(req.body.amount) });
      db.prepare(
        "UPDATE applications SET loan_purpose=?, requested_amount=?, repay_date=?, status='step1' WHERE application_id=?"
      ).run(d.purpose, d.amount, d.repayDate, id);
    } else if (step === 2) {
      const d = step2Schema.parse(req.body);
      // 18+ age gate (19 in AL/NE) — advance products are state-regulated
      const minAge = ['AL', 'NE'].includes(d.state.toUpperCase()) ? 19 : 18;
      const dob = new Date(d.dateOfBirth);
      const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
      if (!(age >= minAge)) {
        return res.status(422).json({ error: `You must be at least ${minAge} in ${d.state.toUpperCase()} to apply.` });
      }
      db.prepare(
        "UPDATE applications SET full_name=?, date_of_birth=?, address_line1=?, address_line2=?, city=?, state=?, zip=?, status='step2' WHERE application_id=?"
      ).run(d.fullName, d.dateOfBirth, d.addressLine1, d.addressLine2, d.city, d.state.toUpperCase(), d.zip, id);
    } else if (step === 3) {
      const d = step3Schema.parse(req.body);
      // Full SSN goes to the encrypted vault only; the main row keeps last-4.
      const { blob, keyId } = encryptPii(d.ssn);
      db.prepare(
        'INSERT INTO applicant_pii_vault (application_id, ssn_encrypted, key_id) VALUES (?, ?, ?) ' +
          'ON CONFLICT(application_id) DO UPDATE SET ssn_encrypted=excluded.ssn_encrypted, key_id=excluded.key_id'
      ).run(id, blob, keyId);
      db.prepare(
        "UPDATE applications SET ssn_last4=?, email=?, phone=?, status='step3' WHERE application_id=?"
      ).run(d.ssn.slice(-4), d.email, d.phone, id);
    } else if (step === 4) {
      const d = step4Schema.parse(req.body);
      db.prepare(
        "UPDATE applications SET plaid_item_id=?, bank_name=?, account_mask=?, card_processor_token=?, card_brand=?, card_last4=?, credit_score=?, status='step4' WHERE application_id=?"
      ).run(d.plaidItemId, d.bankName, d.accountMask, d.cardToken ?? null, d.cardBrand ?? null, d.cardLast4 ?? null, d.creditScore, id);
    } else {
      return res.status(400).json({ error: 'Unknown step' });
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ error: 'Validation failed', issues: err.issues });
    }
    throw err;
  }

  touch(id);
  audit(id, String(step), 'user', `step${step}:save`);
  res.json(getApplication(id));
});

applications.post('/:id/submit', (req, res) => {
  const app = getApplication(req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  if (app.submitted_at) return res.json(advanceLifecycle(app));
  if (app.status !== 'step4') {
    return res.status(409).json({ error: 'Complete all steps before submitting' });
  }
  if (!app.email_verified || !app.phone_verified) {
    return res.status(409).json({ error: 'Verify your email and phone before submitting' });
  }
  db.prepare(
    "UPDATE applications SET status='verifying', submitted_at=datetime('now') WHERE application_id=?"
  ).run(req.params.id);
  touch(req.params.id);
  audit(req.params.id, null, 'user', 'application:submit');
  res.json(getApplication(req.params.id));
});

applications.patch('/:id/autopay', (req, res) => {
  const app = getApplication(req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  const enabled = req.body?.enabled ? 1 : 0;
  db.prepare('UPDATE applications SET autopay_enabled=? WHERE application_id=?').run(enabled, req.params.id);
  audit(req.params.id, null, 'user', `autopay:${enabled ? 'on' : 'off'}`);
  res.json(getApplication(req.params.id));
});

// Flat-fee model shown throughout the demo UI: $2.99 + 2% of principal.
export function computeFee(amount: number): number {
  return Math.round((2.99 + amount * 0.02) * 100) / 100;
}

applications.get('/:id/schedule', (req, res) => {
  const app = getApplication(req.params.id) as
    | { requested_amount?: number; repay_date?: string; autopay_enabled?: number }
    | undefined;
  if (!app) return res.status(404).json({ error: 'Application not found' });
  const amount = Number(app.requested_amount ?? 0);
  const fee = computeFee(amount);
  res.json({
    principal: amount,
    fee,
    total: Math.round((amount + fee) * 100) / 100,
    dueDate: app.repay_date ?? null,
    autopay: Boolean(app.autopay_enabled),
    installments: [
      { label: 'Advance repayment', amount: Math.round((amount + fee) * 100) / 100, due: app.repay_date ?? null },
    ],
  });
});
