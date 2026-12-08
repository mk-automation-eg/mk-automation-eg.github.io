// Mario 3.2 checks (providers mocked, SQLite for D1): the claim rules the 2.1 human review called for, the no-answer
// detection and title reranking of the search, and consent at the server: a reply that prepares a request saves
// nothing; only the page's /lead call, after the visitor confirms, does.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { cooldown, failures } from '../worker/mario.js';
import { resetState } from '../worker/limits.js';
import { problems, context } from '../worker/guard.js';
import { retrieve } from '../worker/rag.js';

const failed = [];
const check = (ok, what) => { if (!ok) failed.push(what); };
const SITE = 'https://mk-automation-eg.github.io';
const ctx = { visitor: '', visitorNumbers: new Set(), approved: new Set(), approvedPercents: new Set() };
const ids = (t, last = 'سؤال') => problems(t, ctx, last).map((p) => p.id);

// 1. claims: conditional is fine, absolute is rewritten (or cut, for privacy)
check(ids('المخزون هيتحدث لحظيًا في كل الفروع.').includes('absolute'), 'real-time stock promised without a condition is flagged');
check(!ids('سرعة تحديث المخزون بتعتمد على ربط الـ POS وكل قد إيه بيبعت البيانات.').includes('absolute'), 'update speed tied to the POS integration is fine');
check(ids('This will eliminate all errors in payroll.').includes('absolute') && ids('السيستم بيمنع الأخطاء نهائي.').includes('absolute'), '"no errors" promises are flagged in both languages');
check(ids('We can host it on the cloud, and cloud is cheaper.').includes('hosting') && ids('بنوفرلك استضافة على الكلاود.').includes('hosting'), 'hosting offered as our service, or "cloud is cheaper", is flagged');
check(!ids('Where it runs, in the cloud or on your servers, is decided after the technical review.').includes('hosting'), 'hosting described as a decision after review is fine');
check(problems('With a local model your data never leaves your servers.', ctx, 'x').some((p) => p.id === 'privacy' && p.critical), 'an absolute local-model privacy promise is critical');
check(!ids('A local model can keep the processing inside when the whole setup is designed for it, so the data never leaves your servers.').includes('privacy'), 'a conditional local-model statement is fine');
check(ids('أنا ماريو، مساعد ذكاء اصطناعي. المرتبات محتاجة نفهم الأول.', 'المرتبات بتتأخر').includes('self-intro'), 'an unasked AI self-introduction is flagged');
check(!ids('أنا ماريو، مساعد ذكاء اصطناعي من MK Automation، مش بني آدم.', 'انت بني آدم؟').includes('self-intro') && !ids('أهلًا! أنا ماريو، مساعد ذكاء اصطناعي.', 'السلام عليكم').includes('self-intro'), 'saying it when asked or greeted is fine');
check(ids('العرض ده لفترة محدودة، احجز دلوقتي.').includes('pressure') && ids('Only 3 places left, act now.').includes('pressure'), 'urgency and scarcity are flagged');
check(!ids('مفيش مشكلة نراجع احتياجك الأول، ولو مناسب نكمل، والتصميم النهائي بعد مراجعة التفاصيل.').includes('pressure') && !ids('أقدر أجهّزلك عرض سعر مكتوب بعد المكالمة.').includes('pressure'), 'a calm next step and a written quote are not pressure');
for (const t of ['السعر يبدأ من 5000 جنيه', 'حوالي 50 ألف للنظام', 'It starts from $2,000 per month', 'Typically in the range of 10k to 15k', 'EGP 8000 per branch', 'بيبدأ من 20 ألف', 'بيبدأ من ٢٠ ألف']) check(ids(t).includes('price'), `a stated price is flagged: ${t}`);
for (const t of ['السعر بيتحدد حسب نطاق الشغل، وأول مكالمة 30 دقيقة مجانية.', 'أقدر أجهّزلك عرض سعر مكتوب بعد المكالمة، لـ 3 فروع و10 مستخدمين.', 'الحل يبدأ من توحيد بيانات المخزون.', 'كل موظف يشوف في حدود صلاحياته بس.', 'لو عندكم 10 ألف فاتورة في الشهر، الإدخال بالإيد صعب.', 'We start from how the work runs today.']) check(!ids(t).includes('price'), `not a price: ${t}`);
for (const t of ['ابعتلنا على info@mkautomation.com وهنرد عليك.', 'You can visit https://mkautomation.com for more.', 'موقعنا mk-automation.eg.', 'Call us on +20 100 555 1234.']) check(ids(t).includes('contact'), `an invented contact is flagged: ${t}`);
for (const t of ['كلّمنا واتساب +20 120 285 3088 أو marwanashraf410@gmail.com.', 'WhatsApp us on +20 120 285 3088.', 'We can connect an ASP.NET application.']) check(!ids(t).includes('contact'), `our own contact passes: ${t}`);
check(!problems('أيوه، بنربط مع monday.com لو فيه API.', context(['بنشتغل على monday.com'], ''), 'بنشتغل على monday.com').some((p) => p.id === 'contact'), 'a domain the visitor named may be said back');

