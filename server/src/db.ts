import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, 'flashcash.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// SQLite stand-in for the Postgres schema in the product outline.
// Card PANs and raw bank credentials never appear here — only mock tokens.
db.exec(`
CREATE TABLE IF NOT EXISTS applications (
  application_id       TEXT PRIMARY KEY,
  status               TEXT NOT NULL DEFAULT 'started',
  loan_purpose         TEXT,
  requested_amount     REAL,
  repay_date           TEXT,
  full_name            TEXT,
  date_of_birth        TEXT,
  address_line1        TEXT,
  address_line2        TEXT,
  city                 TEXT,
  state                TEXT,
  zip                  TEXT,
  email                TEXT,
  email_verified       INTEGER NOT NULL DEFAULT 0,
  phone                TEXT,
  phone_verified       INTEGER NOT NULL DEFAULT 0,
  ssn_last4            TEXT,
  credit_score         INTEGER,
  plaid_item_id        TEXT,
  bank_name            TEXT,
  account_mask         TEXT,
  card_processor_token TEXT,
  card_brand           TEXT,
  card_last4           TEXT,
  autopay_enabled      INTEGER NOT NULL DEFAULT 1,
  submitted_at         TEXT,
  approved_at          TEXT,
  funded_at            TEXT,
  created_at           TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at           TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS applicant_pii_vault (
  application_id TEXT PRIMARY KEY REFERENCES applications(application_id),
  ssn_encrypted  BLOB NOT NULL,
  key_id         TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS application_audit_log (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id TEXT REFERENCES applications(application_id),
  step           TEXT,
  actor          TEXT NOT NULL,
  action         TEXT NOT NULL,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS marketing_events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor      TEXT,
  event        TEXT NOT NULL,
  variant      TEXT,
  path         TEXT,
  utm_source   TEXT,
  utm_medium   TEXT,
  utm_campaign TEXT,
  props        TEXT,               -- JSON blob of event-specific fields
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id TEXT NOT NULL,
  channel        TEXT NOT NULL,      -- 'email' | 'phone'
  destination    TEXT NOT NULL,
  code           TEXT NOT NULL,
  expires_at     TEXT NOT NULL,
  consumed       INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

export function audit(applicationId: string | null, step: string | null, actor: string, action: string) {
  db.prepare(
    'INSERT INTO application_audit_log (application_id, step, actor, action) VALUES (?, ?, ?, ?)'
  ).run(applicationId, step, actor, action);
}

export function touch(applicationId: string) {
  db.prepare("UPDATE applications SET updated_at = datetime('now') WHERE application_id = ?").run(applicationId);
}
