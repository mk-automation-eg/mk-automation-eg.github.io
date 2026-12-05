-- Leads from the website's contact form (and forms prefilled by Mario). Create once with:
--   npx wrangler d1 execute mk-leads --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('form', 'mario')),
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  need TEXT,
  message TEXT,
  details TEXT,
  page TEXT,
  lang TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'proposal', 'won', 'lost')),
  note TEXT
);
CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS leads_status ON leads (status);

-- Mario's conversations: one row per question and answer, deleted after 90 days (see the privacy page)
CREATE TABLE IF NOT EXISTS chat_turns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conv TEXT NOT NULL,
  at TEXT NOT NULL,
  lang TEXT,
  page TEXT,
  voice INTEGER NOT NULL DEFAULT 0,
  question TEXT NOT NULL,
  answer TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS chat_turns_conv ON chat_turns (conv, at);
CREATE INDEX IF NOT EXISTS chat_turns_at ON chat_turns (at);

-- wrong admin passwords per address, to lock out guessing (rows older than 15 minutes are deleted)
CREATE TABLE IF NOT EXISTS login_fails (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_fails_ip ON login_fails (ip, at);

-- Mario's knowledge search (worker/rag.js): the meaning of each knowledge-base record as numbers, one set per
-- knowledge-base version. The Worker creates and fills it by itself the first time a new version answers.
CREATE TABLE IF NOT EXISTS kb_index (hash TEXT, part INTEGER, dim INTEGER, data TEXT, at TEXT, PRIMARY KEY (hash, part));

-- Mario 3.0 and 3.1 (limits.js, leads.js). The same statements are in migrations/0003-mario-3.sql for the existing database.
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

-- Sales Intelligence Center (intel.js). The same statements are in migrations/0004-sales-intel.sql for the existing database.
CREATE TABLE IF NOT EXISTS lead_intel (lead_id INTEGER PRIMARY KEY, facts TEXT NOT NULL, updated_by TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lead_activity (id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, key TEXT NOT NULL, at TEXT NOT NULL, actor TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('note', 'call', 'whatsapp', 'email', 'meeting', 'outcome')), text TEXT NOT NULL, UNIQUE (lead_id, key));
CREATE INDEX IF NOT EXISTS lead_activity_lead ON lead_activity (lead_id, at);
CREATE TABLE IF NOT EXISTS lead_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, at TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, field TEXT, before TEXT, after TEXT);
CREATE INDEX IF NOT EXISTS lead_audit_lead ON lead_audit (lead_id, at);
CREATE INDEX IF NOT EXISTS lead_progress_stage ON lead_progress (stage);
CREATE INDEX IF NOT EXISTS lead_progress_next ON lead_progress (next_at);
INSERT OR IGNORE INTO schema_migrations (name, at) VALUES ('0004-sales-intel', datetime('now'));
