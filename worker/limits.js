// Abuse brakes, budgets, provider health and the health counters, kept in D1 so every Worker instance sees the same
// numbers (memory is per instance, and the Origin header can be faked, so neither stops a script).
//
// Every brake is one atomic statement: "add one and return the new count" (an UPSERT with RETURNING), and the request
// is refused when the count passes the limit. There is no read-then-write, so ten requests at the same moment get
// counts 1..10 and only the first eight pass, on any instance.
//
// Operating modes (state.mode), so protection is never claimed when it is not running:
//   NORMAL    D1 answers: global brakes, budgets, provider resting and health counters all work.
//   DEGRADED  D1 failed: the global brakes cannot be enforced, so AI answers pause (Mario says so and offers the form
//             and WhatsApp, which do not need D1). D1 is not retried on every request, only after DEGRADED_RETRY_MS.
//             EMERGENCY_AI_PER_INSTANCE (default 0) may allow a few answers per instance per 10 minutes.
//   RECOVERY  the first D1 call that succeeds after DEGRADED: the outage is written to the health counters once
//             (how long, how many requests were refused), then NORMAL.
//   MISCONFIGURED  production without the D1 binding or a strong RATE_SALT: AI answers pause and the admin page says why.
const MIN = 60000, DAY = 864e5;
export const BRAKES = { perMinute: 8, perDay: 80, perConversation: 40, leadsPerDay: 5, voicePerDay: 40, aiPerDay: 1500, voicePerSiteDay: 300, evalPerDay: 400 };
// own daily caps for the providers whose free allowance is shared or small (estimates, see README): Workers AI text
// shares the 10,000 daily neurons with the meaning search and voice (about 135 neurons per answer), OpenRouter's free
// models allow 50 requests a day. PROVIDER_BUDGETS (JSON, e.g. {"gemini":900}) changes or adds caps.
export const PROVIDER_BUDGETS = { 'workers-ai': 30, openrouter: 45, 'workers-ai-whisper': 60 };
export const DEGRADED_RETRY_MS = 30000;
const num = (v, d) => (Number(v) > 0 ? Number(v) : d);
export const budgets = (env) => ({ ai: num(env.AI_DAILY_BUDGET, BRAKES.aiPerDay), eval: num(env.EVAL_DAILY_BUDGET, BRAKES.evalPerDay), voice: num(env.VOICE_DAILY_BUDGET, BRAKES.voicePerSiteDay) });
export function providerBudget(env, name) {
  let extra = {};
  try { extra = env.PROVIDER_BUDGETS ? JSON.parse(env.PROVIDER_BUDGETS) : {}; } catch { extra = {}; }
  const v = { ...PROVIDER_BUDGETS, ...extra }[name];
  return Number(v) > 0 ? Number(v) : 0;
}

// Mario's conversations are kept this many days (CHAT_RETENTION_DAYS, default 90; the privacy page says 90)
export const retentionDays = (env) => (Number(env.CHAT_RETENTION_DAYS) > 0 ? Number(env.CHAT_RETENTION_DAYS) : 90);

export const day = (now) => new Date(now).toISOString().slice(0, 10);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

// what production needs before the brakes can be trusted; ENVIRONMENT = "production" is set in wrangler.toml, so a
// local run or a test (no ENVIRONMENT) uses a development salt that production never accepts
// staging runs with production's protections, so its tests measure the real behaviour
export const production = (env) => env.ENVIRONMENT === 'production' || env.ENVIRONMENT === 'staging';
export function configProblems(env) {
  if (!production(env)) return [];
  return [!env.DB && 'db-missing', !(typeof env.RATE_SALT === 'string' && env.RATE_SALT.length >= 32) && 'rate-salt-missing'].filter(Boolean);
}

