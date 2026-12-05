// Sales Intelligence Center (admin only, on when SALES_INTEL = "1", tables from migrations/0004-sales-intel.sql).
// Every number is counted from stored rows: requests, their follow-up and history, Mario's conversations (kept
// CHAT_RETENTION_DAYS) and the daily health counters (kept 90 days). A number whose rows are not kept for the chosen
// period is returned as null with the reason, never as 0. Each request gets a summary that keeps what the visitor said
// (or Mario summarised from it) apart from Mario's assessment and this file's own assessment; the team can correct the
// facts, and every change is logged. leads.js admin() calls intel() after the sign-in and role checks; Mario's chat
// never imports this file, so a failure here cannot stop his answers.
import { STAGES, DECIDER } from './leads.js';
import { take, count, retentionDays, contactId, day } from './limits.js';

const DAY = 864e5, MAX = 5000, TURNS = 20000, PAGE = 25;
const reply = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

// ---- one request's summary
export const FACTS = ['company', 'industry', 'problem', 'systems', 'requested', 'impact', 'requirements', 'dependencies', 'timeline', 'role'];
const FROM_BRIEF = { industry: 'Industry', problem: 'Challenge', systems: 'Current systems', impact: 'Business impact', dependencies: 'Integrations', timeline: 'Timeline', role: 'Role' };
const ASSESS = { stage: 'Stage', direction: 'First direction', case: 'Related case study', open: 'Open questions', confidence: 'Solution confidence' };
const line = (text, k) => ((new RegExp('^' + k + ':[ \\t]*(.+)$', 'mi').exec(text || '') || [])[1] || '').trim();
const OFFERED = ['custom-software', 'erp-odoo', 'ai-agents', 'business-automation', 'web-mobile', 'business-intelligence', 'system-integration'];
const WANT = { 'system-integration': ['problem', 'systems', 'dependencies'], 'web-mobile': ['problem'], 'business-intelligence': ['problem', 'systems'], 'custom-software': ['industry', 'problem', 'impact'] };

// services named in a request or a question; the chosen need adds its own family when no member is named
const SERVICES = [
  ['odoo', /odoo|أودو|اودو/i], ['erpnext', /erp ?next/i], ['crm', /\bcrm\b|سي ?آر ?إم|[إا]دارة (ال)?عملاء/i],
  ['payroll', /payroll|مرتبات|رواتب|المرتب/i], ['fingerprint', /fingerprint|بصم/i], ['mobile', /mobile app|\bapps?\b|تطبيق|[أا]بلكيشن/i],
  ['website', /website|web ?site|موقع|ويب ?سايت/i], ['bi', /dashboard|power ?bi|داشبورد|\bbi\b|تقارير/i],
  ['integration', /integrat|\bapi\b|ربط|تكامل/i], ['ai-agents', /ai agent|chat ?bot|بوت|وكيل|ذكاء اصطناعي|\bai\b/i],
  ['automation', /automat|[أا]تمت/i], ['custom-software', /custom software|(برنامج|نظام|سيستم) خاص|برمجة/i],
];
const FAMILY = { 'erp-odoo': ['erp', ['odoo', 'erpnext']], 'web-mobile': ['web-mobile', ['mobile', 'website']], 'custom-software': ['custom-software', []], 'ai-agents': ['ai-agents', []], 'business-automation': ['automation', []], 'business-intelligence': ['bi', []], 'system-integration': ['integration', []] };
export function servicesOf(need, text) {
  const found = new Set(SERVICES.filter(([, re]) => re.test(text || '')).map(([k]) => k));
  const f = FAMILY[need];
  if (f && !f[1].some((k) => found.has(k))) found.add(f[0]);
  return [...found];
}
const PROBLEMS = [
  ['inventory', /مخزون|مخازن|جرد|stock|inventory/i], ['payroll-attendance', /مرتب|رواتب|حضور|غياب|بصم|payroll|attendance|shift/i],
  ['accounting', /حسابات|محاسب|فواتير|ضريب|accounting|invoice|tax/i], ['sales-followup', /مبيعات|متابعة|sales|follow/i],
  ['reporting', /تقارير|تقرير|report|dashboard|visibility/i], ['branches', /فرع|فروع|branch/i],
  ['manual-work', /[إا]كسيل|excel|ورق|يدوي|manual|paper/i], ['orders-messaging', /طلبات|[أا]وردر|order|واتساب|whatsapp|حجز|booking/i],
];
const OBJECTIONS = [
  ['price', /سعر|بكام|تكلف|غالي|ميزاني|price|cost|budget|expensive/i], ['time', /مدة|[إا]متى|هياخد|how long|timeline|deadline/i],
  ['existing-system', /عندنا (سيستم|نظام|برنامج)|بنستخدم|already (have|use)|current system/i], ['data-security', /[أا]مان|خصوصي|security|privacy/i],
  ['proof', /اشتغلتوا|عملتوا قبل|سابقة|portfolio|reference|case stud/i], ['support', /دعم|صيانة|support|maintenance/i],
];
const tags = (list, text) => list.filter(([, re]) => re.test(text || '')).map(([k]) => k);

