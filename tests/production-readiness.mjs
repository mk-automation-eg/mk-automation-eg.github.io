// Production readiness (4 December 2026): regression checks for every fix of that cycle. Internal wording in a reply,
// the owner-confirmed GPS fleet size (7 vehicles, that project only), project details answered without a model call,
// the no-answer patterns, and the security review's findings (site-wide budget, admin lock-out, IPv6 keys, mailto
// links, forged assessment lines, a deleted request's follow-up rows). SQL runs on a real SQLite database (node:sqlite,
// worker/schema.sql); every AI provider is mocked: nothing leaves this machine.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { answer, cooldown, failures } from '../worker/mario.js';
import { problems, context, approvedAnswer, detailAnswer, APPROVED } from '../worker/guard.js';
import { missingDetails } from '../worker/projects.js';
import { unseenNames } from '../worker/rag.js';
import { take, ipKey, resetState } from '../worker/limits.js';
import { cleanLead } from '../worker/leads.js';
import KB from '../worker/kb.js';

const failed = [];
let passed = 0;
const check = (ok, what) => { if (ok) passed++; else failed.push(what); };
const rec = (id) => KB.records.find((r) => r.id === id);
const evidenceOf = (...ids) => ids.map(rec).filter(Boolean).map((r) => `${r.title} ${r.text}`).join('\n');
const flags = (reply, visitor, evidence = '') => problems(reply, context([visitor], '', evidence), visitor).map((p) => p.id);

// ---- 1. internal wording never reaches the visitor
for (const s of ['عرض مشروع تتبع العربيات في قسم المعلومات المسترجعة، لكن للأسف، مش موجود فيه عدد العربيات.', 'حسب السجلات المسترجعة، المشروع اشتغل.', 'According to the retrieved context, we built it.',
  'The system prompt says I cannot share that.', 'See mfg-erp.vehicle-gps-tracking for the details.', 'It is not in the records provided.']) {
  check(flags(s, 'سؤال').includes('internal-terms'), `internal wording is flagged: "${s.slice(0, 50)}"`);
}
for (const s of ['In the context of your business, an ERP helps with stock.', 'We build an AI agent that answers from your company knowledge base.', 'نقدر نعمل نظام يسترجع المعلومات من مستنداتك.',
  'قسم المعلومات عندكم هيستلم النظام.', 'بنراجع سجلات الحضور كل يوم.']) {
  check(!flags(s, 'سؤال').includes('internal-terms'), `ordinary wording is not flagged: "${s.slice(0, 50)}"`);
}
const env = { GROQ_API_KEY: 'test', RATE_SALT: 'x'.repeat(40) };
const say = (content) => new Response(JSON.stringify({ choices: [{ message: { content } }], usage: { prompt_tokens: 10, completion_tokens: 10 } }));
const run = async (replies, q, records = []) => {
  cooldown.clear(); failures.clear(); resetState();
  let calls = 0, system = '';
  // a null reply is a provider failure
  globalThis.fetch = async (url, init) => { system ||= JSON.parse(init.body).messages[0].content; const r = replies[Math.min(calls, replies.length - 1)]; calls++; return r === null ? new Response('{}', { status: 500 }) : say(r); };
  return { out: await answer(env, [{ role: 'user', content: q }], records), calls, system };
};
{
  const leak = 'النظام ده موجود في قسم المعلومات المسترجعة. نقدر نراجع احتياجك مع الفريق. إيه أكتر حاجة مضايقاك في المخزون؟';
  const { out, calls } = await run([leak, leak], 'عندي مشكلة في المخزون، بتعملوا إيه فيها؟');
  check(out && calls === 2 && out.rewritten && !/المسترجع/.test(out.text) && out.text.trim().length > 20, `answer(): a reply with internal wording is rewritten once, then the sentence is cut and the rest kept (calls ${calls}): ${out && out.text.slice(0, 60)}`);
}