// the visitor's address is never stored: a keyed hash (HMAC-SHA-256 with RATE_SALT) of the day and the address, so a
// row cannot be linked to an address without the secret, nor to the same visitor on another day; rows go after 2 days
const keys = new Map();
async function hmac(secret, text) {
  if (!keys.has(secret)) keys.set(secret, crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']));
  return hex(await crypto.subtle.sign('HMAC', await keys.get(secret), new TextEncoder().encode(text))).slice(0, 32);
}
const salt = (env) => env.RATE_SALT || 'local-development-only';
export const visitorId = (env, ip, now) => hmac(salt(env), `visitor|${day(now)}|${ipKey(ip)}`);
// an IPv6 visitor is keyed on the /64 network: one connection holds a whole /64, so rotating addresses is not a new visitor
export function ipKey(ip) {
  const s = String(ip || '');
  if (!s.includes(':')) return s;
  const [head, tail = ''] = s.toLowerCase().split('::');
  const a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const full = s.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
// a visitor's body read up to max bytes, counted as it streams: a chunked body has no Content-Length to trust.
// Returns the bytes, or null when the body is too large.
export async function readCapped(request, max) {
  if (Number(request.headers.get('content-length') || 0) > max) return null;
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) { reader.cancel().catch(() => {}); return null; }
    parts.push(value);
  }
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.byteLength; }
  return out;
}
export const parseJson = (bytes) => JSON.parse(new TextDecoder().decode(bytes));

// a contact (mobile or email) as a keyed hash, for spotting the same request twice without keeping a second copy of it
export const contactId = (env, contact) => hmac(salt(env), `contact|${contact}`);

// ---- operating mode (per instance; each instance finds its own way back to NORMAL through D1)
export const state = { mode: 'NORMAL', since: 0, retryAt: 0, refused: 0, allowance: [] };
export function resetState() { Object.assign(state, { mode: 'NORMAL', since: 0, retryAt: 0, refused: 0, allowance: [] }); }

const UPSERT = 'INSERT INTO counters (k, n, until) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n';
const STATE = 'SELECT name, until, kind, fails FROM provider_state WHERE until > ?';

// adds one to each counter, reads which providers are resting, and says which brake (if any) the request hits.
// checks: [[key, ttlMs, limit, name]]. Every request counts, refused ones too, so retrying in a loop does not help.
// The batch runs as one transaction in D1.
// The site-wide budgets ("...-budget") count only requests that passed the visitor's own brakes: one address looping
// refused requests must not use up the day for everyone (security review, 4 December 2026).
export async function take(env, checks, now) {
  const started = Date.now();
  const own = checks.filter((c) => !c[3].endsWith('-budget')), shared = checks.filter((c) => c[3].endsWith('-budget'));
  const run = async (list, withState) => {
    const res = await env.DB.batch([...list.map(([k, ttl]) => env.DB.prepare(UPSERT).bind(k, now + ttl)), ...(withState ? [env.DB.prepare(STATE).bind(now)] : [])]);
    return { over: list.find(([, , limit], i) => ((res[i].results || [])[0] || {}).n > limit), resting: withState ? res[list.length].results || [] : [] };
  };
  const first = await run(own.length ? own : shared, true);
  const over = first.over || (own.length && shared.length ? (await run(shared, false)).over : null);
  return { over: over ? over[3] : '', resting: first.resting, ms: Date.now() - started };
}

