// Leads: the contact form saves each confirmed inquiry here (D1 database, binding DB), and the owner works them on
// the admin page. Only the site may add a lead; only a signed-in admin (access.js) may read, update or delete one.
import { adminEmail } from './access.js';
import { passwordUser, login, loginPage, logout } from './password.js';
import { adminPage } from './admin-page.js';
import { visits } from './visits.js';
import { take, leadChecks, count, health, retentionDays, contactId, day } from './limits.js';

const STATUSES = ['new', 'contacted', 'proposal', 'won', 'lost'];
const FIELDS = { name: [2, 120], company: [2, 160], phone: [0, 30], email: [0, 160], need: [0, 60], message: [0, 3000], details: [0, 600], page: [0, 200], lang: [0, 2] };

const reply = (body, status, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

// a lead the site may send: required fields present, every field a short string, a phone with enough digits or,
// when the visitor gave Mario only an email, a valid email
export function cleanLead(input) {
  if (!input || typeof input !== 'object') return null;
  const out = { source: input.source === 'mario' ? 'mario' : 'form' };
  for (const [k, [min, max]] of Object.entries(FIELDS)) {
    const v = input[k] === undefined || input[k] === null ? '' : input[k];
    if (typeof v !== 'string') return null;
    const s = v.trim();
    if (s.length < min || s.length > max) return null;
    out[k] = s;
  }
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(out.email)) return null;
  const digits = out.phone.replace(/\D/g, '').length;
  if (digits < 8 && !(digits === 0 && out.email)) return null;
  return out;
}

// how ready a request from Mario is, from the brief he wrote ("Industry: ...", "Challenge: ..."), with the reasons:
// a phone number alone never makes a request high-intent
const DECIDER = /owner|founder|ceo|c[ft]o|general manager|managing|director|partner|head of|manager|صاحب|مالك|مؤسس|مدير|شريك|رئيس/i;
export function qualify(text) {
  const f = (k) => ((new RegExp(`^${k}:[ \t]*(.+)$`, 'mi').exec(text || '') || [])[1] || '').trim();
  const v = { industry: f('Industry'), challenge: f('Challenge'), impact: f('Business impact'), systems: f('Current systems'), timeline: f('Timeline'), role: f('Role'), stage: f('Stage') };
  const known = [v.industry && 'industry', v.challenge && 'problem', v.impact && 'business impact', v.systems && 'current systems', v.timeline && 'timeline', DECIDER.test(v.role) && 'decision maker'].filter(Boolean);
  const missing = [!v.industry && 'industry', !v.challenge && 'problem', !v.impact && 'business impact', !v.systems && 'current systems'].filter(Boolean);
  let level = 'not qualified yet';
  if (v.challenge && v.industry && (v.impact || v.systems)) {
    level = (v.timeline || /high-intent/i.test(v.stage)) && DECIDER.test(v.role) ? 'high-intent' : 'qualified';
  } else if (v.challenge || v.industry) level = 'exploratory';
  return { level, why: `${known.length ? 'known: ' + known.join(', ') : 'no business need described yet'}${missing.length ? '; missing: ' + missing.join(', ') : ''}` };
}

// discovery quality: how much of what matters for this kind of need is known. Not every field matters for every need
// (a website needs no current systems; an integration needs the systems and how they connect).
const RELEVANT = {
  'erp-odoo': ['industry', 'challenge', 'systems', 'impact'], 'system-integration': ['challenge', 'systems', 'integrations'],
  'ai-agents': ['challenge', 'systems', 'impact'], 'business-automation': ['challenge', 'systems', 'impact'],
  'custom-software': ['industry', 'challenge', 'impact'], 'business-intelligence': ['challenge', 'systems'],
  'web-mobile': ['challenge'], 'not-sure': ['industry', 'challenge', 'impact'],
};
const FIELD = { industry: 'Industry', challenge: 'Challenge', impact: 'Business impact', systems: 'Current systems', integrations: 'Integrations', pending: 'Open questions', confidence: 'Solution confidence' };
const field = (text, k) => ((new RegExp(`^${FIELD[k]}:[ \t]*(.+)$`, 'mi').exec(text || '') || [])[1] || '').trim();
export function discovery(text, need) {
  const want = RELEVANT[need] || RELEVANT['not-sure'];
  const missing = want.filter((k) => !field(text, k));
  return { known: want.length - missing.length, of: want.length, missing };
}
// solution confidence, as Mario stated it and as the brief supports it: a direction without a known problem is low;
// an integration still waiting on the other system's API or export is unconfirmed; "high" with gaps is moderate
const LEVELS = ['high', 'moderate', 'low', 'unconfirmed'];
export function confidence(text, need) {
  const said = field(text, 'confidence').toLowerCase();
  let c = LEVELS.includes(said) ? said : 'moderate';
  if (!field(text, 'challenge')) c = 'low';
  else if (/api|export|integrat|ربط|تكامل|feasib|يتأكد/i.test(field(text, 'pending')) && (field(text, 'integrations') || need === 'system-integration')) c = 'unconfirmed';
  else if (c === 'high' && discovery(text, need).missing.length) c = 'moderate';
  return c;
}