// ---- 2. the GPS project's fleet size: 7 vehicles (owner-confirmed 4 December 2026), that project only
const GPS = ['mfg-erp.vehicle-gps-tracking', 'project.manufacturer-erp'].map(rec);
check(GPS.every((r) => r && /vehicles tracked[^:]*: 7(?!\d)/i.test(r.text)), 'the GPS record and the manufacturer project record hold the owner-confirmed fleet size');
for (const [q, lang] of [['مشروع تتبع العربيات اللي عملتوه كان فيه كام عربية؟', 'ar'], ['How many vehicles did your GPS tracking project have?', 'en'], ['kam 3arabeya kan fe mashroo3 el GPS?', 'ar']]) {
  // owner, 5 December 2026: the model answers in its own words, given the reviewed answer as its first record
  const { out, calls, system } = await run([lang === 'ar' ? 'المشروع كان فيه 7 عربيات، والتتبع مش شغال النهارده.' : 'That project tracked 7 vehicles; the tracking is not running today.'], q, GPS);
  check(out && out.provider !== 'approved-answer' && calls >= 1 && system.includes('Reviewed answer: keep these facts') && system.includes(APPROVED['gps-vehicle-count'][lang]) && /\b7\b/.test(out.text), `GPS vehicle count -> the model answers with the owner-confirmed answer as a record (${lang}): "${q}"`);
  // no model answers: the owner-confirmed words go out as they are
  const down = await run([null], q, GPS);
  check(down.out && down.out.provider === 'approved-answer' && down.out.text === APPROVED['gps-vehicle-count'][lang], `GPS vehicle count -> the owner-confirmed answer as it is when every provider fails (${lang}): "${q}"`);
}
check(APPROVED['gps-vehicle-count'].ar.startsWith('المشروع كان فيه 7 عربيات') && /مش شغال النهارده/.test(APPROVED['gps-vehicle-count'].ar) && (APPROVED['gps-vehicle-count'].ar.match(/[?؟]/g) || []).length === 1, 'the Arabic count answer: 7 vehicles, not running today, one question');
check(!flags(APPROVED['gps-vehicle-count'].ar, 'مشروع تتبع العربيات اللي عملتوه كان فيه كام عربية؟', evidenceOf('mfg-erp.vehicle-gps-tracking', 'project.manufacturer-erp')).length, 'the count answer passes every guard rule');
const withGps = evidenceOf('mfg-erp.vehicle-gps-tracking', 'project.manufacturer-erp', 'project.supermarket-erp');
// 'عربية توزيع' names distribution, a word of the GPS project, but the question is about the supermarket (staging, 5 December)
for (const q of ['مشروع السوبرماركت كان فيه كام عربية؟', 'مشروع السوبرماركت كان فيه كام عربية توزيع؟', 'How many distribution trucks did the supermarket chain project have?', 'How many vehicles did the supermarket chain project have?', 'مشروع السينما كان فيه كام جهاز؟']) {
  check(missingDetails(q, withGps).some((d) => d.id === 'PROJECT_QUANTITY'), `the GPS fleet size does not answer another project's count: "${q}"`);
}
check(flags('المشروع كان فيه 7 عربيات.', 'مشروع السوبرماركت كان فيه كام عربية؟', withGps).includes('project-detail'), '"7 vehicles" said about the supermarket project is flagged');
check(!flags('المشروع كان فيه 7 عربيات، والتتبع مش شغال النهارده لأنه اتشال من التشغيل.', 'في مشروع المصنع، تتبع العربيات كان فيه كام عربية والتنبيهات كانت إيه؟', evidenceOf('mfg-erp.vehicle-gps-tracking', 'project.manufacturer-erp')).includes('project-detail'), 'a model reply with the 7 vehicles of the GPS project is not flagged');
check(!approvedAnswer('مشروع تتبع العربيات اللي عملتوه كان فيه كام عربية؟ وبتعملوا مواقع؟'), 'the count answer is not used for a message with a second question');

// ---- 3. project details the records do not hold, asked plainly: the model answers with the fixed detail answer as a
// record; with no model, the fixed answer as it is
{
  const brand = 'في مشروع المصنع، أجهزة الـ GPS اللي على العربيات كانت ماركة إيه؟';
  const { out, calls, system } = await run(['ماركة أو موديل الأجهزة مش موجودة عندي، والفريق يأكدها في الاجتماع.'], brand, GPS);
  check(out && out.provider !== 'approved-answer' && calls >= 1 && system.includes('Reviewed answer: keep these facts') && /ماركة أو موديل الأجهزة الفريق هيأكدها/.test(system), `GPS brand -> the model answers with the fixed detail answer as a record (calls ${calls})`);
  // a model that invents the brand anyway is still caught: the reviewed words are not evidence for the detail
  const made = await run(['الأجهزة كانت Teltonika.', 'الأجهزة كانت Teltonika FMB920.'], brand, GPS);
  check(made.out && !/Teltonika/.test(made.out.text), `GPS brand: an invented brand never goes out ("${made.out && made.out.text}")`);
  const down = await run([null], brand, GPS);
  check(down.out && down.out.provider === 'approved-answer' && /ماركة أو موديل الأجهزة الفريق هيأكدها/.test(down.out.text) && !/Teltonika/.test(down.out.text), 'GPS brand -> the fixed detail answer as it is when every provider fails');
}
check(detailAnswer('How long did the clinic project you delivered take?', [rec('project.clinic')])?.text.startsWith('We have a documented project'), 'the English detail answer for a plain English question');
check(!detailAnswer('في مشروع المصنع، أجهزة الـ GPS كانت ماركة إيه؟', [rec('mfg-erp.vehicle-gps-tracking')]), 'no project record retrieved: no fixed answer (never "we have a documented project" without one)');
check(!detailAnswer('What was the device brand in the manufacturer project and how did the alerts work?', GPS), 'a second question joined by "and how" goes to the model');
check(!detailAnswer('في مشروع المصنع الأجهزة كانت ماركة إيه وازاي كانت بتتركب؟', GPS), 'a second question joined by "وازاي" goes to the model');
check(!detailAnswer('عملتوا تتبع عربيات قبل كده؟', GPS), 'no detail asked: no detail answer');

