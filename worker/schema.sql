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

-- Mario 3.0 (limits.js). The same statements are in migrations/0003-mario-3.sql for the existing database.
-- Shared brakes: one counter per visitor hash (never the address itself), conversation or day; deleted once past "until"
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS counters_until ON counters (until);
-- AI providers resting after a failure, so every Worker instance skips them (circuit breaker)
CREATE TABLE IF NOT EXISTS provider_state (name TEXT PRIMARY KEY, until INTEGER NOT NULL, kind TEXT, fails INTEGER NOT NULL DEFAULT 0, at INTEGER);
-- health counters per day for the admin page: event names only, never conversation text or contact details
CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, name));