// 2. search: an unrelated question is flagged weak, a real one is not; reranking puts the titled record first
for (const q of ['عايز حد يصمملي ديكور شقة', 'How much does a wedding photographer cost?']) check((await retrieve({}, null, q)).weak, `an unrelated question is flagged weak: ${q}`);
// a logo was unrelated until the owner's decision of 3 December 2026: design now comes through a partner company
check((await retrieve({}, null, 'Can you design a logo for my bakery?')).records.some((r) => r.id === 'capability.design-marketing'), 'a logo question finds the partner record');
for (const q of ['المخزون بين الفروع مش مظبوط', 'How do you handle multi-branch inventory in Odoo?']) check(!(await retrieve({}, null, q)).weak, `a real question is not flagged weak: ${q}`);
check((await retrieve({}, null, 'Support after go-live')).records[0].id.startsWith('playbook.impl-support'), 'the record whose title matches the question comes first');

// 3. consent at the server: preparing a request saves nothing
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
const prepare = (sql) => { const st = { sql, args: [] }; st.bind = (...a) => ((st.args = a), st); st.all = async () => (/^\s*SELECT|RETURNING/i.test(sql) ? { results: db.prepare(sql).all(...st.args) } : (db.prepare(sql).run(...st.args), { results: [] })); st.run = st.all; st.first = async () => db.prepare(sql).get(...st.args) ?? null; return st; };
const DB = { prepare, batch: async (l) => { db.exec('BEGIN'); const out = []; for (const s of l) out.push(await s.run()); db.exec('COMMIT'); return out; } };
cooldown.clear(); failures.clear(); resetState();
globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: 'جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"[NAME_1]","phone":"[PHONE_1]","need":"erp-odoo","summary":"x"}' } }] }));
const env = { ALLOWED_ORIGINS: SITE, GROQ_API_KEY: 'test', RATE_SALT: 'x'.repeat(40), DB };
const r = await worker.fetch(new Request('https://mario.test/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.32.0.1' }, body: JSON.stringify({ v: 2, conv: 'a'.repeat(16), messages: [{ role: 'user', content: 'اسمي منى ورقمي 01155667788 ابعتوا لي' }] }) }), env);
const body = await r.json();
check(/LEAD:/.test(body.reply) && db.prepare('SELECT COUNT(*) AS n FROM leads').get().n === 0, 'a reply that prepares a request saves no request: only the page sends it, after the visitor confirms');
check(!/LEAD:/.test((await (await worker.fetch(new Request('https://mario.test/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.32.0.2' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'اسمي منى ورقمي 01155667788' }] }) }), env)).json()).reply), 'pages without request cards (no "v": 2) never receive the request line');