// the brakes for one request, with the operating mode: '' to go ahead, or the reason to refuse
export async function guardRequest(env, checks, now, { onResting } = {}) {
  const bad = configProblems(env);
  if (bad.length) { state.mode = 'MISCONFIGURED'; return { stop: 'config', problems: bad }; }
  if (!env.DB) return { stop: '' }; // development only (production without D1 is MISCONFIGURED above)
  if (state.mode === 'DEGRADED' && now < state.retryAt) return degraded(env, now);
  try {
    const r = await take(env, checks, now);
    if (onResting) onResting(r.resting);
    let recovered = null;
    if (state.mode === 'DEGRADED') {
      // RECOVERY: D1 answers again; the outage goes to the health counters once, then NORMAL
      state.mode = 'RECOVERY';
      recovered = { name: 'd1:recovered', n: 1, ms: now - state.since, refused: state.refused };
      state.refused = 0;
    }
    state.mode = 'NORMAL';
    return { stop: r.over, d1ms: r.ms, recovered };
  } catch (e) {
    console.log('mario: D1 brakes failed, AI answers pause (DEGRADED)');
    if (state.mode !== 'DEGRADED') state.since = now;
    state.mode = 'DEGRADED';
    state.retryAt = now + DEGRADED_RETRY_MS;
    return degraded(env, now);
  }
}
function degraded(env, now) {
  state.refused++;
  const per10 = Number(env.EMERGENCY_AI_PER_INSTANCE) > 0 ? Number(env.EMERGENCY_AI_PER_INSTANCE) : 0;
  state.allowance = state.allowance.filter((t) => now - t < 10 * MIN);
  if (state.allowance.length < per10) { state.allowance.push(now); state.refused--; return { stop: '', emergency: true }; }
  return { stop: 'degraded' };
}

// the brakes on one chat message: per address per minute and per day, per conversation per day, and the whole site's
// daily AI budget; a voice message has its own daily caps; the evaluation suite has its own daily budget instead
export function chatChecks(env, id, conv, now, evaluating, voice = false) {
  const b = budgets(env), d = day(now);
  if (evaluating) return [[`eval:${d}`, 2 * DAY, b.eval, 'eval-budget']];
  return [
    [`m:${id}:${Math.floor(now / MIN)}`, 2 * MIN, BRAKES.perMinute, 'minute'],
    [`d:${id}:${d}`, 2 * DAY, BRAKES.perDay, 'day'],
    ...(conv ? [[`c:${conv}:${d}`, 2 * DAY, BRAKES.perConversation, 'conversation']] : []),
    ...(voice
      ? [[`v:${id}:${d}`, 2 * DAY, BRAKES.voicePerDay, 'voice'], [`voice:${d}`, 2 * DAY, b.voice, 'voice-budget']]
      : [[`ai:${d}`, 2 * DAY, b.ai, 'ai-budget']]),
  ];
}
export const leadChecks = (id, now) => [[`l:${id}:${day(now)}`, 2 * DAY, BRAKES.leadsPerDay, 'leads']];

// a provider with its own daily cap: one atomic count per attempt; false when the cap is reached (or D1 is down, so
// the cap cannot be checked)
export async function spend(env, name, now) {
  const cap = providerBudget(env, name);
  if (!cap) return true;
  if (!env.DB) return true;
  try {
    const [r] = await env.DB.batch([env.DB.prepare(UPSERT).bind(`p:${name}:${day(now)}`, now + 2 * DAY)]);
    return ((r.results || [])[0] || {}).n <= cap;
  } catch {
    return false;
  }
}

// a provider that failed rests in D1 too, so other instances skip it instead of spending a timeout on it
export function rest(env, name, until, kind, fails) {
  return env.DB.prepare('INSERT OR REPLACE INTO provider_state (name, until, kind, fails, at) VALUES (?, ?, ?, ?, ?)').bind(name, until, kind, fails, Date.now()).run();
}

// health counters per day: a name (provider, failure kind, latency band...) with a count and, where it applies, the
// tokens in and out and milliseconds; never conversation text, names, contacts or addresses.
// items: 'name' or { name, n, tin, tout, ms }
const EVENT = 'INSERT INTO events (day, name, n, tin, tout, ms) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n, tin = tin + excluded.tin, tout = tout + excluded.tout, ms = ms + excluded.ms';
export function count(env, items, now = Date.now()) {
  if (!env.DB || !items.length) return Promise.resolve();
  const d = day(now);
  return env.DB.batch(items.map((x) => {
    const e = typeof x === 'string' ? { name: x } : x;
    const int = (v) => Math.max(0, Math.round(Number(v) || 0));
    return env.DB.prepare(EVENT).bind(d, String(e.name).slice(0, 60), e.n === undefined ? 1 : int(e.n), int(e.tin), int(e.tout), int(e.ms));
  })).catch(() => console.log('mario: health counters not saved'));
}
// latency bands fine enough to read p50, p95 and p99 from (the upper edge of the band holding that share)
export const BANDS = [1000, 2000, 3000, 5000, 8000, 12000, 20000];
export const latencyBand = (ms) => { const b = BANDS.find((x) => ms < x); return `lat:${b ? '<' + b / 1000 + 's' : '>20s'}`; };