// the same person sending the same request again on the same day (a double click, a second confirm, the form after the
// chat) is one request. One atomic count per contact (keyed hash of the mobile's last 9 digits and of the email): the
// first request gets 1 and is saved, any other gets 2 or more, even when they arrive at the same moment
const tailOf = (p) => String(p || '').replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '').slice(-9);
async function firstToday(env, lead, now) {
  const keys = [];
  if (tailOf(lead.phone).length >= 8) keys.push(await contactId(env, 'phone:' + tailOf(lead.phone)));
  if (lead.email) keys.push(await contactId(env, 'email:' + lead.email.toLowerCase()));
  const res = await env.DB.batch(keys.map((k) => env.DB.prepare('INSERT INTO counters (k, n, until) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n').bind(`dup:${k}:${day(now)}`, now + 2 * 864e5)));
  return res.every((r) => ((r.results || [])[0] || { n: 1 }).n === 1);
}
const sameContact = (a, b) => {
  const d = (p) => String(p || '').replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '').slice(-9);
  return (d(a.phone).length >= 8 && d(a.phone) === d(b.phone)) || (a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase());
};

export async function addLead(request, env, cors, opts = {}) {
  if (!env.DB) return reply({ error: 'no database' }, 503, cors);
  const now = opts.now || Date.now(), later = opts.later || ((p) => p);
  if (Number(request.headers.get('content-length') || 0) > 16000) return reply({ error: 'too large' }, 413, cors);
  let body;
  try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400, cors); }
  const lead = cleanLead(body);
  if (!lead) { later(count(env, ['lead:invalid'])); return reply({ error: 'bad request' }, 400, cors); }
  if (opts.id) {
    try {
      const { over } = await take(env, leadChecks(opts.id, now), now);
      if (over) { later(count(env, ['lead:limited'])); return reply({ error: 'busy' }, 429, cors); }
    } catch { console.log('mario: lead brake not read from D1'); }
  }
  try {
    if (!(await firstToday(env, lead, now))) { later(count(env, ['lead:duplicate'])); return reply({ ok: true, duplicate: true }, 200, cors); }
    const q = lead.source === 'mario' ? qualify(lead.message) : null;
    const dq = lead.source === 'mario' ? discovery(lead.message, lead.need) : null;
    const details = [lead.details, q && `Qualification: ${q.level} (${q.why})`,
      dq && `Discovery: ${dq.known}/${dq.of}${dq.missing.length ? ' (missing: ' + dq.missing.join(', ') + ')' : ''}`,
      q && `Solution confidence: ${confidence(lead.message, lead.need)}`].filter(Boolean).join('\n');
    await env.DB.prepare('INSERT INTO leads (created_at, source, name, company, phone, email, need, message, details, page, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(new Date(now).toISOString(), lead.source, lead.name, lead.company, lead.phone, lead.email || null, lead.need || null, lead.message || null, details || null, lead.page || null, lead.lang || null)
      .run();
    later(count(env, ['lead:saved', ...(q ? [`lead:${q.level}`] : [])]));
    return reply({ ok: true }, 200, cors);
  } catch {
    // the page also sends the request by email (Web3Forms), so the visitor is told it arrived only if that one did
    later(count(env, ['lead:error']));
    return reply({ error: 'not saved' }, 503, cors);
  }
}

