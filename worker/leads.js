// Leads: the contact form saves each confirmed inquiry here (D1 database, binding DB), and the owner works them on
// the admin page. Only the site may add a lead; only a signed-in admin (access.js) may read, update or delete one.
import { adminEmail } from './access.js';
import { passwordUser, login, loginPage, logout } from './password.js';
import { adminPage } from './admin-page.js';
import { visits } from './visits.js';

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

export async function addLead(request, env, cors) {
  if (!env.DB) return reply({ error: 'no database' }, 503, cors);
  let body;
  try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400, cors); }
  const lead = cleanLead(body);
  if (!lead) return reply({ error: 'bad request' }, 400, cors);
  await env.DB.prepare('INSERT INTO leads (created_at, source, name, company, phone, email, need, message, details, page, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), lead.source, lead.name, lead.company, lead.phone, lead.email || null, lead.need || null, lead.message || null, lead.details || null, lead.page || null, lead.lang || null)
    .run();
  return reply({ ok: true }, 200, cors);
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
    return new Response(adminPage(nonce, env.GOATCOUNTER_SITE ? `https://${env.GOATCOUNTER_SITE}.goatcounter.com` : '', email === 'owner'), {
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
