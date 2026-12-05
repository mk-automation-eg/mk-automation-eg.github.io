-- Sales Intelligence Center (worker/intel.js): run once on the existing database before setting SALES_INTEL = "1".
-- Additive only: three new tables and indexes; nothing existing is changed or deleted, and every statement is safe to
-- run again. From the worker folder:
--   npx wrangler d1 execute mk-leads --remote --file=migrations/0004-sales-intel.sql
-- Undo (removes only what this file adds, with the corrections and notes kept in it): migrations/0004-sales-intel.down.sql
-- The team's corrections to a request's summary (JSON of the edited fields only; the rest is read from the request)
CREATE TABLE IF NOT EXISTS lead_intel (lead_id INTEGER PRIMARY KEY, facts TEXT NOT NULL, updated_by TEXT NOT NULL, updated_at TEXT NOT NULL);
-- notes, contact attempts and outcomes; key makes a repeated click one row
CREATE TABLE IF NOT EXISTS lead_activity (id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, key TEXT NOT NULL, at TEXT NOT NULL, actor TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('note', 'call', 'whatsapp', 'email', 'meeting', 'outcome')), text TEXT NOT NULL, UNIQUE (lead_id, key));
CREATE INDEX IF NOT EXISTS lead_activity_lead ON lead_activity (lead_id, at);
-- who changed what on a request, with the value before and after
CREATE TABLE IF NOT EXISTS lead_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, at TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, field TEXT, before TEXT, after TEXT);
CREATE INDEX IF NOT EXISTS lead_audit_lead ON lead_audit (lead_id, at);
-- the dashboard filters by stage and overdue follow-ups
CREATE INDEX IF NOT EXISTS lead_progress_stage ON lead_progress (stage);
CREATE INDEX IF NOT EXISTS lead_progress_next ON lead_progress (next_at);
INSERT OR IGNORE INTO schema_migrations (name, at) VALUES ('0004-sales-intel', datetime('now'));