// priority from evidence only; contact details are not evidence, and a missing answer never rejects a request
// (the stage stays as it is; "not-qualified" means no business need is described yet, or the team marked it not a fit)
export function priorityOf(v, lead, a = {}, stage = '') {
  const said = lead.source === 'mario' || (v.problem || '').length >= 20;
  const ev = [
    ['need', !!v.problem && said], ['requirement', !!v.requirements || (OFFERED.includes(lead.need) && !!(v.requested || lead.source === 'form'))],
    ['fit', OFFERED.includes(lead.need)], ['decider', DECIDER.test(v.role || '')],
    ['intent', !!v.timeline || /high-intent/i.test(a.stage || '')],
    ['ready', /high-intent|qualified|technical-review/i.test(a.stage || '') || ['qualified', 'meeting', 'proposal', 'won'].includes(stage)],
    ['scope', !!(v.systems || v.requirements || v.dependencies)], ['impact', !!v.impact],
  ];
  const has = Object.fromEntries(ev), score = ev.filter(([, ok]) => ok).length;
  const reasons = ev.map(([key, ok]) => ({ key, ok }));
  if (stage === 'not-fit') return { level: 'not-qualified', score, reasons: [{ key: 'marked-not-fit', ok: false }, ...reasons] };
  const level = !has.need && !has.requirement ? 'not-qualified'
    : has.need && has.fit && (has.decider || has.intent) && score >= 6 ? 'high'
    : has.need && score >= 4 ? 'medium' : 'low';
  return { level, score, reasons };
}

const CLOSED = ['won', 'lost', 'not-fit'];
function nextAction(level, missing, a, stage, sales) {
  if (CLOSED.includes(stage)) return { key: 'none' };
  if (sales) return { key: 'team', text: sales };
  if (level === 'not-qualified') return { key: 'understand-need' };
  if (stage === 'meeting') return { key: 'prepare-proposal' };
  if (/unconfirmed/i.test(a.confidence || '')) return { key: 'confirm-integration' };
  if (missing.length) return { key: 'discovery-call', fields: missing };
  return { key: level === 'high' ? 'book-meeting' : 'discovery-call', fields: [] };
}

