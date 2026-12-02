// Abuse brakes, provider health and the health counters, kept in D1 so every Worker instance sees the same numbers
// (memory is per instance, and the Origin header can be faked, so neither stops a script). The visitor's address is
// never stored: only a hash salted with the day and the RATE_SALT secret, and those rows go after two days.
const MIN = 60000, DAY = 864e5;
export const BRAKES = { perMinute: 8, perDay: 80, perConversation: 40, leadsPerDay: 5, aiPerDay: 1500, evalPerDay: 400 };
const num = (v, d) => (Number(v) > 0 ? Number(v) : d);
// the daily AI budget (AI_DAILY_BUDGET) keeps a flood of requests from spending every free provider quota in one go
export const budgets = (env) => ({ ai: num(env.AI_DAILY_BUDGET, BRAKES.aiPerDay), eval: num(env.EVAL_DAILY_BUDGET, BRAKES.evalPerDay) });

// Mario's conversations are kept this many days (CHAT_RETENTION_DAYS, default 90; the privacy page says 90)
export const retentionDays = (env) => (Number(env.CHAT_RETENTION_DAYS) > 0 ? Number(env.CHAT_RETENTION_DAYS) : 90);

const day = (now) => new Date(now).toISOString().slice(0, 10);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export async function visitorId(env, ip, now) {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.RATE_SALT || 'mk-automation'}|${day(now)}|${ip}`))).slice(0, 24);
}

const UPSERT = 'INSERT INTO counters (k, n, until) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n';
const STATE = 'SELECT name, until, kind, fails FROM provider_state WHERE until > ?';

// adds one to each counter, reads which providers are resting, and says which brake (if any) the request hits.
// checks: [[key, ttlMs, limit, name]]. Every request counts, refused ones too, so retrying in a loop does not help.
export async function take(env, checks, now) {
  const res = await env.DB.batch([
    ...checks.map(([k, ttl]) => env.DB.prepare(UPSERT).bind(k, now + ttl)),
    env.DB.prepare(STATE).bind(now),
    // old counters go now and then, not on every request
    ...(Math.random() < 0.02 ? [env.DB.prepare('DELETE FROM counters WHERE until < ?').bind(now)] : []),
  ]);
  const over = checks.find(([, , limit], i) => (res[i].results[0] || {}).n > limit);
  return { over: over ? over[3] : '', resting: res[checks.length].results || [] };
}

// the brakes on one chat message: per address per minute and per day, per conversation per day, and the whole site's
// daily AI budget; the evaluation suite has its own daily budget instead
export function chatChecks(env, id, conv, now, evaluating) {
  const b = budgets(env), d = day(now);
  if (evaluating) return [[`eval:${d}`, 2 * DAY, b.eval, 'eval-budget']];
  return [
    [`m:${id}:${Math.floor(now / MIN)}`, 2 * MIN, BRAKES.perMinute, 'minute'],
    [`d:${id}:${d}`, 2 * DAY, BRAKES.perDay, 'day'],
    ...(conv ? [[`c:${conv}:${d}`, 2 * DAY, BRAKES.perConversation, 'conversation']] : []),
    [`ai:${d}`, 2 * DAY, b.ai, 'ai-budget'],
  ];
}
export const leadChecks = (id, now) => [[`l:${id}:${day(now)}`, 2 * DAY, BRAKES.leadsPerDay, 'leads']];

// a provider that failed rests in D1 too, so other instances skip it instead of spending a timeout on it
export function rest(env, name, until, kind, fails) {
  return env.DB.prepare('INSERT OR REPLACE INTO provider_state (name, until, kind, fails, at) VALUES (?, ?, ?, ?, ?)').bind(name, until, kind, fails, Date.now()).run();
}

// health counters: event names only (provider, failure kind, latency band), never conversation text or contact details
export function count(env, names, now = Date.now()) {
  if (!env.DB || !names.length) return Promise.resolve();
  const d = day(now);
  return env.DB.batch(names.map((n) => env.DB.prepare('INSERT INTO events (day, name, n) VALUES (?, ?, 1) ON CONFLICT(day, name) DO UPDATE SET n = n + 1').bind(d, String(n).slice(0, 60))))
    .catch(() => console.log('mario: health counters not saved'));
}
export const latencyBand = (ms) => `latency:${ms < 2000 ? '<2s' : ms < 5000 ? '2-5s' : ms < 10000 ? '5-10s' : ms < 20000 ? '10-20s' : '>20s'}`;

// what the admin page's health view shows: the last 14 days of counters and the providers resting now
export async function health(env, now = Date.now()) {
  const [ev, st] = await env.DB.batch([
    env.DB.prepare('SELECT day, name, n FROM events WHERE day >= ? ORDER BY day DESC, name').bind(day(now - 13 * DAY)),
    env.DB.prepare('SELECT name, until, kind, fails FROM provider_state'),
  ]);
  return { now, budgets: budgets(env), events: ev.results || [], providers: st.results || [] };
}
