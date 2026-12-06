// Mario 3.0 checks against a real SQLite database (Node's built-in node:sqlite, loaded with worker/schema.sql), so the
// SQL the Worker sends is tested as written: shared brakes, provider resting, health counters, duplicate requests,
// lead qualification, deleting a visitor's data, contact masking, unsafe model output and the evaluation's own quotas.
// Every AI provider is mocked: nothing leaves this machine.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { cooldown, failures, failureKind, restFor } from '../worker/mario.js';
import { resetState } from '../worker/limits.js';
import { unsafe } from '../worker/guard.js';
import { SYSTEM } from '../worker/persona.js';
import { contactMask } from '../worker/privacy.js';

const failed = [];
const check = (ok, what) => { if (!ok) failed.push(what); };
const SITE = 'https://mk-automation-eg.github.io';

function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql) => {
    const st = { args: [] };
    st.bind = (...a) => ((st.args = a), st);
    st.all = async () => ({ results: db.prepare(sql).all(...st.args) });
    st.run = async () => (/RETURNING|^\s*SELECT/i.test(sql) ? { results: db.prepare(sql).all(...st.args) } : (db.prepare(sql).run(...st.args), { results: [] }));
    st.first = async () => db.prepare(sql).get(...st.args) ?? null;
    return st;
  };
  return {
    db, prepare,
    async batch(list) {
      db.exec('BEGIN');
      try { const out = []; for (const s of list) out.push(await s.run()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}
const rowsOf = (DB, sql) => DB.db.prepare(sql).all();

let calls = [], bodies = [];
const answer = (text) => new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), { status: 200 });
const provider = (plan) => async (url, init) => {
  const body = JSON.parse(init.body);
  calls.push(body.model); bodies.push({ body, auth: init.headers.authorization });
  return plan(body.model);
};
const fresh = () => { cooldown.clear(); failures.clear(); resetState(); calls = []; bodies = []; };
const env = (extra = {}) => ({ ALLOWED_ORIGINS: SITE, GROQ_API_KEY: 'test-groq', OPENROUTER_API_KEY: 'test-or', RATE_SALT: 'salt', ...extra });
const chat = (content, { ip = '10.1.1.1', conv = 'aaaaaaaaaaaaaaaa', headers = {}, history = [] } = {}) => new Request('https://mario.test/chat', {
  method: 'POST',
  headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': ip, ...headers },
  body: JSON.stringify({ v: 2, conv, lang: 'ar', messages: [...history, { role: 'user', content }] }),
});

// 1. failure kinds and the circuit breaker
check(failureKind({ status: 429 }) === 'quota' && failureKind({ status: 401 }) === 'auth' && failureKind({ status: 404 }) === 'gone', 'quota, auth and retired models are told apart');
check(failureKind({ status: 400, detail: 'maximum context length exceeded' }) === 'context' && failureKind({ status: 400, detail: 'bad' }) === 'request', 'a context overflow is not a bad request');
check(failureKind({ status: 503 }) === 'server' && failureKind({ name: 'AbortError' }) === 'timeout' && failureKind(new TypeError('fetch failed')) === 'network', 'server, timeout and network failures are told apart');
check(restFor('server', 1) === 30e3 && restFor('server', 2) === 60e3 && restFor('server', 20) === 3600e3, 'each failure in a row doubles the rest, up to an hour');
check(restFor('quota', 1, 120) === 120e3 && restFor('context', 3) === 0 && restFor('unsafe', 1) === 0, 'retry-after is respected; context and unsafe answers do not rest the provider');

// 2. unsafe output: thinking written as plain text is never shown; the next provider answers
check(!unsafe(SYSTEM.slice(SYSTEM.indexOf('EXAMPLES'), SYSTEM.indexOf('PROJECTS')).split('\n').filter((l) => l.startsWith('Mario:')).map((l) => l.slice(7)).join('\n')), 'the persona examples are not flagged as unsafe');
fresh();
globalThis.fetch = provider((m) => answer(m === 'openai/gpt-oss-120b' ? 'The user is asking about stock. We need to respond in Arabic with one question.' : 'تمام، المخزون بيتسجل إزاي النهارده؟'));
let r = await worker.fetch(chat('عندي مشكلة في المخزون'), env());
let body = await r.json();
check(r.status === 200 && body.reply.startsWith('تمام') && calls.length === 2, 'reasoning written as text is dropped and the next provider answers');
check(!cooldown.has('openai/gpt-oss-120b') && !cooldown.has('groq-gpt-oss'), 'an unsafe answer does not rest the provider');
fresh();
globalThis.fetch = provider(() => answer('<thinking>The visitor wants'));
r = await worker.fetch(chat('مرحبا'), env());
check(r.status === 503, 'when every provider only thinks or leaks, the visitor gets the honest "not available" answer, not the thinking');

// 3. contact details never reach the model; the request line gets the real values back
fresh();
globalThis.fetch = provider(() => answer('جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"منى","phone":"[PHONE_1]","email":"[EMAIL_1]","need":"erp-odoo","summary":"مخزون","stage":"qualified"}'));
r = await worker.fetch(chat('اسمي منى ورقمي 0115 566 7788 وإيميلي mona@example.com'), env());
body = await r.json();
const sent = JSON.stringify(bodies.map((b) => b.body.messages));
check(!sent.includes('7788') && !sent.includes('mona@example.com') && sent.includes('[PHONE_1]'), 'the model sees placeholders, never the mobile number or email');
check(/LEAD: .*"phone":"0115 566 7788".*"email":"mona@example.com"/.test(body.reply), 'the request line carries the real contact details again');
fresh();
globalThis.fetch = provider(() => answer('جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"منى","phone":"[PHONE_2]","need":"erp-odoo","summary":"x"}'));
body = await (await worker.fetch(chat('اسمي منى ورقمي 01155667788'), env())).json();
check(!/LEAD:/.test(body.reply), 'a placeholder the visitor never gave is not a contact: the request line is dropped');
const m = contactMask([{ role: 'user', content: 'عندنا 5 فروع و 120 موظف من 2019' }]);
check(m.size === 0 && m.messages[0].content.includes('120'), 'ordinary numbers are not taken for phone numbers');
check(contactMask([{ role: 'user', content: 'رقمي ٠١٠٠١٢٣٤٥٦٧' }]).size === 1, 'Arabic-Indic digits are masked too');

// 4. shared brakes in D1: per minute, per conversation, the daily AI budget; the address itself is never stored
fresh();
let DB = d1();
globalThis.fetch = provider(() => answer('تمام.'));
const codes = [];
for (let i = 0; i < 9; i++) codes.push((await worker.fetch(chat('سؤال', { ip: '10.7.7.7', conv: 'b'.repeat(16) }), env({ DB }))).status);
check(codes.slice(0, 8).every((c) => c === 200) && codes[8] === 429, 'the 9th message in a minute from one visitor is refused, whatever instance answers');
check(!JSON.stringify(rowsOf(DB, 'SELECT * FROM counters')).includes('10.7.7.7'), 'the visitor address is never stored, only a salted hash');
DB = d1();
for (let i = 0; i < 40; i++) DB.db.prepare("INSERT INTO counters (k, n, until) VALUES (?, 40, ?) ON CONFLICT(k) DO NOTHING").run(`c:${'c'.repeat(16)}:${new Date().toISOString().slice(0, 10)}`, Date.now() + 1e9);
r = await worker.fetch(chat('سؤال', { ip: '10.7.7.8', conv: 'c'.repeat(16) }), env({ DB }));
check(r.status === 429, 'a conversation past 40 messages a day is refused');
DB = d1();
r = await worker.fetch(chat('سؤال', { ip: '10.7.7.9' }), env({ DB, AI_DAILY_BUDGET: '1' }));
const r2 = await worker.fetch(chat('سؤال', { ip: '10.7.7.10' }), env({ DB, AI_DAILY_BUDGET: '1' }));
check(r.status === 200 && r2.status === 503 && (await r2.json()).error === 'unavailable', 'past the daily AI budget the site answers "not available", so a flood cannot spend every free quota');
check(rowsOf(DB, "SELECT n FROM events WHERE name = 'limited:ai-budget'")[0]?.n === 1, 'a refused request is counted for the health view');
// past the budget, a plain question with a reviewed answer (guard.js APPROVED) still gets it, with no model call
calls = [];
const r3 = await worker.fetch(chat('عملتوا تتبع عربيات؟', { ip: '10.7.7.11' }), env({ DB, AI_DAILY_BUDGET: '1' }));
check(r3.status === 200 && /اشتغل في الإنتاج في مرحلة سابقة/.test((await r3.json()).reply) && calls.length === 0, 'past the daily AI budget a plain question with an approved answer gets it, no model call');
check(rowsOf(DB, "SELECT n FROM events WHERE name = 'ok:approved-answer:budget'")[0]?.n === 1, 'a reviewed answer sent past the daily AI budget is counted for the health view');
// D1 down: the instance's own brake still answers
const broken = { prepare() { const st = { bind: () => st, run: async () => { throw new Error('down'); }, all: async () => { throw new Error('down'); } }; return st; }, batch: async () => { throw new Error('down'); } };
fresh();
r = await worker.fetch(chat('سؤال', { ip: '10.7.8.1' }), env({ DB: broken }));
// Mario 3.1: with D1 down the global brakes cannot be enforced, so AI answers pause (DEGRADED, tests/mario-v31.mjs)
check(r.status === 503 && calls.length === 0, 'with D1 down, AI answers pause instead of running without the global brakes');
resetState();

// 5. a provider resting in D1 is skipped by every instance; a failure is written there
fresh();
DB = d1();
DB.db.prepare('INSERT INTO provider_state (name, until, kind, fails, at) VALUES (?, ?, ?, ?, ?)').run('groq-gpt-oss', Date.now() + 600000, 'quota', 1, Date.now());
globalThis.fetch = provider(() => answer('تمام.'));
await worker.fetch(chat('سؤال', { ip: '10.7.9.1' }), env({ DB }));
check(!calls.includes('openai/gpt-oss-120b') && calls[0] === 'qwen/qwen3.8-27b', 'a provider another instance found out of quota is not called');
fresh();
DB = d1();
globalThis.fetch = provider((model) => (model === 'openai/gpt-oss-120b' ? new Response('{}', { status: 500 }) : answer('تمام.')));
await worker.fetch(chat('سؤال', { ip: '10.7.9.2' }), env({ DB }));
const state = rowsOf(DB, 'SELECT name, kind, fails FROM provider_state');
const ev = Object.fromEntries(rowsOf(DB, 'SELECT name, n FROM events').map((x) => [x.name, x.n]));
check(state.length === 1 && state[0].name === 'groq-gpt-oss' && state[0].kind === 'server', 'a failing provider rests in D1 with the kind of failure');
check(ev['fail:groq-gpt-oss:server'] === 1 && ev['ok:groq-qwen:est'] === 1 && ev.fallback === 1 && Object.keys(ev).some((k) => k.startsWith('lat:')), 'the health view counts the failure, the fallback, who answered and the latency band');
check(!Object.keys(ev).some((k) => /سؤال|10\.7/.test(k)), 'health counters hold no conversation text or address');

// 6. the evaluation never spends the site's quotas by default
fresh();
const KEY = 'k'.repeat(32);
globalThis.fetch = provider(() => answer('تمام.'));
r = await worker.fetch(chat('سؤال', { ip: '10.7.10.1', headers: { 'x-mario-eval': KEY } }), env({ EVAL_KEY: KEY, AI: { run: async () => ({ response: 'from workers ai' }) } }));
check(r.status === 503 && calls.length === 0, 'without its own keys, the evaluation calls no provider and no Workers AI');
fresh();
r = await worker.fetch(chat('سؤال', { ip: '10.7.10.2', headers: { 'x-mario-eval': KEY } }), env({ EVAL_KEY: KEY, EVAL_GROQ_API_KEY: 'test-eval-groq' }));
check(r.status === 200 && bodies.every((b) => b.auth === 'Bearer test-eval-groq'), 'the evaluation uses its own EVAL_ keys');
fresh();
r = await worker.fetch(chat('سؤال', { ip: '10.7.10.3', headers: { 'x-mario-eval': KEY, 'x-mario-provider': 'groq-qwen', 'x-mario-search': 'words' } }), env({ EVAL_KEY: KEY, EVAL_SHARED_QUOTA: '1' }));
body = await r.json();
check(calls.join() === 'qwen/qwen3.8-27b' && body.debug.provider === 'groq-qwen' && body.debug.by.meaning === false && typeof body.debug.ms === 'number', 'the evaluation can test one provider alone, with keyword search only, and sees the latency');
fresh();
DB = d1();
const evalCodes = [];
for (let i = 0; i < 3; i++) evalCodes.push((await worker.fetch(chat('سؤال', { ip: '10.7.10.4', headers: { 'x-mario-eval': KEY } }), env({ DB, EVAL_KEY: KEY, EVAL_SHARED_QUOTA: '1', EVAL_DAILY_BUDGET: '2' }))).status);
check(evalCodes.join() === '200,200,429', 'the evaluation stops at its own daily budget');
check(!rowsOf(DB, 'SELECT name FROM events').some((x) => x.name.startsWith('answered')), 'evaluation traffic stays out of the site health counters');

// 7. requests: one per person per day, qualified with reasons, limited per visitor; a visitor's data can be deleted
DB = d1();
const lead = (over = {}) => new Request('https://mario.test/lead', {
  method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': over.ip || '10.8.0.1' },
  body: JSON.stringify({ source: 'mario', name: 'منى', company: 'Co', phone: '01155667788', email: '', need: 'erp-odoo', message: 'مخزون\n\nStage: high-intent\nIndustry: retail\nChallenge: stock differs\nBusiness impact: 10 hours a day\nRole: owner', details: 'Mario chat ' + 'd'.repeat(16), lang: 'ar', ...over }),
});
const first = await (await worker.fetch(lead(), env({ DB }))).json();
const again = await (await worker.fetch(lead({ phone: '+20 115 566 7788' }), env({ DB }))).json();
const saved = rowsOf(DB, 'SELECT * FROM leads');
check(first.ok && again.ok && again.duplicate && saved.length === 1, 'the same person confirming twice in a day is one request');
check(/Qualification: high-intent \(known: industry, problem, business impact, decision maker/.test(saved[0].details), 'the request carries its qualification and the reasons');
const lim = [];
for (let i = 0; i < 6; i++) lim.push((await worker.fetch(lead({ ip: '10.8.0.9', phone: '0100000000' + i }), env({ DB }))).status);
check(lim.slice(0, 5).every((c) => c === 200) && lim[5] === 429, 'one visitor can send at most 5 requests a day');
DB.db.prepare('INSERT INTO chat_turns (conv, at, lang, page, voice, question, answer) VALUES (?, ?, ?, ?, ?, ?, ?)').run('d'.repeat(16), new Date().toISOString(), 'ar', '/', 0, 'عندي مخزون', 'تمام');
DB.db.prepare('INSERT INTO chat_turns (conv, at, lang, page, voice, question, answer) VALUES (?, ?, ?, ?, ?, ?, ?)').run('e'.repeat(16), new Date().toISOString(), 'ar', '/', 0, 'رقمي 0115-566-7788', 'تمام');
DB.db.prepare('INSERT INTO chat_turns (conv, at, lang, page, voice, question, answer) VALUES (?, ?, ?, ?, ?, ?, ?)').run('f'.repeat(16), new Date().toISOString(), 'ar', '/', 0, 'سؤال تاني', 'تمام');
const { forget } = await import('../worker/leads.js');
const gone = await forget({ DB }, '+20 1155667788');
check(gone.leads === 1 && gone.conversations === 2 && rowsOf(DB, 'SELECT conv FROM chat_turns').map((x) => x.conv).join() === 'f'.repeat(16), "deleting a visitor's data removes their request, the linked conversation and any conversation holding their number, nothing else");
check((await forget({ DB }, '12')) === null, 'a contact too short to identify anyone deletes nothing');

// 8. Arabizi ("3ndy masna3...") is Egyptian Arabic: the model is told to answer in Egyptian Arabic, and an Arabic
// answer is not flagged as the wrong language; English with numbers stays English
const { arabizi, problems: probs } = await import('../worker/guard.js');
check(arabizi('3ndy masna3 w el inventory mesh mazbout') && arabizi('ezay a3mel kda'), 'Arabizi is recognised');
check(!arabizi('We have 3 branches and 2 warehouses') && !arabizi('Do you support Odoo17 and B2B?') && !arabizi('We need a 3PL integration'), 'English with numbers is not taken for Arabizi');
check(!probs('تمام، المصنع بيسجل المخزون إزاي النهارده؟', { visitor: '', visitorNumbers: new Set(), approved: new Set(), approvedPercents: new Set() }, '3ndy masna3 w el inventory mesh mazbout').some((p) => p.id === 'language'), 'an Arabic answer to Arabizi is the right language');
fresh();
globalThis.fetch = provider(() => answer('تمام.'));
await worker.fetch(chat('3ndy masna3 w el inventory mesh mazbout', { ip: '10.9.1.1' }), env());
check(/Reply in Egyptian Arabic/.test(bodies[0].body.messages.at(-1).content), 'the model is told to answer Arabizi in Egyptian Arabic');

if (failed.length) { console.error(failed.map((f) => '✗ mario 3.0: ' + f).join('\n')); process.exit(1); }
console.log('✓ mario 3.0 checks passed');