const NOT_GIVEN = /^(مش مذكورة|not given)$/i;
export function summaryOf(lead, edits = {}, progress = {}) {
  const msg = lead.message || '', mario = lead.source === 'mario';
  const base = { company: NOT_GIVEN.test(lead.company || '') ? '' : lead.company || '', requested: mario ? msg.split(/\n\s*\n/)[0].trim().slice(0, 400) : '', requirements: '' };
  for (const [k, label] of Object.entries(FROM_BRIEF)) base[k] = mario ? line(msg, label) : '';
  if (!mario) base.problem = msg.trim().slice(0, 400);
  const facts = {};
  for (const k of FACTS) {
    const e = edits[k];
    facts[k] = e ? { value: e.value, source: 'team', by: e.by, at: e.at } : { value: base[k] || '', source: base[k] ? (mario ? 'mario-summary' : 'visitor') : '' };
  }
  const v = Object.fromEntries(FACTS.map((k) => [k, facts[k].value]));
  const assessment = mario ? Object.fromEntries(Object.entries(ASSESS).map(([k, label]) => [k, line(msg, label)])) : {};
  const stage = progress.stage || '';
  const p = priorityOf(v, lead, assessment, stage);
  const missing = (WANT[lead.need] || ['industry', 'problem', 'systems', 'impact']).filter((k) => !v[k]);
  return {
    facts, assessment, priority: p.level, score: p.score, reasons: p.reasons, missing,
    next: nextAction(p.level, missing, assessment, stage, progress.next_action),
    // the visitor's own lines, as the page sent them after Mario's summary
    said: mario ? msg.split('\n').filter((x) => x.startsWith('- ')).map((x) => x.slice(2)).slice(0, 40) : [],
    services: servicesOf(lead.need, [msg, ...Object.values(v)].join('\n')),
  };
}

// ---- filters (all optional): from, to (YYYY-MM-DD, inclusive, at most 366 days), need, service, lang, stage, priority, industry
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export function filtersOf(url, now) {
  const g = (k) => (url.searchParams.get(k) || '').trim();
  const to = ISO.test(g('to')) ? g('to') : day(now);
  let from = ISO.test(g('from')) ? g('from') : day(Date.parse(to) - 29 * DAY);
  if (from > to) return null;
  if (Date.parse(to) - Date.parse(from) > 365 * DAY) return null;
  const pick = (k, list) => (list.includes(g(k)) ? g(k) : '');
  return {
    from, to, fromIso: from + 'T00:00:00.000Z', toIso: day(Date.parse(to) + DAY) + 'T00:00:00.000Z',
    need: pick('need', [...OFFERED, 'not-sure']), service: g('service').slice(0, 30), lang: pick('lang', ['ar', 'en']),
    stage: pick('stage', STAGES), priority: pick('priority', ['high', 'medium', 'low', 'not-qualified']),
    industry: g('industry').toLowerCase().slice(0, 60), q: g('q').toLowerCase().slice(0, 80), overdue: g('overdue') === '1',
    page: Math.min(200, Math.max(1, Number(g('page')) || 1)),
  };
}

const LEGACY_STAGE = { new: 'new', contacted: 'contacted', proposal: 'proposal', won: 'won', lost: 'lost' };
const ORDER = ['new', 'attempted', 'contacted', 'qualified', 'meeting', 'proposal', 'won'];
const parse = (s) => { try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };

// the requests of the period with their summaries, filtered; one batch of three indexed reads
async function requests(env, f) {
  const [l, h] = await env.DB.batch([
    env.DB.prepare(`SELECT l.id, l.created_at, l.source, l.name, l.company, l.need, l.lang, l.status, l.message, l.details, p.stage, p.assigned, p.next_at, p.next_action, p.lost_reason, i.facts AS edits
      FROM leads l LEFT JOIN lead_progress p ON p.lead_id = l.id LEFT JOIN lead_intel i ON i.lead_id = l.id
      WHERE l.created_at >= ? AND l.created_at < ? ORDER BY l.created_at DESC LIMIT ${MAX + 1}`).bind(f.fromIso, f.toIso),
    env.DB.prepare('SELECT h.lead_id, h.stage FROM lead_history h JOIN leads l ON l.id = h.lead_id WHERE l.created_at >= ? AND l.created_at < ?').bind(f.fromIso, f.toIso),
  ]);
  const rows = l.results || [], truncated = rows.length > MAX;
  const reached = new Map();
  for (const x of h.results || []) reached.set(x.lead_id, Math.max(reached.get(x.lead_id) ?? -1, ORDER.indexOf(x.stage)));
  const today = day(Date.now());
  const list = rows.slice(0, MAX).map((r) => {
    const stage = r.stage || LEGACY_STAGE[r.status] || 'new';
    const s = summaryOf(r, parse(r.edits), { stage, next_action: r.next_action });
    return { r, s, stage, reached: Math.max(ORDER.indexOf(stage), reached.get(r.id) ?? -1), overdue: !!(r.next_at && r.next_at < today && !CLOSED.includes(stage)) };
  }).filter((x) => (!f.need || x.r.need === f.need) && (!f.service || x.s.services.includes(f.service)) && (!f.lang || x.r.lang === f.lang)
    && (!f.stage || x.stage === f.stage) && (!f.priority || x.s.priority === f.priority) && (!f.industry || x.s.facts.industry.value.toLowerCase().includes(f.industry)));
  return { list, truncated };
}