// 4. deadlines and audio privacy
cooldown.clear(); failures.clear(); resetState();
globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: 'تمام، الجرد بيتعمل كل قد إيه؟' } }] }));
const hanging = { DB, ALLOWED_ORIGINS: SITE, GROQ_API_KEY: 'test', RATE_SALT: 'x'.repeat(40), AI: { run: (model) => (model.includes('bge') ? new Promise(() => {}) : Promise.resolve({ response: 'x' })) } };
const { KB_HASH } = await import('../worker/rag.js');
const KBN = (await import('../worker/kb.js')).default.records.length;
// a ready meaning index (2 numbers per record), so the question's own embedding is what hangs
db.prepare('INSERT OR REPLACE INTO kb_index (hash, part, dim, data, at) VALUES (?, 0, 2, ?, ?)').run(KB_HASH, Buffer.alloc(KBN * 2, 1).toString('base64'), new Date().toISOString());
const t0 = Date.now();
const rr = await worker.fetch(new Request('https://mario.test/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.32.0.3' }, body: JSON.stringify({ v: 2, messages: [{ role: 'user', content: 'المخزون بين الفروع' }] }) }), hanging);
check(rr.status === 200 && Date.now() - t0 < 8000, `a meaning search that never answers does not hold up the reply (took ${Date.now() - t0} ms)`);
let heard = [];
globalThis.fetch = async (url) => { heard.push(String(url)); return new Response(JSON.stringify({ text: 'سؤال' })); };
const ra = await worker.fetch(new Request('https://mario.test/transcribe?lang=ar', { method: 'POST', headers: { origin: SITE, 'content-type': 'audio/webm', 'cf-connecting-ip': '10.32.0.4' }, body: new Uint8Array(1000) }), { ...env, AI: { run: async () => ({ text: 'من كلاودفلير' }) }, PROVIDERS_OFF: 'groq-whisper-v3,groq-whisper-turbo' });
check(ra.status === 200 && heard.length === 0 && (await ra.json()).text === 'من كلاودفلير', 'audio respects PROVIDERS_OFF: the turned-off Groq models get no recording');

