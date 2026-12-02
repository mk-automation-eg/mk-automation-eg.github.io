// Mario 3.2 checks (providers mocked, SQLite for D1): the claim rules the 2.1 human review called for, the no-answer
// detection and title reranking of the search, and consent at the server: a reply that prepares a request saves
// nothing; only the page's /lead call, after the visitor confirms, does.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { cooldown, failures } from '../worker/mario.js';
import { resetState } from '../worker/limits.js';
import { problems } from '../worker/guard.js';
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

// 2. search: an unrelated question is flagged weak, a real one is not; reranking puts the titled record first
for (const q of ['Can you design a logo for my bakery?', 'عايز حد يصمملي ديكور شقة', 'How much does a wedding photographer cost?']) check((await retrieve({}, null, q)).weak, `an unrelated question is flagged weak: ${q}`);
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

if (failed.length) { console.error(failed.map((f) => '✗ mario 3.2: ' + f).join('\n')); process.exit(1); }
console.log('✓ mario 3.2 checks passed');
