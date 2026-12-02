-- Mario 3.0: run once on the existing database before deploying the Worker (additive only; nothing is changed or deleted):
--   npx wrangler d1 execute mk-leads --remote --file=migrations/0003-mario-3.sql
-- Until it runs, the Worker still answers: the brakes fall back to each instance's memory and the health view is empty.
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS counters_until ON counters (until);
CREATE TABLE IF NOT EXISTS provider_state (name TEXT PRIMARY KEY, until INTEGER NOT NULL, kind TEXT, fails INTEGER NOT NULL DEFAULT 0, at INTEGER);
CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, name));
