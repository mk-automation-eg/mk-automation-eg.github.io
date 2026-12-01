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