// what the admin page's health view shows: the last 14 days of counters, the providers resting now, this instance's
// operating mode and what is missing from the configuration
export async function health(env, now = Date.now()) {
  // today's attempts per capped provider (spend): a key range on the primary key, so it reads only those rows
  const [ev, st, used] = await env.DB.batch([
    env.DB.prepare('SELECT day, name, n, tin, tout, ms FROM events WHERE day >= ? ORDER BY day DESC, name').bind(day(now - 13 * DAY)),
    env.DB.prepare('SELECT name, until, kind, fails FROM provider_state'),
    env.DB.prepare("SELECT k, n FROM counters WHERE k >= 'p:' AND k < 'p;' AND k LIKE ?").bind(`%:${day(now)}`),
  ]);
  return {
    now, budgets: budgets(env), mode: state.mode, problems: configProblems(env), retention: retentionDays(env),
    providerBudgets: { ...PROVIDER_BUDGETS, ...(() => { try { return env.PROVIDER_BUDGETS ? JSON.parse(env.PROVIDER_BUDGETS) : {}; } catch { return {}; } })() },
    events: ev.results || [], providers: st.results || [],
    quota: ((used && used.results) || []).map((r) => ({ name: r.k.slice(2, -11), n: r.n })),
  };
}

// the daily clean-up (Cron Trigger, see mario.js scheduled): conversations past their retention, requests past
// LEAD_RETENTION_DAYS when the owner sets it, expired brakes, health counters past 90 days, old sign-in failures
export async function cleanUp(env, now = Date.now()) {
  const iso = (days) => new Date(now - days * DAY).toISOString();
  const keepLeads = Number(env.LEAD_RETENTION_DAYS) > 0 ? Number(env.LEAD_RETENTION_DAYS) : 0;
  const res = await env.DB.batch([
    env.DB.prepare('DELETE FROM chat_turns WHERE at < ?').bind(iso(retentionDays(env))),
    env.DB.prepare('DELETE FROM counters WHERE until < ?').bind(now),
    env.DB.prepare('DELETE FROM events WHERE day < ?').bind(day(now - 90 * DAY)),
    env.DB.prepare('DELETE FROM provider_state WHERE until < ?').bind(now - DAY),
    env.DB.prepare('DELETE FROM login_fails WHERE at < ?').bind(now - 15 * MIN),
    ...(keepLeads ? [
      env.DB.prepare('DELETE FROM lead_progress WHERE lead_id IN (SELECT id FROM leads WHERE created_at < ?)').bind(iso(keepLeads)),
      env.DB.prepare('DELETE FROM lead_history WHERE lead_id IN (SELECT id FROM leads WHERE created_at < ?)').bind(iso(keepLeads)),
      env.DB.prepare('DELETE FROM leads WHERE created_at < ?').bind(iso(keepLeads)),
    ] : []),
  ]);
  const changed = (i) => (res[i] && res[i].meta && res[i].meta.changes) || 0;
  // the Sales Intelligence rows of those requests (migration 0004), already orphaned once their request is gone
  if (keepLeads) {
    try { await env.DB.batch(['lead_intel', 'lead_activity', 'lead_audit'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE lead_id NOT IN (SELECT id FROM leads)`))); } catch { /* tables not created */ }
  }
  return { chats: changed(0), counters: changed(1), events: changed(2), leads: keepLeads ? changed(7) : 0 };
}
