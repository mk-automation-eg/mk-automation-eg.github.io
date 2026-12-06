// Sales Intelligence Center against a real SQLite database (node:sqlite) loaded with worker/schema.sql: the feature
// switch, roles checked on the server (password owner, Cloudflare Access admin and sales), the migration, summaries
// that never add facts, the priority and its reasons, corrections with their change log, notes that a second click does
// not repeat, follow-up changes, the numbers against hand-counted data, filters, pages, unavailable numbers, failures,
// deletion, the brake, and a statement count that stays flat as the data grows.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/mario.js';
import { summaryOf, priorityOf, servicesOf, clearCache } from '../worker/intel.js';
import { cleanUp } from '../worker/limits.js';
import { forget } from '../worker/leads.js';

const failed = [];
const check = (ok, what) => { if (!ok) failed.push(what); };
const SCHEMA = readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8');
const UP = readFileSync(new URL('../worker/migrations/0004-sales-intel.sql', import.meta.url), 'utf8');
const DOWN = readFileSync(new URL('../worker/migrations/0004-sales-intel.down.sql', import.meta.url), 'utf8');
const BEFORE = SCHEMA.split('-- Sales Intelligence Center')[0];

function d1(schema = SCHEMA) {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  const stats = { statements: 0, fail: false };
  const exec = (sql, args) => {
    if (stats.fail) throw new Error('D1_ERROR: network connection lost');
    stats.statements++;
    if (/^\s*SELECT/i.test(sql) || /RETURNING/i.test(sql)) return { results: db.prepare(sql).all(...args) };
    const r = db.prepare(sql).run(...args);
    return { results: [], meta: { changes: Number(r.changes) } };
  };
  const prepare = (sql) => {
    const st = { sql, args: [] };
    st.bind = (...a) => ((st.args = a), st);
    st.all = async () => exec(sql, st.args);
    st.run = st.all;
    st.first = async () => exec(sql, st.args).results[0] ?? null;
    return st;
  };
  return {
    db, stats, prepare,
    async batch(list) {
      if (stats.fail) throw new Error('D1_ERROR: network connection lost');
      db.exec('BEGIN');
      try { const out = list.map((s) => exec(s.sql, s.args)); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}
const rows = (DB, sql, ...a) => DB.db.prepare(sql).all(...a);

// ---- Cloudflare Access sign-in, with a key made here and the certificate request answered locally
const keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', keys.publicKey)), kid: 'k1' };
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => (String(url).includes('.cloudflareaccess.com/cdn-cgi/access/certs') ? new Response(JSON.stringify({ keys: [jwk] })) : realFetch(url, init));
const b64 = (x) => Buffer.from(typeof x === 'string' ? x : new Uint8Array(x)).toString('base64url');
async function token(email) {
  const h = b64(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = b64(JSON.stringify({ aud: 'AUD', iss: 'https://team.cloudflareaccess.com', exp: Math.floor(Date.now() / 1000) + 3600, email }));
  return `${h}.${p}.${b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(`${h}.${p}`)))}`;
}
const BOSS = await token('boss@mk.test'), SAM = await token('sam@mk.test'), EVE = await token('eve@mk.test');

const base = { ALLOWED_ORIGINS: 'https://mk-automation-eg.github.io', RATE_SALT: 'x'.repeat(40), ADMIN_PASSWORD: 'p'.repeat(20), ACCESS_TEAM: 'team', ACCESS_AUD: 'AUD', ADMIN_EMAILS: 'boss@mk.test', SALES_EMAILS: 'sam@mk.test' };
const ORIGIN = 'https://mario.test';
// the summary cache belongs to one Worker instance with one database; here every test database starts clean
let lastDB = null;
const call = (env, path, { as = BOSS, body, origin = ORIGIN } = {}) => (env.DB !== lastDB && (clearCache(), (lastDB = env.DB)), worker.fetch(new Request(ORIGIN + path, {
  method: body === undefined ? 'GET' : 'POST',
  headers: { 'cf-access-jwt-assertion': as, origin, 'x-mk-admin': '1', 'content-type': 'application/json' },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
}), env));
const json = async (r) => ({ status: r.status, body: await r.json().catch(() => null) });

const today = new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();
const MSG = (o) => [o.summary || 'Needs a system', '', ...Object.entries(o).filter(([k]) => k !== 'summary').map(([k, v]) => `${k}: ${v}`), '', '- visitor line one'].join('\n');
function addLead(DB, o) {
  const r = DB.db.prepare('INSERT INTO leads (created_at, source, name, company, phone, email, need, message, details, page, lang, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(o.at || daysAgo(1), o.source || 'mario', o.name || 'Visitor', o.company || 'Co', o.phone || '01000000000', o.email || null, o.need || 'not-sure', o.message || '', o.details || null, '/', o.lang || 'ar', o.status || 'new');
  return Number(r.lastInsertRowid);
}

// ---- 1. the migration on an existing database: additive, safe to run twice, and its undo removes only what it added
{
  const m = new DatabaseSync(':memory:');
  m.exec(BEFORE);
  m.prepare("INSERT INTO leads (created_at, source, name, company, phone) VALUES ('2026-01-01T00:00:00Z', 'form', 'Old', 'Old Co', '01000000000')").run();
  m.prepare("INSERT INTO lead_progress (lead_id, stage, updated_at) VALUES (1, 'contacted', 'x')").run();
  m.exec(UP); m.exec(UP);
  const tables = m.prepare("SELECT name FROM sqlite_master WHERE type IN ('table', 'index')").all().map((x) => x.name);
  check(['lead_intel', 'lead_activity', 'lead_audit', 'lead_progress_stage', 'lead_progress_next', 'lead_audit_lead', 'lead_activity_lead'].every((t) => tables.includes(t)), 'the migration adds the three tables and four indexes');
  check(m.prepare('SELECT COUNT(*) AS n FROM leads').get().n === 1 && m.prepare('SELECT stage FROM lead_progress').get().stage === 'contacted', 'the migration keeps existing requests and their follow-up');
  check(m.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE name = '0004-sales-intel'").get().n === 1, 'the migration records itself once');
  m.exec(DOWN);
  const after = m.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((x) => x.name);
  check(!after.includes('lead_intel') && after.includes('leads') && after.includes('lead_progress') && m.prepare('SELECT COUNT(*) AS n FROM leads').get().n === 1, 'the undo removes only the new tables');
}

// ---- 2. the switch: off by default, and then nothing of the feature answers
{
  const DB = d1(), env = { ...base, DB };
  check((await call(env, '/admin/api/intel/summary')).status === 404, 'with SALES_INTEL off the endpoints do not exist');
  const page = await (await call(env, '/admin')).text();
  check(!page.includes('id="t-intel"') && !page.includes('id="p-intel"'), 'with SALES_INTEL off the tab is not on the page');
  check((await call(env, '/admin/api/leads')).status === 200, 'the requests list works as before with the switch off');
}

// ---- 3. roles, checked by the server
const DB = d1(), env = { ...base, DB, SALES_INTEL: '1' };
{
  check((await worker.fetch(new Request(ORIGIN + '/admin/api/intel/summary'), env)).status === 403, 'no sign-in, no numbers');
  check((await worker.fetch(new Request(ORIGIN + '/admin/api/health'), env)).status === 403, 'no sign-in, no Mario health either (owner decisions, voice, provider quotas)');
  check((await call(env, '/admin/api/intel/summary', { as: EVE })).status === 403, 'an Access email on neither list is refused');
  check((await call(env, '/admin/api/intel/summary', { as: SAM })).status === 200, 'a sales user opens the numbers');
  for (const [path, body] of [['/admin/api/chats'], ['/admin/api/health'], ['/admin/api/deletions'], ['/admin/api/visits'], ['/admin/api/forget', { contact: '01000000000' }], ['/admin/api/leads/1/delete', {}], ['/admin/api/chats/' + 'a'.repeat(20) + '/delete', {}]]) {
    check((await call(env, path, { as: SAM, body })).status === 403, `a sales user is refused ${path} on the server`);
  }
  check(rows(DB, "SELECT n FROM events WHERE name = 'admin:denied'")[0]?.n === 7, 'each refused staff request is counted');
  const salesPage = await (await call(env, '/admin', { as: SAM })).text();
  check(salesPage.includes('id="t-intel"') && !salesPage.includes('id="t-chats"') && !salesPage.includes('id="t-health"') && salesPage.includes("ROLE = 'sales'"), 'the sales page shows requests and the Sales Intelligence Center only');
  const bossPage = await (await call(env, '/admin', { as: BOSS })).text();
  check(bossPage.includes('id="t-intel"') && bossPage.includes('id="t-chats"'), 'the admin page has every tab');
  check((await call(env, '/admin/api/intel/leads/1/activity', { body: { kind: 'note', text: 'x', key: 'k'.repeat(10) }, origin: 'https://evil.example' })).status === 403, 'a change from another site is refused');
}

// ---- 4. a request through the site's own route reaches the dashboard
const leadReq = await worker.fetch(new Request(ORIGIN + '/lead', {
  method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'cf-connecting-ip': '10.9.9.9' },
  body: JSON.stringify({ source: 'mario', name: 'Mona', company: 'Mona Foods', phone: '01155667788', need: 'erp-odoo', lang: 'ar', details: 'Mario chat ' + 'c'.repeat(16),
    message: MSG({ summary: 'Odoo for 3 branches', Stage: 'high-intent', Industry: 'food trading', Challenge: 'stock differs between branches', 'Business impact': '10 hours a week', 'Current systems': 'Excel', Timeline: 'next month', Role: 'owner', 'First direction': 'Odoo inventory', 'Solution confidence': 'high' }) }),
}), env);
check(leadReq.status === 200, 'the site saves a request as before');
const monaId = rows(DB, "SELECT id FROM leads WHERE name = 'Mona'")[0].id;

// ---- 5. summaries keep only what is stored, and the priority explains itself
{
  const mona = rows(DB, 'SELECT * FROM leads WHERE id = ?', monaId)[0];
  const s = summaryOf(mona);
  check(s.facts.problem.value === 'stock differs between branches' && s.facts.problem.source === 'mario-summary', 'the problem comes from the request, marked as summarised by Mario');
  check(s.facts.requirements.value === '' && s.facts.requirements.source === '', 'a fact nobody gave stays empty');
  check(!('budget' in s.facts) && !JSON.stringify(s).includes('budget'), 'no budget field exists to invent');
  check(s.assessment.direction === 'Odoo inventory' && !('direction' in s.facts), "Mario's direction is an assessment, not a fact");
  check(s.said.length === 1 && s.said[0] === 'visitor line one', "the visitor's own lines are kept apart");
  check(s.priority === 'high' && s.reasons.find((r) => r.key === 'decider').ok, 'need, fit, decision maker, timeline and scope make it high, with the reasons');
  check(s.services.includes('odoo') && !s.services.includes('erp'), 'Odoo named in the request counts as Odoo');

  const contactOnly = { source: 'mario', need: 'not-sure', company: 'مش مذكورة', message: 'Wants a call' };
  const c = summaryOf(contactOnly);
  check(c.priority === 'not-qualified' && c.facts.company.value === '', 'contact details alone never qualify a request');
  check(c.next.key === 'understand-need', 'and the suggested step is to understand the need, not to drop it');
  check(priorityOf({ problem: 'stock is wrong' }, { source: 'mario', need: 'erp-odoo' }).level === 'low', 'a problem with little else is low, not rejected');
  check(priorityOf({ problem: 'stock is wrong', systems: 'Excel', impact: '10h' }, { source: 'mario', need: 'erp-odoo' }).level === 'medium', 'a problem with scope and impact is medium');
  check(summaryOf(mona, {}, { stage: 'not-fit' }).priority === 'not-qualified', 'the team marking it not a fit makes it not qualified');
  const form = summaryOf({ source: 'form', need: 'web-mobile', message: 'We need a booking website for our clinic', company: 'Clinic' });
  check(form.facts.problem.source === 'visitor' && form.services.includes('website') && !form.services.includes('web-mobile'), 'a form request keeps the visitor’s words as the problem');
  check(servicesOf('', 'نفسي في سيستم مرتبات وربط البصمة') .join() === 'payroll,fingerprint,integration', 'Arabic service words are recognised');
}

// ---- 6. corrections with a change log
{
  const r = await json(await call(env, `/admin/api/intel/leads/${monaId}/facts`, { as: SAM, body: { facts: { requirements: 'Arabic invoices', industry: 'food trading' } } }));
  check(r.status === 200 && r.body.changed === 1, 'only the changed fact is saved');
  const audit = rows(DB, 'SELECT * FROM lead_audit WHERE lead_id = ?', monaId);
  check(audit.length === 1 && audit[0].actor === 'sam@mk.test' && audit[0].field === 'requirements' && audit[0].before === '' && audit[0].after === 'Arabic invoices', 'the change log keeps who, what, before and after');
  const d = await json(await call(env, `/admin/api/intel/leads/${monaId}`, { as: SAM }));
  check(d.body.summary.facts.requirements.source === 'team' && d.body.summary.facts.requirements.by === 'sam@mk.test', 'a corrected fact shows it was the team');
  check(d.body.conv === null, 'a sales user does not get the conversation id');
  check((await json(await call(env, `/admin/api/intel/leads/${monaId}`))).body.conv === 'c'.repeat(16), 'an admin gets the conversation id');
  for (const bad of [{}, { facts: [] }, { facts: { budget: '1M' } }, { facts: { industry: 5 } }, { facts: { industry: 'x'.repeat(401) } }]) {
    check((await call(env, `/admin/api/intel/leads/${monaId}/facts`, { body: bad })).status === 400, 'a bad correction is refused: ' + JSON.stringify(bad).slice(0, 40));
  }
  check((await call(env, '/admin/api/intel/leads/99999/facts', { body: { facts: { industry: 'x' } } })).status === 404, 'a correction to a missing request is refused');
}

// ---- 7. notes and contact attempts: a repeated click is one entry
{
  const note = { kind: 'call', text: 'Called, asked for the scope', key: 'a1b2c3d4e5' };
  const a = await json(await call(env, `/admin/api/intel/leads/${monaId}/activity`, { as: SAM, body: note }));
  const b = await json(await call(env, `/admin/api/intel/leads/${monaId}/activity`, { as: SAM, body: note }));
  check(a.body.ok && !a.body.duplicate && b.body.duplicate, 'the same entry sent twice is saved once');
  check(rows(DB, 'SELECT COUNT(*) AS n FROM lead_activity').at(0).n === 1 && rows(DB, "SELECT COUNT(*) AS n FROM lead_audit WHERE action = 'activity'").at(0).n === 1, 'and logged once');
  for (const bad of [{ kind: 'sms', text: 'x', key: 'k'.repeat(10) }, { kind: 'note', text: '', key: 'k'.repeat(10) }, { kind: 'note', text: 'x', key: 'short' }, { kind: 'note', text: 'x'.repeat(1001), key: 'k'.repeat(10) }]) {
    check((await call(env, `/admin/api/intel/leads/${monaId}/activity`, { body: bad })).status === 400, 'a bad entry is refused: ' + bad.kind);
  }
}

// ---- 8. follow-up through the existing pipeline endpoint, now logged
{
  const r = await call(env, `/admin/api/leads/${monaId}/progress`, { as: SAM, body: { stage: 'meeting', assigned: 'Sam', next_action: 'Send scope', next_at: '2020-01-01' } });
  check(r.status === 200, 'a sales user moves a request to a meeting');
  const pa = rows(DB, "SELECT field, before, after FROM lead_audit WHERE action = 'progress' ORDER BY id");
  check(pa.map((x) => x.field).join() === 'stage,assigned,next_action,next_at' && pa[0].before === 'new' && pa[0].after === 'meeting', 'each changed follow-up field is logged');
  check(rows(DB, 'SELECT stage FROM lead_history WHERE lead_id = ?', monaId).map((x) => x.stage).join() === 'meeting', 'the stage history is kept as before');
  check((await call(env, '/admin/api/leads/99999/progress', { body: { stage: 'won' } })).status === 404, 'follow-up for a missing request is refused (no orphan rows)');
  check(rows(DB, 'SELECT COUNT(*) AS n FROM lead_progress WHERE lead_id = 99999')[0].n === 0, 'and nothing is written for it');
  const d = (await json(await call(env, `/admin/api/intel/leads/${monaId}`))).body;
  check(d.stage === 'meeting' && d.summary.next.key === 'team' && d.summary.next.text === 'Send scope', "the team's next step is shown before the suggested one");
  await call(env, `/admin/api/leads/${monaId}`, { body: { status: 'contacted', note: 'warm' } });
  check(rows(DB, "SELECT after FROM lead_audit WHERE action = 'note'")[0]?.after === 'warm', 'a note change on the requests tab is logged too');
}

// ---- 9. numbers against hand-counted data, filters and pages
const D2 = d1(), env2 = { ...base, DB: D2, SALES_INTEL: '1' };
{
  const mk = (i, o) => addLead(D2, { name: 'L' + i, ...o });
  // 30 requests in range: 10 high (Odoo, ar), 10 medium (CRM custom software, en), 10 not qualified (form, no need)
  for (let i = 0; i < 10; i++) mk(i, { need: 'erp-odoo', lang: 'ar', message: MSG({ Industry: 'factory', Challenge: 'stock', 'Current systems': 'Excel', 'Business impact': 'losses', Timeline: 'soon', Role: 'CEO', Stage: 'high-intent', Summary: 'Odoo' }) });
  for (let i = 10; i < 20; i++) mk(i, { need: 'custom-software', lang: 'en', message: MSG({ Industry: 'clinic', Challenge: 'follow-up of customers in a CRM', 'Current systems': 'paper', 'Business impact': 'lost patients' }) });
  for (let i = 20; i < 30; i++) mk(i, { source: 'form', need: 'not-sure', lang: 'ar', message: 'call me' });
  mk(99, { need: 'erp-odoo', at: daysAgo(200), message: MSG({ Challenge: 'old' }) });
  const ids = rows(D2, 'SELECT id FROM leads ORDER BY id').map((x) => x.id);
  D2.db.prepare("INSERT INTO lead_progress (lead_id, stage, next_at, updated_at) VALUES (?, 'won', NULL, 'x'), (?, 'lost', NULL, 'x'), (?, 'proposal', '2020-01-01', 'x')").run(ids[0], ids[10], ids[1]);
  D2.db.prepare("INSERT INTO lead_history (lead_id, at, stage) VALUES (?, 'x', 'contacted'), (?, 'x', 'meeting'), (?, 'x', 'won')").run(ids[10], ids[10], ids[0]);
  // conversations: 4 in range (one with 3 questions, two with 1), one too old to be kept
  const turn = D2.db.prepare('INSERT INTO chat_turns (conv, at, lang, question, answer) VALUES (?, ?, ?, ?, ?)');
  for (const q of ['بكام نظام أودو؟', 'وكام مدة؟', 'عندنا سيستم بالفعل']) turn.run('c1', daysAgo(2), 'ar', q, 'a');
  turn.run('c2', daysAgo(3), 'ar', 'need a website', 'a'); turn.run('c3', daysAgo(3), 'en', 'payroll system?', 'a');
  const c4 = 'a'.repeat(16);
  turn.run(c4, daysAgo(4), 'en', 'hello', 'a'); turn.run(c4, daysAgo(4), 'en', 'crm please', 'a');
  D2.db.prepare('UPDATE leads SET details = ? WHERE id = ?').run('Mario chat ' + c4, ids[0]);
  const ev = D2.db.prepare('INSERT INTO events (day, name, n) VALUES (?, ?, ?)');
  ev.run(daysAgo(2).slice(0, 10), 'lead:duplicate', 3); ev.run(daysAgo(5).slice(0, 10), 'lead:duplicate', 2); ev.run(daysAgo(2).slice(0, 10), 'search:weak', 4);
  ev.run(daysAgo(2).slice(0, 10), 'check:capability', 2); ev.run(daysAgo(2).slice(0, 10), 'check:price', 1);

  const s = (await json(await call(env2, '/admin/api/intel/summary'))).body;
  const k = s.kpis;
  check(k.submitted === 30 && k.high === 10 && k.qualified === 20 && k.unqualified === 10, 'requests, high, qualified and not-qualified match the data (30, 10, 20, 10)');
  check(k.won === 1 && k.lost === 1 && k.conversion === 3.3 && k.winRate === 50, 'won, lost and the rates match (1 of 30 = 3.3%, 1 of 2 closed = 50%)');
  check(k.conversations === 4 && k.engaged === 1 && s.themes.abandoned === 2 && k.chatToLead === 25, 'conversations, engaged, one-question conversations and conversations that ended in a request match (4, 1, 2, 1 of 4 = 25%)');
  check(k.duplicates === 5 && s.themes.weakSearch === 4 && s.themes.unsupported === 2 && s.themes.caught === 3, 'event-based numbers are summed over the period');
  check(k.overdue === 1, 'one follow-up is overdue');
  check(s.funnel.find((x) => x.key === 'followup').n === 3 && s.funnel.find((x) => x.key === 'visitors').n === null, 'the funnel counts requests that reached contact (3) and leaves visitors unavailable');
  check(s.stages.find((x) => x.key === 'new').n === 27, 'requests without a follow-up row count as new');
  const dem = Object.fromEntries(s.demand.requests.map((x) => [x.key, x.n]));
  check(dem.odoo === 10 && dem.crm === 10 && dem['custom-software'] === 10, 'service demand counts Odoo, CRM and custom software requests');
  const chatDem = Object.fromEntries(s.demand.conversations.map((x) => [x.key, x.n]));
  check(chatDem.odoo === 1 && chatDem.website === 1 && chatDem.payroll === 1 && chatDem.crm === 1, 'services asked about in conversations are counted once per conversation');
  const obj = Object.fromEntries(s.themes.objections.map((x) => [x.key, x.n]));
  check(obj.price === 1 && obj.time === 1 && obj['existing-system'] === 1, 'concerns are counted from the conversations');
  check(!JSON.stringify(s).includes('بكام نظام أودو'), 'the numbers carry no conversation text');

  const only = async (q) => (await json(await call(env2, '/admin/api/intel/summary?' + q))).body.kpis.submitted;
  check(await only('lang=en') === 10 && await only('service=crm') === 10 && await only('priority=high') === 10 && await only('stage=won') === 1 && await only('industry=clin') === 10 && await only('need=erp-odoo') === 10, 'filters by language, service, priority, stage, industry and need');
  check(await only(`from=${daysAgo(210).slice(0, 10)}&to=${daysAgo(150).slice(0, 10)}`) === 1, 'the date filter picks the older request only');
  const old = (await json(await call(env2, `/admin/api/intel/summary?from=${daysAgo(210).slice(0, 10)}&to=${daysAgo(150).slice(0, 10)}`))).body;
  check(old.kpis.conversations === null && old.unavailable.conversations.reason === 'retention' && old.kpis.duplicates === null && old.themes.objections === null, 'a period older than the kept conversations and counters shows them as unavailable, not 0');
  const span = (await json(await call(env2, `/admin/api/intel/summary?from=${daysAgo(210).slice(0, 10)}&to=${today}`))).body;
  check(span.kpis.conversations === 4 && span.unavailable.conversations.partial === true && span.kpis.duplicates === 5 && span.unavailable.events.partial === true, 'a period that starts before the kept rows is counted and marked partial, with the date it starts');
  check(!s.unavailable.conversations && s.unavailable.events.partial, 'the default 30 days: conversations complete, counters partial (they start 5 days ago)');
  check((await call(env2, `/admin/api/intel/summary?from=${today}&to=${daysAgo(3).slice(0, 10)}`)).status === 400 && (await call(env2, `/admin/api/intel/summary?from=2020-01-01&to=${today}`)).status === 400, 'a reversed or longer-than-a-year period is refused');

  const p1 = (await json(await call(env2, '/admin/api/intel/leads'))).body, p2 = (await json(await call(env2, '/admin/api/intel/leads?page=2'))).body;
  check(p1.total === 30 && p1.items.length === 25 && p2.items.length === 5 && p1.pages === 2, 'pages of 25');
  check(new Set([...p1.items, ...p2.items].map((x) => x.id)).size === 30, 'no request appears on two pages');
  check((await json(await call(env2, '/admin/api/intel/leads?overdue=1'))).body.total === 1 && (await json(await call(env2, '/admin/api/intel/leads?q=l15'))).body.total === 1, 'overdue and search');
  check(!('message' in p1.items[0]) && !('phone' in p1.items[0]), 'the list carries no message or phone');
  check((await json(await call(env2, '/admin/api/intel/leads?page=9999'))).body.page === 200, 'the page number is capped');

  const E = d1(), empty = (await json(await call({ ...base, DB: E, SALES_INTEL: '1' }, '/admin/api/intel/summary'))).body;
  check(empty.kpis.submitted === 0 && empty.kpis.conversion === null && empty.kpis.conversations === 0 && empty.kpis.duplicates === null && empty.unavailable.events.reason === 'no-events', 'an empty database gives 0 requests, no rate and unavailable counters');
}

// ---- 10. statements per request stay flat as the data grows (no query per request)
{
  const count = async (n) => {
    const X = d1();
    for (let i = 0; i < n; i++) addLead(X, { name: 'P' + i, need: 'erp-odoo', message: MSG({ Challenge: 'stock', Industry: 'retail' }) });
    for (let i = 0; i < n * 3; i++) X.db.prepare('INSERT INTO chat_turns (conv, at, lang, question, answer) VALUES (?, ?, ?, ?, ?)').run('v' + (i % n), daysAgo(1), 'ar', 'odoo?', 'a');
    const e = { ...base, DB: X, SALES_INTEL: '1' };
    const before = X.stats.statements, t = performance.now();
    await call(e, '/admin/api/intel/summary?lang=ar');
    return { statements: X.stats.statements - before, ms: performance.now() - t, X };
  };
  const small = await count(20), big = await count(3000);
  check(small.statements === big.statements, `the summary runs the same number of statements for 20 and 3000 requests (${small.statements} and ${big.statements})`);
  check(big.ms < 3000, `3000 requests and 9000 turns summarised in ${Math.round(big.ms)} ms`);
  const plan = (sql) => big.X.db.prepare('EXPLAIN QUERY PLAN ' + sql).all().map((x) => x.detail).join(' | ');
  const lp = plan("SELECT l.id FROM leads l LEFT JOIN lead_progress p ON p.lead_id = l.id LEFT JOIN lead_intel i ON i.lead_id = l.id WHERE l.created_at >= '2026' AND l.created_at < '2027' ORDER BY l.created_at DESC LIMIT 5001");
  const tp = plan("SELECT conv, lang, question FROM chat_turns WHERE at >= '2026' AND at < '2027' LIMIT 20001");
  check(/leads_created/.test(lp) && /chat_turns_at/.test(tp), `the period reads use the date indexes (${lp}; ${tp})`);
  console.log(`  performance: ${small.statements} statements per summary; 3000 requests + 9000 turns in ${Math.round(big.ms)} ms (local SQLite)`);
  const t2 = performance.now(); await call({ ...base, DB: big.X, SALES_INTEL: '1' }, '/admin/api/intel/summary?lang=ar');
  console.log(`  repeated within 60 s: ${Math.round(performance.now() - t2)} ms (cached in the instance)`);
}

// ---- 11. failures stay inside the dashboard
{
  const old = d1(BEFORE), e = { ...base, DB: old, SALES_INTEL: '1' };
  const id = addLead(old, { message: MSG({ Challenge: 'x' }) });
  const r = await json(await call(e, '/admin/api/intel/summary'));
  check(r.status === 503 && r.body.error === 'intel tables missing', 'switched on before the migration: a clear 503, not a crash');
  check((await call(e, '/admin/api/leads')).status === 200, 'the requests list still works');
  check((await call(e, `/admin/api/leads/${id}/progress`, { body: { stage: 'contacted' } })).status === 200 && rows(old, 'SELECT stage FROM lead_progress')[0].stage === 'contacted', 'a follow-up change is saved even when its log cannot be written');
  check(rows(old, "SELECT n FROM events WHERE name = 'intel:audit-failed'")[0]?.n === 1, 'and the missing log is counted');
  const down = d1(), de = { ...base, DB: down, SALES_INTEL: '1' };
  await call(de, '/admin/api/intel/summary');
  down.stats.fail = true; clearCache();
  const f = await call(de, '/admin/api/intel/summary?lang=en');
  check(f.status === 503, 'a database failure gives a 503 for the dashboard');
  check(!readFileSync(new URL('../worker/mario.js', import.meta.url), 'utf8').includes('intel.js'), "Mario's chat code does not load the dashboard");
}

// ---- 12. deletion and retention take the new rows too
{
  check((await forget({ DB }, '01155667788')).leads === 1, 'forgetting the visitor deletes the request');
  check(['lead_intel', 'lead_activity', 'lead_audit'].every((t) => rows(DB, `SELECT COUNT(*) AS n FROM ${t} WHERE lead_id = ?`, monaId)[0].n === 0), 'and its corrections, notes and change log');
  const R = d1(), id = addLead(R, { at: daysAgo(400) });
  R.db.prepare("INSERT INTO lead_activity (lead_id, key, at, actor, kind, text) VALUES (?, 'kkkkkkkkkk', 'x', 'a', 'note', 't')").run(id);
  await cleanUp({ DB: R, LEAD_RETENTION_DAYS: '365' });
  check(rows(R, 'SELECT COUNT(*) AS n FROM lead_activity')[0].n === 0 && rows(R, 'SELECT COUNT(*) AS n FROM leads')[0].n === 0, 'the daily clean-up removes the notes of requests past their retention');
}

// ---- 13. the brake: 60 changes a minute per person
{
  const B = d1(), be = { ...base, DB: B, SALES_INTEL: '1' }, id = addLead(B, {});
  let last = 0;
  for (let i = 0; i < 61; i++) last = (await call(be, `/admin/api/intel/leads/${id}/activity`, { body: { kind: 'note', text: 'n' + i, key: 'key-' + String(i).padStart(6, '0') } })).status;
  check(last === 429, 'the 61st change in a minute waits');
  check(!JSON.stringify(rows(B, 'SELECT k FROM counters')).includes('boss@mk.test'), 'the brake keeps a keyed hash, not the email');
}

globalThis.fetch = realFetch;
if (failed.length) { console.error('✗ sales intelligence checks failed:\n  - ' + failed.join('\n  - ')); process.exit(1); }
console.log('✓ sales intelligence checks passed');
