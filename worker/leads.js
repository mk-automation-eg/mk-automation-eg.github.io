// Leads: the contact form saves each confirmed inquiry here (D1 database, binding DB), and the owner works them on
// the admin page. Only the site may add a lead; only a signed-in admin (access.js) may read, update or delete one.
import { adminEmail } from './access.js';
import { passwordUser, login, loginPage, logout } from './password.js';
import { adminPage } from './admin-page.js';
import { visits } from './visits.js';
import { take, leadChecks, count, health, retentionDays } from './limits.js';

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

// the same person sending the same request again within a day (a double click, a second confirm, the form after the
// chat) is one request: it is not saved twice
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
  const since = new Date(now - 864e5).toISOString();
  const { results: recent } = await env.DB.prepare('SELECT id, phone, email FROM leads WHERE created_at > ? ORDER BY created_at DESC LIMIT 200').bind(since).all();
  const twin = (recent || []).find((r) => sameContact(r, lead));
  if (twin) { later(count(env, ['lead:duplicate'])); return reply({ ok: true, duplicate: true }, 200, cors); }
  const q = lead.source === 'mario' ? qualify(lead.message) : null;
  const details = [lead.details, q && `Qualification: ${q.level} (${q.why})`].filter(Boolean).join('\n');
  const keep = Number(env.LEAD_RETENTION_DAYS) > 0 ? Number(env.LEAD_RETENTION_DAYS) : 0;
  await env.DB.batch([
    env.DB.prepare('INSERT INTO leads (created_at, source, name, company, phone, email, need, message, details, page, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(new Date(now).toISOString(), lead.source, lead.name, lead.company, lead.phone, lead.email || null, lead.need || null, lead.message || null, details || null, lead.page || null, lead.lang || null),
    // only when the owner sets LEAD_RETENTION_DAYS; otherwise a request stays until it is deleted on the admin page
    ...(keep ? [env.DB.prepare('DELETE FROM leads WHERE created_at < ?').bind(new Date(now - keep * 864e5).toISOString())] : []),
  ]);
  later(count(env, ['lead:saved', ...(q ? [`lead:${q.level}`] : [])]));
  return reply({ ok: true }, 200, cors);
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
  const stmts = [...mine.map((l) => env.DB.prepare('DELETE FROM leads WHERE id = ?').bind(l.id)), ...[...convs].map((v) => env.DB.prepare('DELETE FROM chat_turns WHERE conv = ?').bind(v))];
  if (stmts.length) await env.DB.batch(stmts);
  return { leads: mine.length, conversations: convs.size };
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
    try { return reply(await health(env), 200); } catch { return reply({ error: 'health tables missing' }, 503); }
  }
  if (url.pathname === '/admin/api/forget' && request.method === 'POST') {
    if (!fromAdminPage) return reply({ error: 'forbidden' }, 403);
    let body;
    try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400); }
    const done = await forget(env, body && body.contact);
    return done ? reply({ ok: true, ...done }, 200) : reply({ error: 'contact' }, 400);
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
    return reply({ email, leads: results || [] }, 200);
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