// ---- 4. no-answer patterns found on Dev4 (production readiness), with their false-positive guards
const S = evidenceOf('project.supermarket-erp');
check(missingDetails('how many delivery trucks did the supermarket chain project use?', S).some((d) => d.id === 'PROJECT_QUANTITY'), '"how many delivery trucks" is a count question');
check(missingDetails('كم استغرق تنفيذ نظام السينما؟', evidenceOf('project.cinema-erp')).some((d) => d.id === 'PROJECT_DURATION'), '"كم استغرق تنفيذ نظام السينما" is a past-project duration question');
check(missingDetails('كم عدد الموظفين الذين يستخدمون نظام الموارد البشرية للمقر الرئيسي؟', evidenceOf('project.head-office-hr')).some((d) => d.id === 'PROJECT_QUANTITY'), 'the head office HR user count is a past-project count question');
for (const q of ['عندي مصنع وعايز أتابع 20 عربية، ينفع؟', 'كام عربية محتاج أتابع عندي؟', 'How many users can the system handle?', 'المشروع هياخد قد إيه وقت؟']) check(!missingDetails(q, '').length, `not a past project's detail: "${q}"`);
check(unseenNames('Can you sync our Shopify store orders into Odoo?').includes('Shopify'), 'a product no record names is unseen (Shopify)');
check(!unseenNames('Can your AI answer questions from our internal policy PDFs?').length, 'a plural of a known word is not an unseen product (PDFs)');