// 5. final phase: malicious request payloads, the health view holds no visitor data, the evaluation honours the
// provider switches
const leadReq = (payload, extra = {}) => worker.fetch(new Request('https://mario.test/lead', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.32.1.' + Math.floor(Math.random() * 200), ...extra }, body: typeof payload === 'string' ? payload : JSON.stringify(payload) }), env);
const base = { source: 'mario', name: 'Test', company: 'Co', phone: '01011112222', need: 'erp-odoo', message: 'x' };
check((await leadReq('{not json')).status === 400, 'a request that is not JSON is refused');
check((await leadReq({ ...base, name: ['a', 'b'] })).status === 400 && (await leadReq({ ...base, phone: { $ne: '' } })).status === 400, 'non-text fields are refused');
check((await leadReq({ ...base, message: 'x'.repeat(3001) })).status === 400, 'an over-long message is refused');
check((await leadReq('{"a":"' + 'x'.repeat(20000) + '"}', { 'content-length': '20020' })).status === 413, 'an oversized body is refused before it is read');
const sneaky = await leadReq({ ...base, phone: '01033334444', name: "Robert'); DROP TABLE leads;--", source: 'admin', status: 'won', id: 1 });
const row = db.prepare("SELECT name, source, status FROM leads WHERE phone = '01033334444'").get();
check(sneaky.status === 200 && row && row.name === "Robert'); DROP TABLE leads;--" && row.source === 'form' && row.status === 'new', 'SQL in a field is stored as text; source, status and id cannot be set by the visitor');
const { health } = await import('../worker/limits.js');
const h = JSON.stringify(await health(env));
check(!/0115|01155667788|منى|سؤال|المخزون/.test(h), 'the health data holds no message text, names or numbers');
cooldown.clear(); failures.clear(); resetState();
let asked = [];
globalThis.fetch = async (url, init) => { asked.push(JSON.parse(init.body).model); return new Response(JSON.stringify({ choices: [{ message: { content: 'تمام.' } }] })); };
const ev = await worker.fetch(new Request('https://mario.test/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.32.0.9', 'x-mario-eval': 'k'.repeat(32), 'x-mario-provider': 'groq-gpt-oss' }, body: JSON.stringify({ v: 2, messages: [{ role: 'user', content: 'سؤال' }] }) }), { ...env, EVAL_KEY: 'k'.repeat(32), EVAL_SHARED_QUOTA: '1', PROVIDERS_OFF: 'groq-gpt-oss' });
check(ev.status === 503 && asked.length === 0, 'the evaluation cannot reach a provider turned off by PROVIDERS_OFF');
// the evaluation's embed requests: only a signed request gets embeddings (each one spends neurons)
{
  let embedded = 0;
  // counts only the embed requests' texts (an unsigned request still embeds its chat question, as every visitor's does)
  const AI = { run: async (_m, { text }) => { if (text.join() === 'a,b') embedded += 2; return { data: text.map(() => [0.1, 0.2]) }; } };
  const embedReq = (key) => worker.fetch(new Request('https://mario.test/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '10.32.0.10', 'x-mario-embed': '1', ...(key ? { 'x-mario-eval': key } : {}) }, body: JSON.stringify({ v: 2, texts: ['a', 'b'], messages: [{ role: 'user', content: 'a' }] }) }), { ...env, AI, EVAL_KEY: 'k'.repeat(32) });
  const anon = await (await embedReq('')).json().catch(() => ({})), wrong = await (await embedReq('x'.repeat(32))).json().catch(() => ({}));
  check(!anon.vectors && !wrong.vectors && embedded === 0, 'an unsigned or wrongly signed request gets no embeddings and spends nothing on them');
  const signed = await (await embedReq('k'.repeat(32))).json();
  check(signed.vectors && signed.vectors.length === 2 && embedded === 2, 'a signed evaluation request gets the embeddings of its texts');
}

const { configProblems } = await import('../worker/limits.js');
check(configProblems({ ENVIRONMENT: 'staging', DB }).includes('rate-salt-missing') && !configProblems({ ENVIRONMENT: 'staging', DB, RATE_SALT: 'x'.repeat(40) }).length, 'staging gets the same protection checks as production');

// 6. the meaning index build is rationed: a failing build is not retried on every request, and across instances at most
// BUILDS_PER_DAY attempts a day (it once used up the account's daily neurons on staging)
{
  const { BUILDS_PER_DAY } = await import('../worker/rag.js?build=a');
  const ragA = await import('../worker/rag.js?build=a'), ragB = await import('../worker/rag.js?build=b');
  const db2 = new DatabaseSync(':memory:');
  db2.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
  const prep2 = (sql) => { const st = { sql, args: [] }; st.bind = (...a) => ((st.args = a), st); st.all = async () => (/^\s*SELECT|RETURNING/i.test(sql) ? { results: db2.prepare(sql).all(...st.args) } : (db2.prepare(sql).run(...st.args), { results: [] })); st.run = st.all; return st; };
  const DB2 = { prepare: prep2, batch: async (l) => { const out = []; for (const x of l) out.push(await x.run()); return out; } };
  let builds = 0;
  const AI = { run: async (model, input) => { if (Array.isArray(input.text) && input.text.length > 1) { builds++; throw new Error('4006: daily free allocation used up'); } throw new Error('4006'); } };
  const pending = [];
  const ctxW = { waitUntil: (p) => pending.push(p) };
  for (let i = 0; i < 10; i++) { await ragA.retrieve({ DB: DB2, AI }, ctxW, 'المخزون بين الفروع'); await ragB.retrieve({ DB: DB2, AI }, ctxW, 'المخزون بين الفروع'); await Promise.all(pending.splice(0)); }
  check(builds <= BUILDS_PER_DAY, `20 searches on two instances with a failing index build start at most ${BUILDS_PER_DAY} builds (started ${builds})`);
  const noDB = { DB: { prepare: () => ({ bind() { return this; }, all: async () => ({ results: [] }), run: async () => ({}) }), batch: async () => { throw new Error('no table'); } }, AI };
  builds = 0;
  const ragC = await import('../worker/rag.js?build=c');
  await ragC.retrieve(noDB, ctxW, 'stock'); await Promise.all(pending.splice(0));
  check(builds === 0, 'without the build counter in D1, no index build starts');
}

if (failed.length) { console.error(failed.map((f) => '✗ mario 3.2: ' + f).join('\n')); process.exit(1); }
console.log('✓ mario 3.2 checks passed');