const rate = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : null);
const tally = (keysOf, items) => { const m = {}; for (const it of items) for (const k of keysOf(it)) m[k] = (m[k] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([key, n]) => ({ key, n })); };

export async function summary(env, f, now = Date.now()) {
  const chatsFrom = day(now - retentionDays(env) * DAY), eventsKeep = day(now - 89 * DAY);
  const [{ list, truncated }, [t, ev, first]] = await Promise.all([requests(env, f), env.DB.batch([
    env.DB.prepare(`SELECT conv, lang, question FROM chat_turns WHERE at >= ? AND at < ? LIMIT ${TURNS + 1}`).bind(f.fromIso, f.toIso),
    env.DB.prepare("SELECT name, SUM(n) AS n FROM events WHERE day >= ? AND day <= ? AND (name LIKE 'lead:%' OR name LIKE 'search:%' OR name LIKE 'check:%' OR name IN ('unavailable', 'fallback')) GROUP BY name").bind(f.from, f.to),
    env.DB.prepare('SELECT MIN(day) AS first FROM events'),
  ])]);
  // conversations: one entry per conversation in the language filter, with the services and concerns it mentions
  const convs = new Map();
  for (const x of (t.results || []).slice(0, TURNS)) {
    if (f.lang && x.lang !== f.lang) continue;
    const c = convs.get(x.conv) || { n: 0, text: '' };
    c.n++; c.text += '\n' + x.question; convs.set(x.conv, c);
  }
  // a period that starts before the kept rows is counted from where they start ('partial'); one that ends before has none
  const cover = (since) => (!since || f.to < since ? 'none' : f.from < since ? 'partial' : 'full');
  const firstEv = (first.results || [])[0] && first.results[0].first;
  const eventsFrom = firstEv ? (firstEv > eventsKeep ? firstEv : eventsKeep) : '';
  const chatsCover = cover(chatsFrom), eventsCover = cover(eventsFrom);
  const chatsOk = chatsCover !== 'none', eventsOk = eventsCover !== 'none';
  const e = Object.fromEntries((ev.results || []).map((x) => [x.name, x.n]));
  const evn = (...names) => (eventsOk ? names.reduce((s, k) => s + (e[k] || 0), 0) : null);
  const chats = (v) => (chatsOk ? v : null);
  const c = [...convs.values()];
  const by = (pred) => list.filter(pred).length;
  const submitted = list.length, won = by((x) => x.stage === 'won');
  const qualified = by((x) => ['high', 'medium'].includes(x.s.priority)), mario = by((x) => x.r.source === 'mario');
  // conversations of the period that ended in a request: the request names its conversation ("Mario chat <id>")
  const linked = by((x) => x.r.source === 'mario' && convs.has((/Mario chat ([a-f0-9-]{16,40})/.exec(x.r.details || '') || [])[1]));
  const conversations = chats(c.length);
  const unavailable = {
    ...(chatsCover === 'full' ? {} : { conversations: { reason: 'retention', since: chatsFrom, partial: chatsOk } }),
    ...(eventsCover === 'full' ? {} : { events: { reason: eventsFrom ? 'retention' : 'no-events', since: eventsFrom || null, partial: eventsOk } }),
    visitors: { reason: 'goatcounter' },
  };
  return {
    filters: { from: f.from, to: f.to, need: f.need, service: f.service, lang: f.lang, stage: f.stage, priority: f.priority, industry: f.industry },
    truncated, unavailable,
    kpis: {
      conversations, engaged: chats(c.filter((x) => x.n >= 3).length), qualified, high: by((x) => x.s.priority === 'high'),
      submitted, fromMario: mario, won, lost: by((x) => x.stage === 'lost'), notFit: by((x) => x.stage === 'not-fit'),
      unqualified: by((x) => x.s.priority === 'not-qualified'), duplicates: evn('lead:duplicate'), overdue: by((x) => x.overdue),
      conversion: rate(won, submitted), winRate: rate(won, by((x) => CLOSED.includes(x.stage))),
      chatToLead: conversations ? rate(linked, conversations) : null,
    },
    stages: STAGES.map((k) => ({ key: k, n: by((x) => x.stage === k) })),
    funnel: [
      { key: 'visitors', n: null }, { key: 'conversations', n: conversations }, { key: 'engaged', n: chats(c.filter((x) => x.n >= 3).length) },
      { key: 'discovery', n: by((x) => !!x.s.facts.problem.value) }, { key: 'recommendation', n: by((x) => !!x.s.assessment.direction) },
      { key: 'qualified', n: qualified }, { key: 'submitted', n: submitted }, { key: 'followup', n: by((x) => x.reached >= ORDER.indexOf('contacted')) },
      { key: 'won', n: won },
    ],
    demand: {
      requests: tally((x) => x.s.services, list).map((d) => ({ ...d, won: by((x) => x.stage === 'won' && x.s.services.includes(d.key)) })),
      conversations: chatsOk ? tally((x) => servicesOf('', x.text), c) : null,
    },
    themes: {
      problems: tally((x) => tags(PROBLEMS, x.s.facts.problem.value + '\n' + x.s.facts.impact.value), list),
      objections: chatsOk ? tally((x) => tags(OBJECTIONS, x.text), c) : null,
      abandoned: chats(c.filter((x) => x.n === 1).length),
      weakSearch: evn('search:weak'), wordsOnly: evn('search:words-only'), caught: evn(...Object.keys(e).filter((k) => k.startsWith('check:'))),
      unsupported: evn('check:capability'), unavailableAnswers: evn('unavailable'), fallback: evn('fallback'),
      leadErrors: evn('lead:error', 'lead:invalid'),
    },
    conversion: {
      byService: tally((x) => x.s.services, list).map((d) => ({ ...d, qualified: by((x) => x.s.services.includes(d.key) && ['high', 'medium'].includes(x.s.priority)), won: by((x) => x.s.services.includes(d.key) && x.stage === 'won') })),
      byLang: ['ar', 'en'].map((k) => ({ key: k, n: by((x) => x.r.lang === k), won: by((x) => x.r.lang === k && x.stage === 'won') })),
      bySource: ['mario', 'form'].map((k) => ({ key: k, n: by((x) => x.r.source === k), qualified: by((x) => x.r.source === k && ['high', 'medium'].includes(x.s.priority)), won: by((x) => x.r.source === k && x.stage === 'won') })),
    },
  };
}

