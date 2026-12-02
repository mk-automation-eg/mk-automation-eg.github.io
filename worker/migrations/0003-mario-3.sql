-- Mario 3.0 and 3.1: run once on the existing database before deploying the Worker. Additive only: nothing existing is
-- changed or deleted, and every statement is safe to run again. From the worker folder:
--   npx wrangler d1 execute mk-leads --remote --file=migrations/0003-mario-3.sql
-- Check with: npx wrangler d1 execute mk-leads --remote --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
-- Until it runs, the new Worker pauses AI answers (its brakes cannot be enforced), so run it first.
-- Shared brakes: one counter per visitor hash (never the address), conversation, contact hash or day; deleted after "until"
-- Providers resting after a failure; health counters per day without any conversation text; the sales follow-up of each
-- request (stage, owner, next action, lost reason) with its stage history; and a log of visitor-data deletions that holds
-- counts and the outside copies still to delete, never the deleted personal data.
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS counters_until ON counters (until);
CREATE TABLE IF NOT EXISTS provider_state (name TEXT PRIMARY KEY, until INTEGER NOT NULL, kind TEXT, fails INTEGER NOT NULL DEFAULT 0, at INTEGER);
CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, tin INTEGER NOT NULL DEFAULT 0, tout INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, name));
CREATE TABLE IF NOT EXISTS lead_progress (lead_id INTEGER PRIMARY KEY, stage TEXT NOT NULL, assigned TEXT, next_action TEXT, next_at TEXT, lost_reason TEXT, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lead_history (lead_id INTEGER NOT NULL, at TEXT NOT NULL, stage TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS lead_history_lead ON lead_history (lead_id, at);
CREATE TABLE IF NOT EXISTS deletions (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, leads INTEGER NOT NULL, conversations INTEGER NOT NULL, external TEXT, external_done_at TEXT);
-- which migrations this database has (the first run's time is kept)
CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, at TEXT NOT NULL);
INSERT OR IGNORE INTO schema_migrations (name, at) VALUES ('0003-mario-3', datetime('now'));