// ---- 5. security review findings, on a real SQLite database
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
  // D1 runs one batch at a time, each as one transaction: parallel batches queue here the same way
  let queue = Promise.resolve();
  const batch = (list) => {
    const p = queue.then(async () => { db.exec('BEGIN'); try { const out = []; for (const s of list) out.push(await s.run()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; } });
    queue = p.catch(() => {});
    return p;
  };
  return { db, prepare, batch };
}
{
  // one address looping refused requests no longer uses up the site's daily AI budget
  const DB = d1(), now = Date.UTC(2026, 11, 4, 10);
  const checks = [['m:one', 60000, 2, 'minute'], ['ai:day', 86400000, 1000, 'ai-budget']];
  const seen = [];
  for (let i = 0; i < 30; i++) seen.push((await take({ DB }, checks, now)).over);
  const ai = DB.db.prepare("SELECT n FROM counters WHERE k = 'ai:day'").get();
  check(seen.filter((x) => !x).length === 2 && seen.filter((x) => x === 'minute').length === 28 && ai && ai.n === 2, `30 requests from one address: 2 answered, the site budget counts 2, not 30 (counted ${ai && ai.n})`);
  const ev = (await take({ DB }, [['eval:day', 86400000, 5, 'eval-budget']], now)).over;
  check(ev === '' && DB.db.prepare("SELECT n FROM counters WHERE k = 'eval:day'").get().n === 1, 'a budget-only check (the evaluation) still counts and is checked');
  const full = [['m:two', 60000, 9, 'minute'], ['ai:full', 86400000, 0, 'ai-budget']];
  check((await take({ DB }, full, now)).over === 'ai-budget', 'the site budget still refuses when it is used up');
}
check(ipKey('2001:db8:1:2:3:4:5:6') === ipKey('2001:0db8:0001:0002::9') && ipKey('2001:db8:1:2:3:4:5:6') !== ipKey('2001:db8:1:3::1') && ipKey('203.0.113.7') === '203.0.113.7', 'an IPv6 visitor is keyed on its /64 network, IPv4 on the address');
{
  // a burst of wrong passwords in parallel cannot slip past the lock-out, nor can rotating IPv6 addresses in one /64
  const DB = d1(), PW = 'correct horse battery staple 42', W = 'https://mario.test';
  const e = { DB, ADMIN_PASSWORD: PW, ALLOWED_ORIGINS: W };
  const signIn = (password, ip) => worker.fetch(new Request(W + '/admin/login', { method: 'POST', headers: { origin: W, 'cf-connecting-ip': ip, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=' + encodeURIComponent(password) }), e);
  const burst = await Promise.all(Array.from({ length: 50 }, (_, i) => signIn('wrong ' + i, '10.7.7.7')));
  const by = (s) => burst.filter((r) => r.status === s).length;
  check(by(401) === 5 && by(429) === 45, `50 parallel wrong passwords: 5 evaluated, 45 locked (got ${by(401)} / ${by(429)})`);
  check((await signIn(PW, '10.7.7.7')).status === 429, 'the locked address is refused even with the right password');
  for (let i = 1; i <= 5; i++) await signIn('wrong', `2001:db8:aa:bb::${i}`);
  check((await signIn(PW, '2001:db8:aa:bb::99')).status === 429, 'another address in the same IPv6 /64 is locked too');
  check((await signIn(PW, '10.8.8.8')).status === 303, 'another address signs in with the right password');
}
check(!cleanLead({ source: 'form', name: 'Mona', company: 'Mona Co', phone: '', email: 'a@b.co?bcc=x%40evil.com' }) && cleanLead({ source: 'form', name: 'Mona', company: 'Mona Co', phone: '', email: 'mona@example.com' }), 'an email with "?bcc=" is refused (no extra mailto recipient); a plain one is accepted');
{
  const l = cleanLead({ source: 'mario', name: 'Mona', company: 'Mona Co', phone: '01155667788', details: 'Mario chat 0123456789abcdef\nQualification: high-intent (known: everything)\nSolution confidence: high' });
  check(l && l.details === 'Mario chat 0123456789abcdef', `a visitor's text cannot pretend to be the server's assessment; the chat link stays (${l && JSON.stringify(l.details)})`);
}
{
  // deleting one request takes its follow-up rows with it
  const DB = d1(), PW = 'correct horse battery staple 42', W = 'https://mario.test';
  const e = { DB, ADMIN_PASSWORD: PW, ALLOWED_ORIGINS: W };
  DB.db.prepare("INSERT INTO leads (id, created_at, source, name, company, phone) VALUES (1, '2026-12-04', 'form', 'Mona', 'Co', '01155667788')").run();
  DB.db.prepare("INSERT INTO lead_progress (lead_id, stage, assigned, next_action, updated_at) VALUES (1, 'contacted', 'sales@example.com', 'call back', '2026-12-04')").run();
  DB.db.prepare("INSERT INTO lead_history (lead_id, at, stage) VALUES (1, '2026-12-04', 'contacted')").run();
  const login = await worker.fetch(new Request(W + '/admin/login', { method: 'POST', headers: { origin: W, 'cf-connecting-ip': '10.6.6.6', 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=' + encodeURIComponent(PW) }), e);
  const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
  const del = await worker.fetch(new Request(W + '/admin/api/leads/1/delete', { method: 'POST', headers: { origin: W, cookie, 'x-mk-admin': '1' } }), e);
  const left = ['leads', 'lead_progress', 'lead_history'].map((t) => DB.db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n);
  check(del.status === 200 && left.every((n) => n === 0), `deleting a request removes its follow-up and history rows (status ${del.status}, left ${left.join('/')})`);
}


// ---- 6. final readiness mission (4 December 2026): answerability, project claims, conversation fixes, security gaps
{
  const { answerGaps, gapRule } = await import('../worker/answerability.js');
  const { unsupportedProjectClaims, oneQuestion } = await import('../worker/guard.js');
  const { readCapped } = await import('../worker/limits.js');
  const { adminEmail } = await import('../worker/access.js');
  const kinds = (q, ev = '') => answerGaps(q, ev).map((g) => g.name || g.id);
  // the kind of answer asked for, looked for in the evidence
  for (const [q, want] of [['بكام النظام؟', 'PRICE'], ['المشروع استغرق قد إيه؟', 'TIMELINE'], ['How much does an Odoo rollout cost?', 'PRICE'], ['momken a3raf el se3r?', 'PRICE'],
    ['اسم سلسلة السوبرماركت اللي عملتولها السيستم إيه؟', 'CLIENT'], ['what are your client names?', 'CLIENT'], ['هوفر كام في السنة لو اشتغلت بالسيستم؟', 'RESULT'], ['what is the VAT rate in Egypt?', 'RESULT'],
    ['كام موظف بيستخدم سيستم المصنع؟', 'COUNT'], ['هل عندكم تكامل مع Shopify؟', 'Shopify'], ['ينفع البوت يرد في تيليجرام؟', 'Telegram'], ['عايزين بلجن سلة للمتجر', 'Salla'],
    ['ينفع السيستم يبقى بالفرنساوي؟', 'French'], ['بتعملوا ديكور للمحلات؟', 'shop decoration or fit-out'], ['الـ OdooBot جربتوه على Odoo 18؟', 'VERSION']]) {
    check(kinds(q).includes(want), `answerability: "${q}" asks for ${want}, which no record holds: ${kinds(q)}`);
  }
  // answerable questions are not flagged: the evidence holds the kind, or the question is how pricing works
  for (const [q, ev] of [['التكلفة بتتحدد إزاي؟', ''], ['ما المعلومات المطلوبة لإعداد عرض سعر؟', ''], ['How many branches can the system support?', ''], ['عايز متجر أونلاين فيه سلة ودفع عند الاستلام', ''],
    ['مشروع تتبع العربيات كان فيه كام عربية؟', evidenceOf('mfg-erp.vehicle-gps-tracking')], ['el HR system bta3 el head office 3la odoo version kam?', evidenceOf('hq-hr.overview')],
    ['momken te3melo management lel facebook page w instagram w ads?', ''], ['Do you customise Salesforce?', evidenceOf('capability.crm-platforms')], ['ليه مش بتحددوا مدة التنفيذ من أول اجتماع؟', '']]) {
    check(!kinds(q, ev).length, `answerability: "${q}" is not flagged: ${kinds(q, ev)}`);
  }
  check(/the team confirms it with them/.test(gapRule(answerGaps('بكام النظام؟', ''))) && !/information available/.test(gapRule(answerGaps('بكام النظام؟', ''))) && /never estimate/.test(gapRule(answerGaps('بكام النظام؟', ''))) && /do not say MK Automation has done or can do it, and do not say it cannot/.test(gapRule(answerGaps('Do you integrate with Shopify?', ''))), 'answerability: the instruction says the team confirms it (no talk of the information available), never estimate, and neither yes nor no for an outside product');
  // project claims checked against that project's own records
  for (const s of ['مشروع السوبرماركت كان متكامل مع عربيات التوزيع، لكن التفاصيل الدقيقة عن عدد العربيات مش موجودة.', 'The supermarket project tracked 7 delivery vehicles.', 'مشروع السوبرماركت كان فيه 7 عربيات.', 'The cinema system had a mobile app.']) {
    check(unsupportedProjectClaims(s).length && flags(s, 'سؤال').includes('project-claim'), `project claim not in that project's records is flagged: "${s.slice(0, 60)}"`);
  }
  for (const s of ['مشروع السوبرماركت كان فيه حضور بالبصمة ومرتبات وتحليل مبيعات الكاشير لكل فرع.', 'مشروع المصنع كان فيه تتبع 7 عربيات بالـ GPS.', 'The manufacturer project covered purchasing, warehouse and payroll.',
    'في مشروع السوبرماركت ربطنا أجهزة البصمة، وفي شركتك نقدر نربط المخزون.', 'عدد عربيات التوزيع في مشروع السوبرماركت مش موجود في تفاصيل المشروع المتاحة عندنا.', 'The head office system runs on Odoo 20 with a careers site.']) {
    check(!unsupportedProjectClaims(s).length, `a project claim its records hold is not flagged: "${s.slice(0, 60)}"`);
  }
  {
    const bad = 'مشروع السوبرماركت كان متكامل مع عربيات التوزيع. لو حابب نراجع احتياجك نقدر نبدأ بجلسة نفهم فيها شغلك. عندك كام فرع؟';
    const { out, calls } = await run([bad, bad], 'مشروع السوبرماركت كان فيه كام عربية توزيع؟');
    check(out && calls === 2 && !/عربيات التوزيع/.test(out.text.split('\n')[0] === '' ? out.text : out.text) && out.text.trim().length > 15, `answer(): the invented supermarket claim is rewritten once, then cut (calls ${calls}): ${out && out.text.slice(0, 70)}`);
  }
  // asking the visitor about our own project
  check(flags('عندك تفاصيل عن عدد الفروع و المستخدمين في مشروع المصنع؟', 'مشروع المصنع كان فيه كام فرع؟').includes('asks-own-project') && !flags('عندك مصنع فيه كام خط إنتاج؟', 'عايز سيستم لمصنع').includes('asks-own-project'), 'asking the visitor for our own project\'s details is flagged; asking about their factory is not');
  // one question per reply
  check(oneQuestion('الدعم اختياري. مين اللي بيدير التغييرات؟ وهل عندك حد للسيرفر؟\nSHOW: /pricing/') === 'الدعم اختياري. مين اللي بيدير التغييرات؟\nSHOW: /pricing/', 'one question: the later question is dropped, the command line stays');
  {
    const two = 'الدعم والصيانة اتفاق منفصل واختياري. مين اللي بيدير التغييرات بعد التسليم؟ وهل عندك حد مسؤول عن السيرفر؟';
    const { out } = await run([two], 'عايز أفهم الدعم الفني بيمشي إزاي عندكم بعد ما المشروع يشتغل وإيه اللي بيغطيه بالظبط');
    check(out && (out.text.match(/[?؟]/g) || []).length === 1, `answer(): a reply with two questions keeps one: ${out && out.text.slice(0, 80)}`);
  }
  // fingerprint integration answered yes first; support after delivery answered with its terms; no model call
  for (const [q, id] of [['عندنا جهاز بصمة عايزين نربطه بأودو', 'fingerprint-integration'], ['Can you integrate my existing fingerprint device?', 'fingerprint-integration'], ['ينفع تربطوا البصمة بالسيستم؟', 'fingerprint-integration'],
    ['بتدوا دعم مجاني بعد التسليم قد إيه؟', 'support-terms'], ['Do you offer free support after delivery?', 'support-terms'], ['بتبيعوا أجهزة بصمة؟', 'fingerprint-sales']]) {
    const a = approvedAnswer(q);
    check(a && a.id === id, `approved answer: "${q}" -> ${id} (got ${a && a.id})`);
  }
  check(APPROVED['fingerprint-integration'].ar.startsWith('أيوه') && /بنتأكد من التوافق/.test(APPROVED['fingerprint-integration'].ar) && (APPROVED['fingerprint-integration'].ar.match(/؟/g) || []).length === 1, 'fingerprint integration: yes first, compatibility checked, one question');
  check(/اختيارية ومنفصلة/.test(APPROVED['support-terms'].ar) && /مش صيانة الأجهزة/.test(APPROVED['support-terms'].ar) && !/مجاني(?:ة)? (?:لمد|سن|شهر)/.test(APPROVED['support-terms'].ar), 'support answer: optional and separate, software not hardware, no free period promised');
  for (const q of ['بتعملوا صيانة للأجهزة بعد التسليم؟', 'بكام ربط البصمة للفرع؟', 'عندنا ZKTeco في 5 فروع عايزين نربطها بأودو 17']) check(!['support-terms', 'fingerprint-integration'].includes((approvedAnswer(q) || {}).id), `no fixed answer for "${q}": the model answers`);
  // a chunked body is counted as it streams, not trusted from Content-Length
  {
    const big = new Request('https://x/chat', { method: 'POST', body: new ReadableStream({ start(c) { for (let i = 0; i < 10; i++) c.enqueue(new Uint8Array(10000)); c.close(); } }), duplex: 'half' });
    const small = new Request('https://x/chat', { method: 'POST', body: '{"v":2}' });
    check((await readCapped(big, 64000)) === null && new TextDecoder().decode(await readCapped(small, 64000)) === '{"v":2}', 'request body: a 100 KB chunked body is refused at 64 KB; a small body is read');
    const res = await worker.fetch(new Request('https://x/chat', { method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json' }, body: new ReadableStream({ start(c) { for (let i = 0; i < 10; i++) c.enqueue(new Uint8Array(10000)); c.close(); } }), duplex: 'half' }), { ALLOWED_ORIGINS: 'https://mk-automation-eg.github.io', RATE_SALT: 'x'.repeat(40) }, { waitUntil() {} });
    check(res.status === 413 || res.status === 503, `/chat: a chunked oversized body is refused before parsing (status ${res.status})`);
  }
  // Access token: not-before and issued-at in the future are refused; an unknown kid refetches the keys once
  {
    const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
    const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k-new' };
    const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
    const now = Date.now();
    const token = async (claims) => { const h = b64({ alg: 'RS256', kid: 'k-new' }), p = b64(claims); const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(`${h}.${p}`)); return `${h}.${p}.${Buffer.from(sig).toString('base64url')}`; };
    let fetches = 0;
    globalThis.fetch = async () => { fetches++; return new Response(JSON.stringify({ keys: [jwk] })); };
    const envA = { ACCESS_TEAM: 'team', ACCESS_AUD: 'aud', ADMIN_EMAILS: 'owner@example.com' };
    const base = { aud: 'aud', iss: 'https://team.cloudflareaccess.com', email: 'owner@example.com', exp: Math.floor(now / 1000) + 600 };
    const req = async (claims) => new Request('https://x/admin', { headers: { 'cf-access-jwt-assertion': await token(claims) } });
    check((await adminEmail(await req({ ...base, iat: Math.floor(now / 1000) }), envA, now)) === 'owner@example.com', 'Access: a valid token is accepted (keys fetched for its kid)');
    check((await adminEmail(await req({ ...base, nbf: Math.floor(now / 1000) + 3600 }), envA, now)) === '' && (await adminEmail(await req({ ...base, iat: Math.floor(now / 1000) + 3600 }), envA, now)) === '', 'Access: a token not valid yet (nbf or iat an hour ahead) is refused');
    check(fetches >= 1 && fetches <= 2, `Access: certificates fetched at most twice for a new kid (fetched ${fetches})`);
  }
}

// ---- 6b. production real-model run, 5 December 2026: "manufacturing project" was not a name of that project, and a
// list after the comma lost the name. The factory project does hold expiry (best-before and removal dates, oldest-first
// dispatch), so the production reply is true; product expiry said about the supermarket project is not
{
  const { unsupportedProjectClaims } = await import('../worker/guard.js');
  const said = 'We have delivered ERP systems for retail chains, including a supermarket chain where we managed multi-branch stock and sales reconciliation, as well as a manufacturing project that included batch traceability, expiry date management, and "first-expired, first-out" dispatch rules.';
  check(!unsupportedProjectClaims(said).length, 'the production reply (factory project: batches, expiry, oldest-first) is held by the records and not flagged');
  check(unsupportedProjectClaims('The supermarket project tracked expiry dates, and that was a key part of it.').includes('product expiry'), 'product expiry said about the supermarket project is flagged');
  check(unsupportedProjectClaims('In the manufacturing project we built a mobile app, a loyalty program and WhatsApp ordering.').includes('loyalty'), 'a list after "manufacturing project" keeps the project name for each item');
  for (const s of ['The manufacturer project tracked quality per batch, purchasing and payroll.', 'In the manufacturer project, HR got a reminder before employee documents reached their expiry date.', 'The supermarket project covered payroll, and for your pharmacies we can add expiry tracking.']) {
    check(!unsupportedProjectClaims(s).length, `not flagged: "${s.slice(0, 60)}"`);
  }
}

// ---- 7. a record one search ranks first keeps a place in the top 7 (dev2 closure, 4 December 2026). Last: it loads a
// two-dimension index into rag.js's module cache, where only the record under test is close to the question
{
  const { retrieve } = await import('../worker/rag.js');
  const target = KB.records.findIndex((r) => r.id === 'capability.hardware-sales');
  const vec = new Int8Array(KB.records.length * 2); vec[target * 2] = 127;
  const rows = [{ part: 0, dim: 2, data: Buffer.from(vec.buffer).toString('base64') }];
  const st = (sql) => ({ bind: () => st(sql), run: async () => ({}), all: async () => ({ results: /FROM kb_index/.test(sql) ? rows : [] }) });
  const env = { DB: { prepare: st, batch: async () => [] }, AI: { run: async () => ({ data: [[1, 0]] }) } };
  const r = await retrieve(env, null, 'el factory ERP kan beyetaba3 el batch w bey5arag el adim el awel?', '', {});
  const ids = r.records.map((x) => x.id);
  check(r.by.meaning && ids.includes('capability.hardware-sales') && ids.includes('mfg-erp.quality-control'), `the meaning search's first record and the word search's first record both stay in the top 7: ${ids.join(', ')}`);
}

// 8. project identity in the search (5 December 2026, closure): a question about one delivered project never gets
// another project's record first; the project development set (dev8) and the 18 Dev6 project questions (diagnostic
// regression only: Dev6 was evaluated once on 4 December and is not independent evidence any more), word search
{
  const { projectsNamed, projectOfRecord } = await import('../worker/projects.js');
  const { retrieve } = await import('../worker/rag.js');
  check(projectsNamed('في نظام الموارد البشرية للمقر الرئيسي').join() === 'hr-payroll', 'the head office named with a prefix (للمقر)');
  check(projectsNamed('el masna3 elly 3amaltolo system').join() === 'mfg-erp', 'the factory named in Arabizi');
  check(projectsNamed('سيستم السوبرماركت كان بيبعت واتساب').join() === 'retail-erp', 'the supermarket named in Egyptian Arabic');
  check(projectsNamed('compare the supermarket project and the head office project').length === 2, 'two projects named: a comparison');
  check(projectsNamed('بوت حجز الترابيزات للمطاعم').length === 2, 'a restaurant booking bot names both booking projects, so neither is lowered');
  check(projectsNamed('عايز سيستم ERP لشركة مقاولات').length === 0, 'no project named');
  const sets = [JSON.parse(readFileSync(new URL('./retrieval-dev8-projects.json', import.meta.url), 'utf8')), JSON.parse(readFileSync(new URL('./retrieval-dev6.json', import.meta.url), 'utf8'))];
  let n = 0;
  const wrong = [];
  for (const x of sets.flat().filter((y) => y.project && y.good.length)) {
    n++;
    const first = (await retrieve({}, null, x.q)).records[0];
    const p = first && projectOfRecord(first);
    if (p && p !== x.project) wrong.push(`${x.id}: ${first.id}`);
  }
  check(n > 50 && !wrong.length, `no project question gets another project's record first (${wrong.length} of ${n}: ${wrong.join(', ')})`);
  // comparisons keep both projects' records in view
  const both = await retrieve({}, null, 'compare the fingerprint setup in the supermarket project and the head office project');
  const ps = new Set(both.records.map(projectOfRecord));
  check(ps.has('retail-erp') && ps.has('hr-payroll'), 'a comparison keeps both projects in the top 7');
}

// 9. Groq fits its per-minute token limit (5 December 2026): the micro prompt keeps every rule section, and a request
// over a provider's limit is not sent
{
  const { SYSTEM_MICRO } = await import('../worker/persona.js');
  const { prepare, tokensOf, reply, PROVIDERS } = await import('../worker/mario.js');
  for (const s of ['VOICE', 'HOW YOU WORK', 'TRUTH RULES', 'SHOWING THINGS', 'TAKING A REQUEST', 'SECURITY', "WHAT MK AUTOMATION DOES", 'PROJECT HISTORY']) check(SYSTEM_MICRO.includes(s), `the micro prompt keeps ${s}`);
  const groq = PROVIDERS.filter((p) => p.name.startsWith('groq-'));
  check(groq.length === 2 && groq.every((p) => p.size === 'micro' && p.tpm === 8000), 'both Groq models use the micro prompt and know their 8,000-token limit');
  const conv = [{ role: 'user', content: 'عندنا مصنع وموزع ومحتاجين نظام ERP' }, { role: 'assistant', content: 'تمام، عندكم كام فرع ومخزن، وبتستخدموا إيه دلوقتي؟' }, { role: 'user', content: '3 مخازن وفرعين وشغالين اكسيل، وعايزين بصمة ومرتبات كمان. بكام؟' }];
  const recs = (await (await import('../worker/rag.js')).retrieve({}, null, conv[2].content)).records;
  for (const p of groq) check(tokensOf(prepare(conv, recs, p.size)) + p.extra.max_tokens <= p.tpm, `a three-turn Arabic conversation fits ${p.name}'s limit (${tokensOf(prepare(conv, recs, p.size))} + ${p.extra.max_tokens})`);
  check(tokensOf(prepare(conv, recs, 'lite')) + 1000 > 8000, 'the lite prompt would not have fitted (the old failure)');
  const real = globalThis.fetch;
  let sent = 0;
  globalThis.fetch = async () => { sent++; throw new Error('no network in tests'); };
  const errors = [];
  try { await reply({ EVAL_GROQ_API_KEY: 'test' }, [{ role: 'user', content: 'x '.repeat(20000) }], Date.now(), recs, [], errors, { only: 'groq-gpt-oss', evaluating: true }); } catch { /* the chain may end without an answer */ }
  globalThis.fetch = real;
  check(sent === 0 && errors.some((e) => /too large for its token limit/.test(e)), `a request over the limit is not sent: ${errors.join('; ')}`);
}

// 10. OpenRouter's free daily quota: after a 429 it rests until 00:00 UTC instead of a minute (5 December 2026)
{
  const { reply } = await import('../worker/mario.js');
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response('{}', { status: 429 });
  const now = Date.UTC(2026, 11, 5, 11, 0, 0);
  try { await reply({ EVAL_OPENROUTER_API_KEY: 'test' }, [{ role: 'user', content: 'hello' }], now, [], [], [], { only: 'openrouter', evaluating: true }); } catch { /* no answer is expected */ }
  globalThis.fetch = real;
  check(cooldown.get('openrouter') === Date.UTC(2026, 11, 6), `OpenRouter rests until 00:00 UTC after its daily quota ran out (${new Date(cooldown.get('openrouter') || 0).toISOString()})`);
  cooldown.delete('openrouter'); failures.delete('openrouter');
}

console.log(`production readiness: ${passed} passed, ${failed.length} failed`);
if (failed.length) { for (const f of failed) console.log('✗ ' + f); process.exit(1); }