export async function page(env, f) {
  const { list, truncated } = await requests(env, f);
  const rows = list.filter((x) => (!f.overdue || x.overdue) && (!f.q || `${x.r.name}\n${x.r.company}\n${x.r.message || ''}`.toLowerCase().includes(f.q)));
  const start = (f.page - 1) * PAGE;
  return {
    total: rows.length, page: f.page, pages: Math.max(1, Math.ceil(rows.length / PAGE)), size: PAGE, truncated,
    items: rows.slice(start, start + PAGE).map(({ r, s, stage, overdue }) => ({
      id: r.id, created_at: r.created_at, source: r.source, name: r.name, company: s.facts.company.value, need: r.need, lang: r.lang,
      stage, assigned: r.assigned, next_at: r.next_at, overdue, priority: s.priority, services: s.services, industry: s.facts.industry.value,
    })),
  };
}

export async function detail(env, id, role) {
  const [l, p, h, i, a, au] = await env.DB.batch([
    env.DB.prepare('SELECT * FROM leads WHERE id = ?').bind(id),
    env.DB.prepare('SELECT * FROM lead_progress WHERE lead_id = ?').bind(id),
    env.DB.prepare('SELECT at, stage FROM lead_history WHERE lead_id = ? ORDER BY at').bind(id),
    env.DB.prepare('SELECT facts FROM lead_intel WHERE lead_id = ?').bind(id),
    env.DB.prepare('SELECT id, at, actor, kind, text FROM lead_activity WHERE lead_id = ? ORDER BY at DESC LIMIT 200').bind(id),
    env.DB.prepare('SELECT at, actor, action, field, before, after FROM lead_audit WHERE lead_id = ? ORDER BY id DESC LIMIT 200').bind(id),
  ]);
  const lead = (l.results || [])[0];
  if (!lead) return null;
  const progress = (p.results || [])[0] || null;
  const stage = (progress && progress.stage) || LEGACY_STAGE[lead.status] || 'new';
  const s = summaryOf(lead, parse(((i.results || [])[0] || {}).facts), { stage, next_action: progress && progress.next_action });
  // the conversation itself is in the admin's conversations tab; a sales user does not get its id
  const conv = role === 'admin' ? (/Mario chat ([a-f0-9-]{16,40})/.exec(lead.details || '') || [])[1] || null : null;
  return {
    lead: { id: lead.id, created_at: lead.created_at, source: lead.source, name: lead.name, phone: lead.phone, email: lead.email, need: lead.need, lang: lead.lang, page: lead.page, message: lead.message, note: lead.note, qualification: lead.details ? lead.details.split('\n').filter((x) => !/^Mario chat /.test(x)).join('\n') : '' },
    conv, stage, progress, history: h.results || [], summary: s, activity: a.results || [], audit: au.results || [],
  };
}

