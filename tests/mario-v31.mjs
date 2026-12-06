// Mario 3.1 checks against a real SQLite database (node:sqlite, loaded with worker/schema.sql) with every AI provider
// mocked: concurrency of the brakes (requests arriving together, two Worker instances), the operating modes (D1 down,
// recovery, missing production configuration), the migration on the old production schema, redaction of sensitive
// data, the voice path, provider caps and the time budget, retention, deletion, the sales follow-up, and how many D1
// statements one answer costs. SQLite runs each batch as one transaction, as D1 does; it does not prove D1's own
// behaviour under load, which the staging procedure (tests/d1-staging.mjs) measures.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import worker, { cooldown, failures } from '../worker/mario.js';
import { resetState, state, visitorId, day, BRAKES } from '../worker/limits.js';
import { redact, classify } from '../worker/privacy.js';

const failed = [];
const check = (ok, what) => { if (!ok) failed.push(what); };
const SITE = 'https://mk-automation-eg.github.io';
const SCHEMA = readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8');
const MIGRATION = readFileSync(new URL('../worker/migrations/0003-mario-3.sql', import.meta.url), 'utf8');

// D1 on SQLite: each statement and each batch runs after a random pause, so requests really interleave; a batch is one
// transaction. stats counts statements and rows written.
function d1(schema = SCHEMA, { jitter = true } = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  const stats = { statements: 0, writes: 0, fail: 0 };
  const pause = () => new Promise((r) => setTimeout(r, jitter ? Math.random() * 4 : 0));
  const exec = (sql, args) => {
    if (stats.fail > 0) { stats.fail--; throw new Error('D1_ERROR: network connection lost'); }
    stats.statements++;
    if (/^\s*(SELECT)/i.test(sql)) return { results: db.prepare(sql).all(...args) };
    if (/RETURNING/i.test(sql)) { stats.writes++; return { results: db.prepare(sql).all(...args) }; }
    const r = db.prepare(sql).run(...args);
    stats.writes += Number(r.changes);
    return { results: [], meta: { changes: Number(r.changes) } };
  };
  const prepare = (sql) => {
    const st = { args: [], sql };
    st.bind = (...a) => ((st.args = a), st);
    st.all = async () => { await pause(); return exec(sql, st.args); };
    st.run = st.all;
    st.first = async () => { await pause(); return exec(sql, st.args).results[0] ?? null; };
    return st;
  };
  return {
    db, stats, prepare,
    async batch(list) {
      await pause();
      if (stats.fail > 0) { stats.fail--; throw new Error('D1_ERROR: network connection lost'); }
      db.exec('BEGIN');
      try { const out = list.map((s) => exec(s.sql, s.args)); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}
const rows = (DB, sql) => DB.db.prepare(sql).all();

let calls = [], bodies = [];
const answer = (text, usage) => new Response(JSON.stringify({ choices: [{ message: { content: text } }], ...(usage ? { usage } : {}) }), { status: 200 });
const provider = (plan) => async (url, init) => {
  const body = JSON.parse(init.body);
  calls.push(body.model); bodies.push(body);
  return plan(body.model, init);
};
const fresh = () => { cooldown.clear(); failures.clear(); resetState(); calls = []; bodies = []; };
const env = (extra = {}) => ({ ALLOWED_ORIGINS: SITE, GROQ_API_KEY: 'test-groq', OPENROUTER_API_KEY: 'test-or', RATE_SALT: 'x'.repeat(40), ...extra });
let n = 0;
const chat = (content, { ip, conv, history = [], headers = {} } = {}) => new Request('https://mario.test/chat', {
  method: 'POST',
  headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': ip || `10.31.${Math.floor(++n / 250)}.${n % 250}`, ...headers },
  body: JSON.stringify({ v: 2, lang: 'ar', ...(conv ? { conv } : {}), messages: [...history, { role: 'user', content }] }),
});
const OK = provider(() => answer('تمام، المخزون بيتسجل إزاي النهارده؟', { prompt_tokens: 1200, completion_tokens: 40 }));

// ---- 1. concurrency: requests that arrive together cannot pass a brake
fresh(); globalThis.fetch = OK;
let DB = d1();
let codes = await Promise.all(Array.from({ length: 10 }, () => worker.fetch(chat('سؤال', { ip: '10.9.9.9' }), env({ DB })).then((r) => r.status)));
check(codes.filter((c) => c === 200).length === 8 && codes.filter((c) => c === 429).length === 2, `10 simultaneous messages from one visitor: exactly 8 pass (got ${codes.join(',')})`);
DB = d1();
codes = await Promise.all(Array.from({ length: 100 }, (_, i) => worker.fetch(chat('سؤال', { ip: `10.8.${i}.1` }), env({ DB, AI_DAILY_BUDGET: '50' })).then((r) => r.status)));
check(codes.filter((c) => c === 200).length === 50 && codes.filter((c) => c === 503).length === 50, `100 simultaneous visitors against a budget of 50: exactly 50 answered (got ${codes.filter((c) => c === 200).length})`);
DB = d1();
const id = await visitorId(env(), '10.7.7.7', Date.now());
DB.db.prepare('INSERT INTO counters (k, n, until) VALUES (?, ?, ?)').run(`d:${id}:${day(Date.now())}`, 78, Date.now() + 864e5);
codes = await Promise.all(Array.from({ length: 5 }, () => worker.fetch(chat('سؤال', { ip: '10.7.7.7' }), env({ DB })).then((r) => r.status)));
check(codes.filter((c) => c === 200).length === 2, `at the daily boundary (78 of 80 used), 5 simultaneous messages: exactly 2 pass (got ${codes.join(',')})`);
// two Worker instances (separate module copies, separate memory) share the same D1 counters
const other = (await import('../worker/mario.js?instance=b')).default;
DB = d1();
codes = await Promise.all(Array.from({ length: 10 }, (_, i) => (i % 2 ? other : worker).fetch(chat('سؤال', { ip: '10.6.6.6' }), env({ DB })).then((r) => r.status)));
check(codes.filter((c) => c === 200).length === 8, `two instances, 10 simultaneous messages from one visitor: exactly 8 pass (got ${codes.join(',')})`);
// duplicate confirmations of one request arriving together
DB = d1();
const lead = (over = {}) => new Request('https://mario.test/lead', {
  method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.5.5.5' },
  body: JSON.stringify({ source: 'mario', name: 'منى', company: 'Co', phone: '01155667788', need: 'erp-odoo', message: 'x\n\nIndustry: retail\nChallenge: stock differs\nCurrent systems: Excel\nBusiness impact: 10 hours a day\nSolution confidence: high', details: 'Mario chat ' + 'd'.repeat(16), lang: 'ar', ...over }),
});
const leadRes = await Promise.all(Array.from({ length: 4 }, () => worker.fetch(lead(), env({ DB })).then((r) => r.json())));
check(rows(DB, 'SELECT id FROM leads').length === 1 && leadRes.filter((x) => x.duplicate).length === 3, '4 simultaneous confirmations of one request save it once');
const saved = rows(DB, 'SELECT details FROM leads')[0];
check(/Discovery: 4\/4/.test(saved.details) && /Solution confidence: high/.test(saved.details), 'the request carries its discovery quality and solution confidence');
check(!JSON.stringify(rows(DB, 'SELECT * FROM counters')).includes('01155667788'), 'the duplicate check keeps only a keyed hash of the mobile');

// ---- 2. operating modes
fresh(); globalThis.fetch = OK;
DB = d1();
DB.stats.fail = 1;
let r = await worker.fetch(chat('سؤال', { ip: '10.4.0.1' }), env({ DB }));
check(r.status === 503 && state.mode === 'DEGRADED' && calls.length === 0, 'D1 failing: AI answers pause (DEGRADED), no model is called');
const before = DB.stats.statements;
r = await worker.fetch(chat('سؤال', { ip: '10.4.0.2' }), env({ DB }));
check(r.status === 503 && DB.stats.statements === before, 'while DEGRADED, D1 is not retried on every request');
state.retryAt = 0; // the retry time has come
r = await worker.fetch(chat('سؤال', { ip: '10.4.0.3' }), env({ DB }));
const ev = () => Object.fromEntries(rows(DB, 'SELECT name, n, ms FROM events').map((x) => [x.name, x]));
check(r.status === 200 && state.mode === 'NORMAL' && ev()['d1:recovered'] && ev()['d1:refused-while-down'].n === 2, 'D1 back: RECOVERY writes the outage once (2 refused), then NORMAL');
fresh();
DB = d1(); DB.stats.fail = 1;
r = await worker.fetch(chat('سؤال', { ip: '10.4.0.4' }), env({ DB, EMERGENCY_AI_PER_INSTANCE: '1' }));
const r2 = await worker.fetch(chat('سؤال', { ip: '10.4.0.5' }), env({ DB, EMERGENCY_AI_PER_INSTANCE: '1' }));
check(r.status === 200 && r2.status === 503, 'an emergency allowance per instance, when the owner sets one, is used once and no more');
fresh();
r = await worker.fetch(chat('سؤال', { ip: '10.4.0.6', headers: { 'x-mario-eval': 'k'.repeat(32) } }), env({ DB: d1(), ENVIRONMENT: 'production', RATE_SALT: '', EVAL_KEY: 'k'.repeat(32) }));
let body = await r.json();
check(r.status === 503 && body.debug.stop === 'config' && body.debug.problems.includes('rate-salt-missing') && calls.length === 0, 'production without a strong RATE_SALT refuses to answer and says why');
r = await worker.fetch(chat('سؤال', { ip: '10.4.0.7' }), env({ ENVIRONMENT: 'production' }));
check(r.status === 503, 'production without the D1 binding refuses to answer');
r = await worker.fetch(chat('سؤال', { ip: '10.4.0.8' }), env({ DB: d1(), ENVIRONMENT: 'production' }));
check(r.status === 200, 'production with D1 and a strong salt answers');
const a = await visitorId({ RATE_SALT: 'a'.repeat(40) }, '1.2.3.4', 0), b = await visitorId({ RATE_SALT: 'b'.repeat(40) }, '1.2.3.4', 0);
check(a !== b && a.length === 32 && !a.includes('1.2.3.4'), 'visitor ids are keyed hashes: another salt gives another id');

// ---- 3. the migration on the old production schema (main), twice
let oldSchema = '';
// the schema before Mario 3.0 (the Worker is not on main; production's tables were made from this file)
try { oldSchema = execFileSync('git', ['show', '98fe422~1:worker/schema.sql'], { encoding: 'utf8' }); } catch { oldSchema = ''; }
if (oldSchema) {
  const m = new DatabaseSync(':memory:');
  m.exec(oldSchema);
  m.prepare("INSERT INTO leads (created_at, source, name, company, phone) VALUES ('2026-11-01', 'form', 'Old', 'Co', '0100000000')").run();
  let twice = true;
  try { m.exec(MIGRATION); m.exec(MIGRATION); } catch { twice = false; }
  const tables = m.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((x) => x.name);
  check(twice, 'the migration runs on the old production schema, and again without error');
  check(['counters', 'provider_state', 'events', 'lead_progress', 'lead_history', 'deletions'].every((t) => tables.includes(t)) && m.prepare('SELECT COUNT(*) AS n FROM leads').get().n === 1, 'the migration adds the new tables and keeps the existing rows');
} else failed.push('could not read the old schema from main (git show)');
check(MIGRATION.split('\n').filter((l) => l.startsWith('CREATE')).every((l) => SCHEMA.includes(l)), 'schema.sql and the migration create the same tables');

// ---- 4. privacy: what the model receives
const samples = [
  ['اسمي منى ورقمي 0115 566 7788 وإيميلي mona@example.com', 'PERSONAL', ['7788', 'mona@', 'منى']],
  ['رقمي القومي 29001011234567', 'SENSITIVE', ['29001011234567']],
  ['card 4111 1111 1111 1111', 'SENSITIVE', ['4111 1111']],
  ['IBAN EG380019000500000000263180002', 'SENSITIVE', ['EG38']],
  ['الباسورد بتاعي Xy7#pass99', 'SENSITIVE', ['Xy7#pass99']],
  ['my key is sk-or-v1-abcdefghijklmnopqrstuvwxyz123456', 'SENSITIVE', ['abcdefghijkl']],
  ['token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N', 'SENSITIVE', ['eyJhbGci']],
  ['ana esmy Sami w raqmy 01099887766', 'PERSONAL', ['01099887766']],
  ['رقمي ٠١٠٠١٢٣٤٥٦٧ لو سمحت', 'PERSONAL', ['٠١٠٠١٢٣٤٥٦٧', '01001234567']],
  ['call me on +44 20 7946 0958', 'PERSONAL', ['7946']],
  ['العنوان 15 شارع التحرير رقم 4', 'PERSONAL', ['التحرير']],
  ['name\tsalary\nAhmed\t12000\nMona\t9000\nSara\t8000\nAli\t7000', 'SENSITIVE', ['Ahmed', '12000']],
];
for (const [text, cls, hidden] of samples) {
  const out = redact([{ role: 'user', content: text }]).messages[0].content;
  check(classify(text) === cls, `"${text.slice(0, 30)}" is ${cls} (got ${classify(text)})`);
  check(hidden.every((h) => !out.includes(h)), `"${text.slice(0, 30)}" reaches the model without ${hidden.join(', ')} (got "${out.slice(0, 60)}")`);
}
for (const text of ['عندنا 5 فروع و 120 موظف وبنستخدم Odoo17 و B2B و 3PL', 'We issue 1500 invoices a month across 12 branches', 'فاتورة رقم 2024 وكود صنف 77821', 'عايز سيستم مخازن لمصنع 3 خطوط إنتاج', 'I am Looking for an ERP for 40 users', 'VAT 14% and PO 4500123']) {
  check(redact([{ role: 'user', content: text }]).messages[0].content === text && classify(text) === 'BUSINESS', `business text stays as written: "${text}"`);
}
fresh();
globalThis.fetch = provider(() => answer('جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"[NAME_1]","phone":"[PHONE_1]","need":"erp-odoo","summary":"مخزون","stage":"qualified"}'));
DB = d1();
r = await worker.fetch(chat('اسمي منى ورقمي 01155667788 والرقم القومي 29001011234567', { ip: '10.3.0.1', conv: 'e'.repeat(16) }), env({ DB }));
body = await r.json();
const sentText = JSON.stringify(bodies.map((x) => x.messages));
check(!sentText.includes('منى') && !sentText.includes('01155667788') && !sentText.includes('29001011234567'), 'the model never receives the name, the mobile or the national ID');
check(/"name":"منى"/.test(body.reply) && /"phone":"01155667788"/.test(body.reply), 'the request line gets the real name and mobile back');
check(/رقم قومي/.test(body.reply) && /ماتكتبش/.test(body.reply), 'the visitor is told the national ID was removed');
check(typeof body.q === 'string' && !body.q.includes('29001011234567') && body.q.includes('01155667788'), 'the page gets the cleaned question back (contact kept, ID removed)');
const turn = rows(DB, 'SELECT question FROM chat_turns')[0];
check(turn && !turn.question.includes('29001011234567') && turn.question.includes('01155667788'), 'the conversation log keeps the contact, never the national ID');
fresh();
globalThis.fetch = provider(() => answer('تمام.'));
await worker.fetch(chat('سامي', { ip: '10.3.0.2', history: [{ role: 'user', content: 'عايز حد يكلمني' }, { role: 'assistant', content: 'أكيد، أبدأ باسم حضرتك؟' }] }), env());
check(!JSON.stringify(bodies[0].messages).includes('سامي'), 'a name given as a short answer to "your name?" is not sent to the model');

// ---- 5. providers: caps, privacy switches, time budget, failure kinds
fresh(); DB = d1();
DB.db.prepare('INSERT INTO counters (k, n, until) VALUES (?, ?, ?)').run(`p:openrouter:${day(Date.now())}`, 45, Date.now() + 864e5);
globalThis.fetch = provider((model) => (model.startsWith('openai/') || model.startsWith('qwen/') ? new Response('{}', { status: 500 }) : answer('from ' + model)));
r = await worker.fetch(chat('سؤال', { ip: '10.2.0.1' }), env({ DB, AI: { run: async () => ({ response: 'from workers ai' }) } }));
check((await r.json()).reply === 'from workers ai' && !calls.includes('google/gemma-4-31b-it:free'), 'OpenRouter past its own daily cap is skipped, the next provider answers');
check(rows(DB, "SELECT n FROM events WHERE name = 'cap:openrouter'")[0]?.n >= 1, 'a capped provider is counted for the health view (once per try, the rewrite included)');
fresh();
globalThis.fetch = provider((model) => answer('from ' + model));
r = await worker.fetch(chat('سؤال', { ip: '10.2.0.2' }), env({ GEMINI_API_KEY: 'test-gemini', PROVIDERS_OFF: 'gemini, gemini-3.1' }));
check(calls[0] === 'gemma-4-26b-a4b-it', 'a provider turned off by PROVIDERS_OFF is never called');
fresh();
r = await worker.fetch(chat('سؤال', { ip: '10.2.0.3' }), env({ GEMINI_API_KEY: 'test-gemini', NO_TRAINING_PROVIDERS: '1' }));
check(calls[0] === 'openai/gpt-oss-120b' && !calls.some((m) => /gemini|gemma/.test(m)), 'NO_TRAINING_PROVIDERS skips the providers whose free terms allow training on what they receive');
fresh();
globalThis.fetch = provider((model) => (model === 'openai/gpt-oss-120b' ? new Response('{"error":{"message":"maximum context length exceeded"}}', { status: 400 }) : answer('تمام.')));
await worker.fetch(chat('سؤال', { ip: '10.2.0.4' }), env());
check(calls.join() === 'openai/gpt-oss-120b,qwen/qwen3.8-27b' && !cooldown.has('groq-gpt-oss'), 'a context overflow moves to the next provider without resting the first');
fresh();
globalThis.fetch = provider((model) => (model === 'openai/gpt-oss-120b' ? new Response('<html>not json', { status: 200 }) : answer('تمام.')));
await worker.fetch(chat('سؤال', { ip: '10.2.0.5' }), env());
check(calls.length === 2 && cooldown.has('groq-gpt-oss'), 'a reply that is not JSON counts as an invalid answer and rests the provider');
fresh();
globalThis.fetch = provider((model, init) => new Promise((_, no) => init.signal.addEventListener('abort', () => no(Object.assign(new Error('aborted'), { name: 'AbortError' })))));
const t0 = Date.now();
r = await worker.fetch(chat('سؤال', { ip: '10.2.0.6' }), env({ AI: { run: () => new Promise(() => {}) } }));
const took = Date.now() - t0;
check(r.status === 503 && took < 16500 && calls.length <= 2, `providers that hang: the chain stops inside its 15-second budget (took ${took} ms, ${calls.length} providers)`);

// ---- 6. voice
const voice = (bytes = 2000, ip = '10.1.0.1') => new Request('https://mario.test/transcribe?lang=ar', { method: 'POST', headers: { origin: SITE, 'content-type': 'audio/webm', 'cf-connecting-ip': ip }, body: new Uint8Array(bytes) });
fresh(); DB = d1();
let stt = [];
globalThis.fetch = async (url) => { stt.push(String(url)); return stt.length === 1 ? new Response('{}', { status: 500 }) : new Response(JSON.stringify({ text: 'رقمي القومي 29001011234567' })); };
r = await worker.fetch(voice(), env({ DB }));
body = await r.json();
check(r.status === 200 && stt.length === 2 && body.text.length > 0, 'a failed transcription moves to the next model');
check(!JSON.stringify(rows(DB, 'SELECT * FROM chat_turns')).includes('2900') && rows(DB, "SELECT n FROM events WHERE name = 'voice:ok'")[0]?.n === 1, 'the recording and its transcript are not stored; only a count is');
check(rows(DB, "SELECT name FROM events WHERE name LIKE 'voice:by:%'").length === 1, 'the transcription provider that heard it is counted, for the voice health card');
check(redact([{ role: 'user', content: body.text }]).messages[0].content.includes('[NATIONAL_ID REMOVED]'), 'a transcript is redacted like a typed message when the page sends it');
fresh();
globalThis.fetch = async () => new Response(JSON.stringify({ text: '  ' }));
r = await worker.fetch(voice(2000, '10.1.0.2'), env({ DB }));
check(r.status === 200 && (await r.json()).text === '', 'an empty transcript is an answer ("nothing heard"), not a failure');
fresh();
globalThis.fetch = async () => new Response('{}', { status: 503 });
r = await worker.fetch(voice(2000, '10.1.0.3'), env({ DB }));
check(r.status === 503, 'when every transcription model fails, the page is told it is unavailable');
r = await worker.fetch(voice(3 * 1024 * 1024, '10.1.0.4'), env({ DB }));
check(r.status === 413, 'a recording over 2 MB is refused before it is read');
fresh();
const vid = await visitorId(env(), '10.1.0.9', Date.now());
DB.db.prepare('INSERT INTO counters (k, n, until) VALUES (?, ?, ?)').run(`v:${vid}:${day(Date.now())}`, BRAKES.voicePerDay, Date.now() + 864e5);
globalThis.fetch = async () => new Response(JSON.stringify({ text: 'سؤال' }));
r = await worker.fetch(voice(2000, '10.1.0.9'), env({ DB }));
check(r.status === 429, 'more than the daily recordings (BRAKES.voicePerDay) from one visitor are refused');

// ---- 7. retention, deletion and the sales follow-up
DB = d1();
const old = new Date(Date.now() - 100 * 864e5).toISOString(), recent = new Date().toISOString();
for (const at of [old, recent]) DB.db.prepare("INSERT INTO chat_turns (conv, at, question, answer) VALUES ('c0000000000000000', ?, 'q', 'a')").run(at);
DB.db.prepare("INSERT INTO leads (id, created_at, source, name, company, phone) VALUES (1, ?, 'form', 'A', 'B', '0100000000')").run(old);
DB.db.prepare("INSERT INTO lead_progress (lead_id, stage, updated_at) VALUES (1, 'contacted', ?)").run(old);
await worker.scheduled({}, env({ DB }));
check(rows(DB, 'SELECT at FROM chat_turns').length === 1 && rows(DB, 'SELECT id FROM leads').length === 1, 'the daily clean-up deletes conversations past 90 days and keeps requests (no lead retention set)');
await worker.scheduled({}, env({ DB, LEAD_RETENTION_DAYS: '30' }));
check(rows(DB, 'SELECT id FROM leads').length === 0 && rows(DB, 'SELECT lead_id FROM lead_progress').length === 0, 'with LEAD_RETENTION_DAYS, old requests and their follow-up go too');
check(rows(DB, "SELECT n FROM events WHERE name = 'cleanup:runs'")[0]?.n === 2, 'each clean-up run is counted');
// the admin side: sign in with the password, then work a request and delete a visitor's data
DB = d1();
const adminEnv = env({ DB, ADMIN_PASSWORD: 'p'.repeat(20) });
const login = await worker.fetch(new Request('https://mario.test/admin/login', { method: 'POST', headers: { origin: 'https://mario.test', 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': '10.0.0.200' }, body: 'password=' + 'p'.repeat(20) }), adminEnv);
const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
const adm = (path, payload, origin = 'https://mario.test') => worker.fetch(new Request('https://mario.test' + path, { method: payload === undefined ? 'GET' : 'POST', headers: { cookie, origin, 'x-mk-admin': '1', 'content-type': 'application/json' }, ...(payload === undefined ? {} : { body: JSON.stringify(payload) }) }), adminEnv);
await worker.fetch(lead(), adminEnv);
const leadId = rows(DB, 'SELECT id FROM leads')[0].id;
check((await adm(`/admin/api/leads/${leadId}/progress`, { stage: 'meeting', assigned: 'Omar', next_action: 'Send the scope', next_at: '2026-12-10' })).status === 200, 'the team moves a request to "meeting" with an owner and a next action');
check((await adm(`/admin/api/leads/${leadId}/progress`, { stage: 'lost', lost_reason: 'price' })).status === 200, 'and later records it lost, with the reason');
const pr = rows(DB, 'SELECT * FROM lead_progress')[0], hs = rows(DB, 'SELECT stage FROM lead_history ORDER BY at').map((x) => x.stage);
check(pr.stage === 'lost' && pr.lost_reason === 'price' && hs.join() === 'meeting,lost' && rows(DB, 'SELECT status FROM leads')[0].status === 'lost', 'the follow-up, its history and the old status agree');
check((await adm(`/admin/api/leads/${leadId}/progress`, { stage: 'promoted' })).status === 400, 'an unknown stage is refused');
check((await adm(`/admin/api/leads/${leadId}/progress`, { stage: 'won' }, 'https://evil.example')).status === 403, 'the follow-up cannot be changed from another site');
const listed = await (await adm('/admin/api/leads')).json();
check(listed.progress.length === 1 && listed.history.length === 2 && listed.stages.includes('not-fit'), 'the admin page receives the follow-up and its history');
DB.db.prepare("INSERT INTO chat_turns (conv, at, question, answer) VALUES (?, ?, 'q', 'a')").run('d'.repeat(16), recent);
const gone = await (await adm('/admin/api/forget', { contact: '+20 115 566 7788' })).json();
const log = rows(DB, 'SELECT * FROM deletions')[0];
check(gone.leads === 1 && gone.conversations === 1 && gone.external.includes('web3forms-email'), "deleting a visitor's data removes the request and the linked conversation, and names what is left outside");
check(rows(DB, 'SELECT * FROM lead_progress').length === 0 && rows(DB, 'SELECT * FROM lead_history').length === 0 && !rows(DB, "SELECT k FROM counters WHERE k LIKE 'dup:%'").length, 'the follow-up, its history and the duplicate counters go too');
check(log && log.leads === 1 && !JSON.stringify(log).includes('7788'), 'the deletion log holds counts and the outside reminder, never the contact');
check((await adm(`/admin/api/deletions/${log.id}/done`, {})).status === 200 && rows(DB, 'SELECT external_done_at FROM deletions')[0].external_done_at, 'the outside deletion can be marked done');

// ---- 8. cost of one answer in D1, and the "no good record" note
fresh(); globalThis.fetch = OK;
DB = d1(SCHEMA, { jitter: false });
await worker.fetch(chat('عندي مشكلة في المخزون بين الفروع', { ip: '10.0.1.1', conv: 'f'.repeat(16) }), env({ DB }));
const cost = { ...DB.stats };
console.log(`one answered message: ${cost.statements} D1 statements, ${cost.writes} rows written`);
check(cost.writes <= 9, `one answered message writes at most 9 rows in D1 (wrote ${cost.writes})`);
const evs = rows(DB, 'SELECT name, n, tin, tout FROM events');
check(evs.some((e) => e.name === 'ok:groq-gpt-oss' && e.tin === 1200 && e.tout === 40), 'tokens are recorded as the provider reported them');
fresh(); globalThis.fetch = provider(() => answer('تمام.'));
await worker.fetch(chat('عايز وصفة كيكة شوكولاتة', { ip: '10.0.1.2' }), env());
check(/No record matches this question well/.test(bodies[0].messages[0].content), 'a question no record answers well tells the model not to stretch the records');
fresh();
await worker.fetch(chat('المخزون بين الفروع مش مظبوط', { ip: '10.0.1.3' }), env());
check(!/No record matches/.test(bodies[0].messages[0].content), 'a question with good records gets no such note');
fresh();
r = await worker.fetch(chat('المخزون بين الفروع', { ip: '10.0.1.4', headers: { 'x-mario-eval': 'k'.repeat(32), 'x-mario-retrieve-only': '1' } }), env({ EVAL_KEY: 'k'.repeat(32) }));
body = await r.json();
check(calls.length === 0 && body.debug.sources.length > 0, 'the evaluation can ask for the records alone, without any model call');

if (failed.length) { console.error(failed.map((f) => '✗ mario 3.1: ' + f).join('\n')); process.exit(1); }
console.log('✓ mario 3.1 checks passed');