// everything kept about one visitor, found by the mobile number or email they gave: their requests, and every Mario
// conversation that holds that contact or is linked to one of their requests ("Mario chat <id>")
export async function forget(env, contact) {
  const c = String(contact || '').trim().slice(0, 160);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) ? c.toLowerCase() : '';
  const tail = c.replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '').slice(-9);
  if (!email && tail.length < 8) return null;
  const probe = { phone: email ? '' : tail, email };
  const { results: leads } = await env.DB.prepare('SELECT id, phone, email, details FROM leads').all();
  const mine = (leads || []).filter((l) => sameContact(l, probe));
  const convs = new Set(mine.map((l) => (/Mario chat ([a-f0-9-]{16,40})/.exec(l.details || '') || [])[1]).filter(Boolean));
  // a phone can be typed with spaces or dashes, so rows holding its last four digits are read and compared in full
  const like = '%' + (email || tail.slice(-4)) + '%';
  const { results: turns } = await env.DB.prepare('SELECT DISTINCT conv, question FROM chat_turns WHERE question LIKE ?').bind(like).all();
  for (const t of turns || []) {
    const q = String(t.question).replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
    if (email ? q.toLowerCase().includes(email) : q.replace(/\D/g, '').includes(tail)) convs.add(t.conv);
  }
  // the duplicate counters hold only a keyed hash of the contact, but they go too
  const dupKeys = [];
  if (tail.length >= 8) dupKeys.push(await contactId(env, 'phone:' + tail));
  if (email) dupKeys.push(await contactId(env, 'email:' + email));
  // what this app cannot delete itself: the request email sent through Web3Forms (in the team inbox and in Web3Forms'
  // submission history, kept up to 3 years under its policy) and what AI providers keep under their own terms. The log
  // holds counts and these reminders, never the deleted contact.
  const external = mine.length ? 'web3forms-email' : '';
  const stmts = [
    ...mine.flatMap((l) => ['leads WHERE id', 'lead_progress WHERE lead_id', 'lead_history WHERE lead_id'].map((t) => env.DB.prepare(`DELETE FROM ${t} = ?`).bind(l.id))),
    ...[...convs].map((v) => env.DB.prepare('DELETE FROM chat_turns WHERE conv = ?').bind(v)),
    ...dupKeys.map((k) => env.DB.prepare('DELETE FROM counters WHERE k LIKE ?').bind(`dup:${k}:%`)),
    env.DB.prepare('INSERT INTO deletions (at, leads, conversations, external) VALUES (?, ?, ?, ?)').bind(new Date().toISOString(), mine.length, convs.size, external || null),
  ];
  await env.DB.batch(stmts);
  return { leads: mine.length, conversations: convs.size, external: external ? [external] : [] };
}

// the sales follow-up of each request: stage, who follows it, the next action and, when lost, why. leads.status keeps
// its five values for the older pages; each stage change is also written to lead_history, so the funnel can be read
export const STAGES = ['new', 'attempted', 'contacted', 'qualified', 'meeting', 'proposal', 'won', 'lost', 'not-fit'];
const LEGACY = { new: 'new', attempted: 'new', contacted: 'contacted', qualified: 'contacted', meeting: 'contacted', proposal: 'proposal', won: 'won', lost: 'lost', 'not-fit': 'lost' };
export const LOST_REASONS = ['price', 'timing', 'no-response', 'competitor', 'not-a-fit', 'no-budget', 'other'];
async function setProgress(env, id, body) {
  if (!STAGES.includes(body.stage)) return 'bad stage';
  const text = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
  const lost = ['lost', 'not-fit'].includes(body.stage) ? (LOST_REASONS.includes(body.lost_reason) ? body.lost_reason : 'other') : null;
  const nextAt = typeof body.next_at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.next_at) ? body.next_at : null;
  const now = new Date().toISOString();
  const { results } = await env.DB.prepare('SELECT stage FROM lead_progress WHERE lead_id = ?').bind(id).all();
  const before = (results || [])[0] ? results[0].stage : 'new';
  await env.DB.batch([
    env.DB.prepare('INSERT OR REPLACE INTO lead_progress (lead_id, stage, assigned, next_action, next_at, lost_reason, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, body.stage, text(body.assigned, 60), text(body.next_action, 200), nextAt, lost, now),
    ...(before !== body.stage ? [env.DB.prepare('INSERT INTO lead_history (lead_id, at, stage) VALUES (?, ?, ?)').bind(id, now, body.stage)] : []),
    env.DB.prepare('UPDATE leads SET status = ? WHERE id = ?').bind(LEGACY[body.stage], id),
  ]);
  return '';
}