// ---- changes
const ACTIVITY = ['note', 'call', 'whatsapp', 'email', 'meeting', 'outcome'];
export async function editFacts(env, id, body, actor, now = Date.now()) {
  const input = body && body.facts;
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'bad request', status: 400 };
  const keys = Object.keys(input);
  if (!keys.length || keys.length > FACTS.length || keys.some((k) => !FACTS.includes(k) || typeof input[k] !== 'string' || input[k].length > 400)) return { error: 'bad fields', status: 400 };
  const d = await detail(env, id, 'sales');
  if (!d) return { error: 'not found', status: 404 };
  const [i] = await env.DB.batch([env.DB.prepare('SELECT facts FROM lead_intel WHERE lead_id = ?').bind(id)]);
  const edits = parse(((i.results || [])[0] || {}).facts);
  const at = new Date(now).toISOString(), audit = [];
  for (const k of keys) {
    const value = input[k].trim(), before = d.summary.facts[k].value;
    if (value === before) continue;
    edits[k] = { value, by: actor, at };
    audit.push(env.DB.prepare('INSERT INTO lead_audit (lead_id, at, actor, action, field, before, after) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, at, actor, 'fact', k, before, value));
  }
  if (!audit.length) return { ok: true, changed: 0 };
  await env.DB.batch([
    env.DB.prepare('INSERT INTO lead_intel (lead_id, facts, updated_by, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(lead_id) DO UPDATE SET facts = excluded.facts, updated_by = excluded.updated_by, updated_at = excluded.updated_at').bind(id, JSON.stringify(edits), actor, at),
    ...audit,
  ]);
  return { ok: true, changed: audit.length };
}

export async function addActivity(env, id, body, actor, now = Date.now()) {
  const b = body || {};
  const text = typeof b.text === 'string' ? b.text.trim() : '';
  if (!ACTIVITY.includes(b.kind) || !text || text.length > 1000 || typeof b.key !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(b.key)) return { error: 'bad request', status: 400 };
  const [l] = await env.DB.batch([env.DB.prepare('SELECT id FROM leads WHERE id = ?').bind(id)]);
  if (!(l.results || []).length) return { error: 'not found', status: 404 };
  const at = new Date(now).toISOString();
  const r = await env.DB.prepare('INSERT OR IGNORE INTO lead_activity (lead_id, key, at, actor, kind, text) VALUES (?, ?, ?, ?, ?, ?)').bind(id, b.key, at, actor, b.kind, text).run();
  const added = ((r && r.meta && r.meta.changes) || 0) === 1;
  // a repeated click with the same key is the same entry: nothing new to log
  if (added) await env.DB.prepare('INSERT INTO lead_audit (lead_id, at, actor, action, field, before, after) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, at, actor, 'activity', b.kind, null, text).run();
  return { ok: true, duplicate: !added };
}

// the follow-up change already saved by leads.js setProgress, logged field by field
export function progressAudit(env, id, before, after, actor, at) {
  const fields = ['stage', 'assigned', 'next_action', 'next_at', 'lost_reason'];
  return fields.filter((k) => ((before || {})[k] || null) !== (after[k] || null))
    .map((k) => env.DB.prepare('INSERT INTO lead_audit (lead_id, at, actor, action, field, before, after) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, at, actor, 'progress', k, (before || {})[k] || null, after[k] || null));
}

// ---- routes under /admin/api/intel/ (the caller checked the sign-in, the role and the feature switch)
const cache = new Map(); // summaries per filter for 60 seconds in this instance; any change here clears it
export async function intel(request, env, url, { email, role, fromAdminPage }, now = Date.now()) {
  const started = Date.now();
  const post = request.method === 'POST';
  if (post && !fromAdminPage) return reply({ error: 'forbidden' }, 403);
  try {
    // per-user brake: 240 reads and 60 changes a minute
    const who = await contactId(env, 'admin:' + email);
    const { over } = await take(env, [[`intel:${post ? 'w' : 'r'}:${who}:${Math.floor(now / 60000)}`, 120000, post ? 60 : 240, 'intel']], now);
    if (over) { await count(env, ['intel:limited']).catch(() => {}); return reply({ error: 'busy' }, 429); }
  } catch { /* the brake could not be read: signed-in staff still get through */ }
  const path = url.pathname.slice('/admin/api/intel/'.length);
  try {
    if (!post && path === 'summary') {
      const f = filtersOf(url, now);
      if (!f) return reply({ error: 'bad dates' }, 400);
      const key = JSON.stringify(f);
      const hit = cache.get(key);
      if (hit && now - hit.at < 60000) return reply({ ...hit.body, cached: true }, 200);
      const body = await summary(env, f, now);
      cache.set(key, { at: now, body });
      if (cache.size > 50) cache.delete(cache.keys().next().value);
      await count(env, [{ name: 'intel:summary', ms: Date.now() - started }]).catch(() => {});
      return reply(body, 200);
    }
    if (!post && path === 'leads') {
      const f = filtersOf(url, now);
      return f ? reply(await page(env, f), 200) : reply({ error: 'bad dates' }, 400);
    }
    const m = path.match(/^leads\/(\d{1,9})(?:\/(facts|activity))?$/);
    if (m && !post && !m[2]) { const d = await detail(env, Number(m[1]), role); return d ? reply(d, 200) : reply({ error: 'not found' }, 404); }
    if (m && post && m[2]) {
      let body;
      try { body = await request.json(); } catch { return reply({ error: 'bad request' }, 400); }
      const r = m[2] === 'facts' ? await editFacts(env, Number(m[1]), body, email, now) : await addActivity(env, Number(m[1]), body, email, now);
      if (r.error) return reply({ error: r.error }, r.status);
      cache.clear();
      await count(env, ['intel:update']).catch(() => {});
      return reply(r, 200);
    }
    return reply({ error: 'not found' }, 404);
  } catch (e) {
    console.log('intel: ' + String(e && e.message).slice(0, 120));
    await count(env, [post ? 'intel:update-failed' : 'intel:error']).catch(() => {});
    return reply({ error: /no such table/i.test(String(e && e.message)) ? 'intel tables missing' : 'unavailable' }, 503);
  }
}
export const clearCache = () => cache.clear();
