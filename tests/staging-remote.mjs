// Remote checks on the staging Worker (never production): the chat when no model is available, requests (valid,
// duplicate at the same moment, malicious, the daily limit) and the admin side (sign-in, permissions, follow-up,
// health, deletion, lock-out after wrong passwords). Synthetic data only: names start with "Synthetic", phones are
// 0100000xxxx, emails end in @example.com. Writes tests/evidence/staging-remote.json.
//   MARIO_URL=https://mk-mario-staging.<account>.workers.dev/chat MARIO_EVAL_KEY=<key> STAGING_ADMIN_PASSWORD=<pw> node tests/staging-remote.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const URL_ = process.env.MARIO_URL, KEY = process.env.MARIO_EVAL_KEY, PW = process.env.STAGING_ADMIN_PASSWORD;
if (!URL_ || !KEY || !PW || !/staging/.test(URL_)) { console.error('set MARIO_URL (a staging Worker), MARIO_EVAL_KEY and STAGING_ADMIN_PASSWORD'); process.exit(2); }
const BASE = new URL(URL_).origin, SITE = 'https://mk-automation-eg.github.io';
const results = [];
const report = (what, ok, detail = '') => { results.push({ what, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${what}${detail ? ': ' + detail : ''}`); };
const timed = async (p) => { const t = Date.now(); const r = await p; return [r, Date.now() - t]; };
const post = (path, body, headers = {}) => fetch(BASE + path, { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const run = Date.now().toString().slice(-6);

// 1. the chat with no model available (staging has no provider keys and no AI binding): an honest 503, the reason
// visible only to the signed evaluation request
let [r, ms] = await timed(post('/chat', { v: 2, messages: [{ role: 'user', content: 'Synthetic test question about stock' }] }));
report('chat with no model available answers 503 "unavailable"', r.status === 503 && (await r.json()).error === 'unavailable', `${ms} ms`);
r = await post('/chat', { v: 2, messages: [{ role: 'user', content: 'Synthetic test question' }] }, { 'x-mario-eval': KEY });
const dbg = (await r.json()).debug || {};
report('the evaluation sees why: every provider skipped, none called', r.status === 503 && (dbg.errors || []).length >= 7 && dbg.errors.every((e) => /skipped|off by configuration/.test(e)), (dbg.errors || []).slice(0, 2).join('; '));
r = await post('/chat', { v: 2, messages: [{ role: 'user', content: 'x' }] }, { origin: 'https://evil.example' });
report('another site is refused', r.status === 403);
r = await post('/chat', '{"messages":' + JSON.stringify([{ role: 'user', content: 'x'.repeat(801) }]) + '}');
report('a message over 800 characters is refused', r.status === 400);

// 2. requests: one valid with SQL in a field, four confirmations of another at the same moment, malicious payloads, the limit
const lead = (over) => ({ source: 'mario', name: `Synthetic Test ${run}`, company: 'Synthetic Co', phone: `0100000${run.slice(-4)}`, need: 'erp-odoo', message: `Synthetic\n\nIndustry: retail\nChallenge: synthetic stock gap\nCurrent systems: Excel\nBusiness impact: synthetic`, details: `Mario chat ${'a'.repeat(10)}${run}`, lang: 'ar', ...over });
[r, ms] = await timed(post('/lead', lead({ name: `Synthetic'); DROP TABLE leads;-- ${run}` })));
report('a valid request is saved', r.status === 200 && (await r.json()).ok === true, `${ms} ms`);
const twins = await Promise.all(Array.from({ length: 4 }, () => post('/lead', lead({ phone: `0100001${run.slice(-4)}`, email: `synthetic${run}@example.com` })).then((x) => x.json())));
report('4 confirmations at the same moment save one request', twins.filter((x) => x.ok && !x.duplicate).length === 1 && twins.filter((x) => x.duplicate).length === 3);
report('a request that is not JSON is refused', (await post('/lead', '{bad')).status === 400);
report('non-text fields are refused', (await post('/lead', lead({ name: { $gt: '' } }))).status === 400);
report('an oversized request is refused', (await post('/lead', '{"a":"' + 'x'.repeat(17000) + '"}')).status === 413);
r = await post('/lead', lead({ phone: `0100002${run.slice(-4)}` }));
report('the 6th request of the day from one visitor is refused', r.status === 429, `status ${r.status}`);

// 3. admin: sign-in, permissions, data, follow-up, health, deletion
report('the admin data needs a sign-in', (await fetch(BASE + '/admin/api/leads')).status === 403);
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=' + encodeURIComponent(PW) });
const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
report('the right password signs in', login.status === 303 && cookie.startsWith('mk_admin='));
const admin = (path, body, origin = BASE) => fetch(BASE + path, { method: body === undefined ? 'GET' : 'POST', headers: { cookie, origin, 'x-mk-admin': '1', 'content-type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const list = await (await admin('/admin/api/leads')).json();
const mine = (list.leads || []).filter((l) => String(l.name).includes(run));
report('both synthetic requests are listed, SQL stored as text, source and status set by the server', mine.length === 2 && mine.some((l) => l.name.includes('DROP TABLE')) && mine.every((l) => l.status === 'new' && l.source === 'mario'));
report('the request carries qualification, discovery and confidence', mine.every((l) => /Qualification: .*\nDiscovery: .*\nSolution confidence: /.test(l.details || '')));
const id = mine[0] && mine[0].id;
report('the follow-up is saved', (await admin(`/admin/api/leads/${id}/progress`, { stage: 'meeting', assigned: 'Synthetic owner', next_action: 'synthetic', next_at: '2026-12-10' })).status === 200);
report('the follow-up cannot be changed from another site', (await admin(`/admin/api/leads/${id}/progress`, { stage: 'won' }, 'https://evil.example')).status === 403);
const after = await (await admin('/admin/api/leads')).json();
report('the stage and its history are kept', (after.progress || []).some((p) => p.lead_id === id && p.stage === 'meeting') && (after.history || []).some((h) => h.lead_id === id && h.stage === 'meeting'));
const health = await (await admin('/admin/api/health')).json();
report('the health view answers without visitor data', health.mode === 'NORMAL' && !health.problems.length && !JSON.stringify(health).includes(run), `mode ${health.mode}`);
const gone = await (await admin('/admin/api/forget', { contact: `0100001${run.slice(-4)}` })).json();
report("deleting a visitor's data removes their request and logs it", gone.ok && gone.leads === 1 && gone.external.includes('web3forms-email'));
const dels = await (await admin('/admin/api/deletions')).json();
report('the deletion log holds counts, not the contact', dels.deletions.length > 0 && !JSON.stringify(dels).includes(run.slice(-4) + '@') && !JSON.stringify(dels).includes(`0100001${run.slice(-4)}`));
await admin('/admin/api/forget', { contact: `0100000${run.slice(-4)}` }); // the other synthetic request goes too

// 4. last: five wrong passwords lock this address out of the sign-in for 15 minutes
let locked = 0;
for (let i = 0; i < 6; i++) locked = (await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=wrong-synthetic-password-' + i })).status;
report('the 6th wrong password is locked out', locked === 429, `status ${locked}`);

const summary = { at: new Date().toISOString(), url: URL_.replace(/\/\/[^.]+-mk-mario/, '//<version>-mk-mario'), passed: results.filter((x) => x.ok).length, of: results.length, results };
mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
writeFileSync(new URL('./evidence/staging-remote.json', import.meta.url), JSON.stringify(summary, null, 1));
console.log(`${summary.passed}/${summary.of} passed`);
process.exit(summary.passed === summary.of ? 0 : 1);