// /admin and /admin/api/...: every request must carry a valid sign-in, either Cloudflare Access (access.js) or the
// password session (password.js); changes must also come from the admin page itself (same origin plus a custom
// header no other site can send)
export async function admin(request, env, url) {
  if (url.pathname === '/admin/login') return request.method === 'POST' ? login(request, env, url) : loginPage(env);
  if (url.pathname === '/admin/logout' && request.method === 'POST') return logout();
  const email = (await adminEmail(request, env)) || (await passwordUser(request, env));
  if (!email) {
    const isPage = url.pathname === '/admin' || url.pathname === '/admin/';
    if (isPage && env.ADMIN_PASSWORD) return new Response(null, { status: 303, headers: { location: '/admin/login', 'cache-control': 'no-store' } });
    return new Response('Not allowed', { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  if (url.pathname === '/admin' || url.pathname === '/admin/') {
    const nonce = crypto.randomUUID().replace(/-/g, '');
    return new Response(adminPage(nonce, env.GOATCOUNTER_SITE ? `https://${env.GOATCOUNTER_SITE}.goatcounter.com` : '', email === 'owner', retentionDays(env)), {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`,
        'x-frame-options': 'DENY',
        'referrer-policy': 'same-origin',
      },
    });
  }
  if (url.pathname === '/admin/api/visits' && request.method === 'GET') {
    const days = url.searchParams.get('days') === '30' ? 30 : 7;
    try { return reply(await visits(env, days), 200); } catch (e) { return reply({ error: 'goatcounter', status: e.status || 0 }, 502); }
  }
  if (!env.DB) return reply({ error: 'no database' }, 503);
  const fromAdminPage = request.headers.get('x-mk-admin') === '1' && request.headers.get('origin') === url.origin;
  if (url.pathname === '/admin/api/health' && request.method === 'GET') {
    try {
      // which providers the privacy switches leave on, and why the others are off, for the health view
      const { PROVIDERS, STT, allowed } = await import('./mario.js');
      const routing = [...PROVIDERS, ...STT].map((p) => ({ name: p.name, on: allowed(env, p), trains: p.privacy ? p.privacy.trains : 'unknown', plan: p.privacy ? p.privacy.plan : '' }));
      return reply({ ...(await health(env)), routing, noTraining: env.NO_TRAINING_PROVIDERS === '1' }, 200);
    } catch { return reply({ error: 'health tables missing' }, 503); }
  }
  if (url.pathname === '/admin/api/forget' && request.method === 'POST') {
    if (!fromAdminPage) return reply({ error: 'forbidden' }, 403);
    let body;
    try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400); }
    const done = await forget(env, body && body.contact);
    return done ? reply({ ok: true, ...done }, 200) : reply({ error: 'contact' }, 400);
  }
  const progress = url.pathname.match(/^\/admin\/api\/leads\/(\d+)\/progress$/);
  if (progress && request.method === 'POST') {
    if (!fromAdminPage) return reply({ error: 'forbidden' }, 403);
    let body;
    try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400); }
    const bad = await setProgress(env, Number(progress[1]), body || {});
    return bad ? reply({ error: bad }, 400) : reply({ ok: true }, 200);
  }
  if (url.pathname === '/admin/api/deletions' && request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, at, leads, conversations, external, external_done_at FROM deletions ORDER BY at DESC LIMIT 100').all();
    return reply({ deletions: results || [] }, 200);
  }
  const done = url.pathname.match(/^\/admin\/api\/deletions\/(\d+)\/done$/);
  if (done && request.method === 'POST') {
    if (!fromAdminPage) return reply({ error: 'forbidden' }, 403);
    await env.DB.prepare('UPDATE deletions SET external_done_at = ? WHERE id = ?').bind(new Date().toISOString(), Number(done[1])).run();
    return reply({ ok: true }, 200);
  }
  if (url.pathname === '/admin/api/chats' && request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, conv, at, lang, page, voice, question, answer FROM chat_turns ORDER BY at DESC LIMIT 1000').all();
    return reply({ turns: results || [] }, 200);
  }
  const chat = url.pathname.match(/^\/admin\/api\/chats\/([a-f0-9-]{16,40})\/delete$/);
  if (chat && request.method === 'POST') {
    if (!fromAdminPage) return reply({ error: 'forbidden' }, 403);
    await env.DB.prepare('DELETE FROM chat_turns WHERE conv = ?').bind(chat[1]).run();
    return reply({ ok: true }, 200);
  }
  if (url.pathname === '/admin/api/leads' && request.method === 'GET') {
    const status = url.searchParams.get('status');
    const q = STATUSES.includes(status)
      ? env.DB.prepare('SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC LIMIT 500').bind(status)
      : env.DB.prepare('SELECT * FROM leads ORDER BY created_at DESC LIMIT 500');
    const { results } = await q.all();
    // the follow-up and its history (empty until the 3.1 tables exist)
    let progress = [], history = [];
    try {
      const [p, h] = await env.DB.batch([env.DB.prepare('SELECT * FROM lead_progress'), env.DB.prepare('SELECT lead_id, at, stage FROM lead_history ORDER BY at')]);
      progress = p.results || []; history = h.results || [];
    } catch { /* tables not created yet */ }
    return reply({ email, leads: results || [], progress, history, stages: STAGES, lostReasons: LOST_REASONS }, 200);
  }
  const m = url.pathname.match(/^\/admin\/api\/leads\/(\d+)(\/delete)?$/);
  if (m && request.method === 'POST') {
    if (!fromAdminPage) return reply({ error: 'forbidden' }, 403);
    const id = Number(m[1]);
    if (m[2]) {
      await env.DB.prepare('DELETE FROM leads WHERE id = ?').bind(id).run();
      return reply({ ok: true }, 200);
    }
    let body;
    try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400); }
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 1000) : null;
    if (!STATUSES.includes(body.status)) return reply({ error: 'bad status' }, 400);
    await env.DB.prepare('UPDATE leads SET status = ?, note = ? WHERE id = ?').bind(body.status, note, id).run();
    return reply({ ok: true }, 200);
  }
  return reply({ error: 'not found' }, 404);
}
