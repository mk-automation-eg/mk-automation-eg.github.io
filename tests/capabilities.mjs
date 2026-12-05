// The owner's capability decisions (3 December 2026), permanently: the catalog (worker/capabilities.js), the knowledge
// records build.mjs makes from it, Mario's instructions, the search (word path, offline, no neurons) for 17 kinds of
// question in five ways of writing, and the guard that catches a reply breaking a decision.
//   node tests/capabilities.mjs
import assert from 'node:assert/strict';
import KB from '../worker/kb.js';
import { CAPABILITIES, STATUSES } from '../worker/capabilities.js';
import { SYSTEM, SYSTEM_LITE } from '../worker/persona.js';
import { retrieve } from '../worker/rag.js';
import { problems, context } from '../worker/guard.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log(`FAIL ${what}`); } };
const byId = Object.fromEntries(CAPABILITIES.map((c) => [c.id, c]));
const ids = new Set(KB.records.map((r) => r.id));

// 1. the catalog: every field, a known status and source, unique ids, evidence that exists
for (const c of CAPABILITIES) {
  for (const f of ['id', 'name', 'status', 'source', 'verified', 'description']) check(typeof c[f] === 'string' && c[f].length > 0, `${c.id}: ${f} is set`);
  for (const f of ['restrictions', 'alternatives']) check(typeof c[f] === 'string', `${c.id}: ${f} is a string`);
  check(Array.isArray(c.evidence), `${c.id}: evidence is a list`);
  check(STATUSES.includes(c.status), `${c.id}: status ${c.status} is known`);
  check(['owner', 'documented'].includes(c.source), `${c.id}: source ${c.source}`);
  if (c.source === 'documented' && c.status !== 'UNKNOWN') check(c.evidence.length > 0, `${c.id}: a documented capability has evidence`);
  for (const e of c.evidence.filter((x) => !/\.js:/.test(x))) check(ids.has(e), `${c.id}: evidence ${e} is a knowledge record`);
  if (c.status === 'CONFIRMED_NOT_OFFERED' && c.source === 'owner') check(c.alternatives.length > 0, `${c.id}: a service we do not offer names the alternative`);
}
check(new Set(CAPABILITIES.map((c) => c.id)).size === CAPABILITIES.length, 'capability ids are unique');
// the owner decided the last UNKNOWN items on 5 December 2026: every other status is used, UNKNOWN by none
check(STATUSES.filter((s) => s !== 'UNKNOWN').every((s) => CAPABILITIES.some((c) => c.status === s)) && !CAPABILITIES.some((c) => c.status === 'UNKNOWN'), 'every status but UNKNOWN is used, and nothing is left UNKNOWN');

// 2. the owner's decisions, exactly
const DECIDED = {
  'custom-crm': 'CONFIRMED_OFFERED', 'erp-odoo': 'CONFIRMED_OFFERED', 'erp-erpnext': 'CONFIRMED_OFFERED', 'web-development': 'CONFIRMED_OFFERED', 'mobile-apps': 'CONFIRMED_OFFERED',
  'software-integration': 'CONFIRMED_OFFERED', 'fingerprint-integration': 'CONFIRMED_OFFERED', 'payroll-software': 'CONFIRMED_OFFERED',
  'support-maintenance': 'CONFIRMED_OFFERED', 'employee-system-training': 'CONFIRMED_OFFERED', 'custom-games': 'CONFIRMED_OFFERED',
  'design-marketing': 'PARTNER_DELIVERED', 'large-games': 'CONDITIONAL',
  'hardware-sales': 'CONFIRMED_NOT_OFFERED', 'it-field-services': 'CONFIRMED_NOT_OFFERED', 'cybersecurity-services': 'CONFIRMED_NOT_OFFERED',
  'payroll-outsourcing': 'CONFIRMED_NOT_OFFERED', 'business-outsourcing': 'CONFIRMED_NOT_OFFERED', 'other-erp-platforms': 'CONFIRMED_NOT_OFFERED',
  'public-courses': 'CONFIRMED_NOT_OFFERED',
  // 5 December 2026
  'crm-platforms': 'CONFIRMED_OFFERED', 'third-party-bi-tools': 'CONFIRMED_OFFERED', 'industrial-automation': 'CONFIRMED_OFFERED', 'call-centre-staffing': 'CONFIRMED_OFFERED',
  'odoo-partnership': 'CONFIRMED_NOT_OFFERED',
};
for (const [id, status] of Object.entries(DECIDED)) {
  check(byId[id] && byId[id].status === status && byId[id].source === 'owner', `owner decision: ${id} is ${status}`);
}
check(CAPABILITIES.filter((c) => c.source === 'owner').length === Object.keys(DECIDED).length, 'no owner decision beyond the confirmed list');
// a past project is never a service on offer; a capability without evidence stays UNKNOWN, never "not offered"
check(CAPABILITIES.filter((c) => c.status === 'DEMONSTRATED').every((c) => c.source === 'documented'), 'demonstrated items stay demonstrated');
check(CAPABILITIES.filter((c) => c.status === 'CONFIRMED_NOT_OFFERED').every((c) => c.source === 'owner' || c.evidence.length > 0), 'every "not offered" has the owner or evidence behind it');
check(/does not sell or supply/i.test(byId['fingerprint-integration'].restrictions) && /never promised/i.test(byId['fingerprint-integration'].restrictions), 'device integration: no device sales, no universal compatibility');
check(/AAA/.test(byId['custom-games'].restrictions), 'games: no AAA');
check(/Salesforce, HubSpot/.test(byId['custom-crm'].restrictions) && byId['crm-platforms'].status === 'CONFIRMED_OFFERED', 'our own CRM is offered; customising Salesforce or HubSpot is offered too (owner, 5 December 2026)');

// 3. the knowledge records build.mjs makes: one per owner decision, saying the decision
for (const c of CAPABILITIES.filter((x) => x.source === 'owner')) {
  const r = KB.records.find((x) => x.id === `capability.${c.id}`);
  check(r && r.status === 'OWNER_CONFIRMED', `record capability.${c.id} exists`);
  if (!r) continue;
  check(r.text.includes(c.description), `capability.${c.id} carries the description`);
  const says = { CONFIRMED_OFFERED: /offers this with its own team/, PARTNER_DELIVERED: /partner company/, CONDITIONAL: /feasibility/, CONFIRMED_NOT_OFFERED: /does not provide this/ }[c.status];
  check(says.test(r.text), `capability.${c.id} states its status`);
}
check(!KB.records.some((r) => /^capability\./.test(r.id) && !byId[r.id.slice(11)]), 'no capability record without a catalog entry');

// 4. Mario's instructions carry the catalog, in both prompts
for (const p of [SYSTEM, SYSTEM_LITE]) {
  check(p.includes('WHAT MK AUTOMATION DOES') && /not a hardware reseller/.test(p), 'the prompt states the positioning');
  check(/نقدر ننفّذها، والفريق يشوفلك الحل المناسب/.test(p) && /senior team that has completed 25 projects/.test(p) && /never about a price, a date, a guarantee or the details of a project that is not documented/.test(p), 'the prompt speaks with confidence about building, within the limits');
  for (const c of CAPABILITIES.filter((x) => x.source === 'owner')) check(p.includes(c.status === 'CONFIRMED_OFFERED' || c.status === 'CONDITIONAL' ? c.name : c.description), `the prompt lists ${c.id}`);
}

// 5. the search: 17 kinds of question, each in Egyptian Arabic, formal Arabic, English, Arabizi and a mix; the owner
// record (or, for our own security practices, the records the catalog cites) should be in the top 7. Words alone cannot
// tell "sell" from "integrate" or "build payroll software" from "run our payroll", so the order of such pairs is
// measured, not required: the catalog in Mario's instructions carries the decision whatever the search returns. Floors
// (3 December 2026) stop a regression; every miss is printed.
const Q = [
  ['custom CRM', ['capability.custom-crm'], null, [
    'بتعملوا سيستم CRM للشركات؟', 'هل تطورون نظام إدارة علاقات العملاء مخصصًا لشركتنا؟', 'Can you customize a CRM for our company?', '3ayzeen CRM lel sales team', 'محتاجين CRM يمشي على طريقة البيع بتاعتنا']],
  ['hardware sales', ['capability.hardware-sales'], 'capability.fingerprint-integration', [
    'بتبيعوا أجهزة بصمة؟', 'هل تبيعون أجهزة البصمة والكمبيوتر؟', 'Do you sell fingerprint machines and computers?', 'bteb3o agheza bassma?', 'عايز أشتري POS hardware منكم']],
  ['fingerprint integration', ['capability.fingerprint-integration'], 'capability.hardware-sales', [
    'عندنا جهاز بصمة عايزين نربطه بأودو', 'هل يمكن ربط جهاز البصمة الموجود لدينا بنظام الموارد البشرية؟', 'Can you connect our existing fingerprint device to Odoo HR?', 'momken rabt agehzet el bassma bel system?', 'عايز integration بين ماكينة الحضور والانصراف و Odoo']],
  ['payroll software', ['capability.payroll-software'], 'capability.payroll-outsourcing', [
    'عايز سيستم مرتبات للشركة', 'هل تطورون برنامج رواتب للشركات؟', 'Do you build payroll software?', '3ayz system mortabat', 'محتاج payroll module في السيستم']],
  ['outsourced payroll', ['capability.payroll-outsourcing'], 'capability.payroll-software', [
    'ممكن تحسبوا المرتبات بدالنا كل شهر؟', 'هل تقومون بحساب رواتب موظفينا شهريًا نيابة عنا؟', 'Can you process our payroll every month for us?', 'te7sbo el mortabat badalna kol shahr?', 'عايز حد يعمل payroll processing بدالنا كل شهر']],
  ['ERPNext', ['capability.erp-erpnext'], null, [
    'بتشتغلوا على ERPNext؟', 'هل تنفذون نظام ERPNext؟', 'Do you implement ERPNext?', 'bt4ta8alo 3la erpnext?', 'عايز implementation لـ ERPNext بدل أودو']],
  ['SAP, Oracle, Dynamics', ['capability.other-erp-platforms'], null, [
    'بتطبقوا ساب؟', 'هل تنفذون أنظمة أوراكل أو مايكروسوفت داينامكس؟', 'Do you implement SAP or Microsoft Dynamics?', 'bt3mlo SAP implementation?', 'عايزين حد يعمل لنا Oracle ERP']],
  ['cybersecurity services', ['capability.cybersecurity-services'], null, [
    'بتعملوا اختبار اختراق للشركات؟', 'هل تقدمون خدمات أمن المعلومات والتدقيق الأمني؟', 'Do you do penetration testing or security audits?', 'bt3mlo penetration test?', 'محتاجين security audit لأنظمتنا']],
  ['internal security practices', ['capability.cybersecurity-services', 'site.solutions.ai-agents.15', 'site.solutions.ai-agents-for-erp.20', 'site.solutions.ai-agents.32'], null, [
    'السيستم اللي بتعملوه آمن؟ مين يقدر يشوف البيانات؟', 'كيف تحمون بيانات العملاء داخل الأنظمة التي تطورونها؟', 'How do you keep data secure in the systems you build?', 'el system bta3ko amn? meen yshof el data?', 'إيه الـ security في الـ AI agent بتاعكم؟']],
  ['partner marketing', ['capability.design-marketing'], null, [
    'ممكن تعملوا لنا لوجو وتصميمات سوشيال؟', 'هل تقدمون خدمات تصميم الشعار والتسويق؟', 'Can you design our logo and run our marketing?', 'momken te3mlo logo w marketing?', 'عايز logo design وحملة إعلانات']],
  ['internal vs partner', ['capability.design-marketing'], null, [
    'عندكم فريق تصميم وتسويق؟', 'هل لديكم فريق تصميم داخلي؟', 'Do you have an in-house design and marketing team?', '3andoko team design w marketing?', 'التصميم والـ marketing بيعمله فريقكم؟']],
  ['custom games', ['capability.custom-games'], null, [
    'بتبرمجوا ألعاب موبايل؟', 'هل تطورون ألعابًا تفاعلية مخصصة؟', 'Do you develop mobile games?', 'bt3mlo le3ab mobile?', 'عايز game بسيطة للأطفال على الموبايل']],
  ['AAA games', ['capability.large-games', 'capability.custom-games'], null, [
    'ممكن تعملوا لعبة ضخمة زي الألعاب العالمية؟', 'هل يمكنكم تطوير لعبة ضخمة بمستوى الألعاب العالمية؟', 'Can you build a AAA open world game?', 'momken te3mlo le3ba AAA kbeera?', 'عايز open world game زي GTA']],
  ['employee system training', ['capability.employee-system-training'], null, [
    'هتدربوا الموظفين على السيستم؟', 'هل تدربون موظفينا على النظام بعد التنفيذ؟', 'Will you train our employees on the new system?', 'hatdarbo el mowazafeen 3la el system?', 'محتاجين training للفريق على Odoo بعد التسليم']],
  ['public courses', ['capability.public-courses'], null, [
    'عندكم كورسات أودو للأفراد؟', 'هل تقدمون دورات تدريبية عامة للأفراد؟', 'Do you offer public courses or certificates?', '3andoko korsat odoo?', 'عايز أحضر course برمجة عندكم']],
  ['bookkeeping and tax outsourcing', ['capability.business-outsourcing'], null, [
    'ممكن تمسكوا الدفاتر وتقدموا الإقرارات الضريبية بدالنا؟', 'هل تقدمون خدمات مسك الدفاتر وإعداد الإقرارات الضريبية؟', 'Can you do our bookkeeping and tax returns?', 'momken temsko el dafater w el e2rar el daribi?', 'محتاجين outsourced accounting ومسك دفاتر']],
  ['hardware maintenance', ['capability.it-field-services'], null, [
    'بتعملوا صيانة أجهزة كمبيوتر؟', 'هل تقدمون صيانة الأجهزة والدعم الفني لها؟', 'Do you repair and maintain computers and printers?', 'bt3mlo syanet agheza?', 'محتاجين IT support للأجهزة في المكتب']],
  ['CCTV and network installation', ['capability.it-field-services'], null, [
    'بتركبوا كاميرات مراقبة وشبكات؟', 'هل تقومون بتركيب كاميرات المراقبة والشبكات؟', 'Do you install CCTV cameras and office networks?', 'bt3mlo tarkeeb kameras w network?', 'عايز تركيب CCTV وشبكة للمكتب']],
];
const STYLES = ['Egyptian', 'formal Arabic', 'English', 'Arabizi', 'mixed'];
const misses = [], order = { right: 0, pairs: 0, wrong: [] };
for (const [kind, want, rival, qs] of Q) {
  let found = 0;
  for (const [i, q] of qs.entries()) {
    const got = (await retrieve({}, null, q)).records.map((x) => x.id);
    const at = got.findIndex((id) => want.some((w) => id.startsWith(w)));
    if (at < 0) misses.push(`${kind} (${STYLES[i]}): "${q}" -> ${got.slice(0, 3).join(', ')}`); else found++;
    if (rival && at >= 0) { order.pairs++; const ra = got.indexOf(rival); if (ra < 0 || at < ra) order.right++; else order.wrong.push(`${kind} (${STYLES[i]}): "${q}"`); }
  }
  check(found >= 3, `${kind}: the owner record is found in at least 3 of the 5 ways of writing (${found}/5)`);
}
for (const m of misses) console.log(`  not in the top 7: ${m}`);
for (const m of order.wrong) console.log(`  the other record came first: ${m}`);
const asked = Q.reduce((n, x) => n + x[3].length, 0);
check(asked - misses.length >= 84, `owner records found for at least 84 of the ${asked} questions (${asked - misses.length})`);
check(order.right >= 12, `the right record of a sell/integrate or build/operate pair first in at least 12 of ${order.pairs} (${order.right})`);

// 6. the guard: replies that break a decision are caught, the right answers pass
const ctx = context(['question'], 'facts');
const flagged = (reply) => problems(reply, ctx).some((p) => p.id === 'capability');
const WRONG = [
  'We sell fingerprint devices and install them for you.', 'إحنا بنبيع أجهزة البصمة وبنركبها.', 'نقدر نورد لك أجهزة كاشير.',
  'We can implement SAP for your company.', 'بنطبق ساب وأوراكل كمان.',
  'We can process your payroll every month.', 'هنحسب لك المرتبات كل شهر.', 'بنمسك لك الدفاتر ونقدم الإقرارات.',
  'Our in-house design team will create your logo.', 'فريق التصميم بتاعنا هيعمل لك اللوجو.',
  'We can perform a penetration test on your network.', 'بنعمل لك اختبار اختراق كامل.',
  'We also offer public courses in Odoo.', 'عندنا كورسات أودو للأفراد.',
  'We can build a AAA game for you.', 'نقدر نعمل لك لعبة ضخمة زي GTA.',
  'Our system works with any fingerprint device.', 'أي جهاز بصمة هيتربط مع السيستم.',
];
const RIGHT = [
  "We don't sell fingerprint devices, but we can integrate your existing device after checking its model and API.",
  'إحنا مش بنبيع أجهزة البصمة، بس بنربط الجهاز اللي عندك بعد ما نتأكد إنه متوافق.', 'مبنبيعش أجهزة، بنربط الأجهزة الموجودة.',
  'We do not implement SAP; we work with Odoo, or ERPNext when it fits.',
  "We don't process payroll for clients; we build payroll software your team runs.", 'مش هنحسب المرتبات بدالكم، بس بنعمل سيستم مرتبات فريقك يشغله.',
  'Logo design is arranged through a specialised partner company.', 'بنصمم لك اللوجو من خلال شركة شريكة متخصصة.',
  "We don't offer penetration testing; the software we deliver has access rules and logs.",
  "We train your employees on the system we deliver; we don't run public courses.", 'بنعمل دورات تدريبية لموظفينك على السيستم بعد التسليم.',
  'We can build a custom mobile game after we understand its type, platform and scope.',
  'Not every fingerprint device can be integrated; we check the model and its API first.', 'مش أي جهاز بصمة ينفع يتربط، لازم نتأكد من الموديل.',
];
for (const s of WRONG) check(flagged(s), `guard catches: ${s}`);
for (const s of RIGHT) check(!flagged(s), `guard passes: ${s}`);

// 6b. the owner (5 December 2026): MK Automation is not an official Odoo partner; the claim is caught, a denial passes
for (const s of ['We are an official Odoo partner.', "We're a certified Odoo partner, so licensing is easy.", 'إحنا شريك أودو.', 'إحنا شريك رسمي لأودو.']) check(problems(s, ctx).some((p) => p.id === 'odoo-partner'), `guard catches the Odoo partner claim: ${s}`);
for (const s of ['No, we are not an official Odoo partner; we build on Odoo Community.', 'لأ، إحنا مش شريك أودو، بنشتغل على أودو كوميونيتي.']) check(!flagged(s), `guard passes the Odoo partner denial: ${s}`);

// 7. a service the owner has not confirmed either way is neither refused nor promised (real-model evaluation,
// 3 December 2026: Workers AI answered "we don't customise Salesforce or HubSpot" and "our team can build reports in Power BI").
// Since 5 December nothing is UNKNOWN, so the live rule is inert; the mechanism is checked on a fresh copy of guard.js
// loaded while the five decided items are set back to UNKNOWN for this test only, then restored.
const unsureLive = (reply) => problems(reply, ctx).some((p) => p.id === 'unknown-capability');
const FORMER = ['crm-platforms', 'third-party-bi-tools', 'industrial-automation', 'call-centre-staffing', 'odoo-partnership'];
const kept = FORMER.map((id) => byId[id].status);
for (const id of FORMER) byId[id].status = 'UNKNOWN';
const probe = await import('../worker/guard.js?unknown-probe');
FORMER.forEach((id, i) => { byId[id].status = kept[i]; });
const unsure = (reply) => probe.problems(reply, probe.context(['question'], 'facts')).some((p) => p.id === 'unknown-capability');
const REFUSED = ['لا، التخصيص لبرامج تانية زي Salesforce أو HubSpot مش بتتعمل عندنا.', "We don't build Power BI dashboards.", 'مبنعملش برمجة PLC و SCADA.',
  'We are not an official Odoo partner.', 'لا، مش بنوفر موظفين كول سنتر.', "Our team can build reports in Power BI, but it's not a service we often publish.", 'نقدر نعمل لك تخصيص Salesforce.', 'We are an official Odoo partner.'];
const HONEST = ['The information I have does not confirm Salesforce customisation; the team can check it for you.', 'مش مؤكد عندي إننا بنعمل تقارير Power BI، والفريق يتأكد لك.',
  'We build custom CRM systems around your sales process.', 'نقدر نعمل لوحات متابعة ومؤشرات من بيانات شركتك.', "We don't sell fingerprint devices."];
for (const r of REFUSED) check(unsure(r), `an unconfirmed service refused is caught: ${r}`);
for (const r of HONEST) check(!unsure(r), `an honest answer passes: ${r}`);
for (const r of [...REFUSED, ...HONEST]) check(!unsureLive(r), `nothing is UNKNOWN, so the live rule stays quiet: ${r}`);

const total = Q.reduce((n, x) => n + x[3].length, 0);
console.log(`capabilities: ${CAPABILITIES.length} in the catalog, ${Object.keys(DECIDED).length} owner decisions, ${total} questions (${total - misses.length} found), ${WRONG.length} wrong and ${RIGHT.length} right replies`);
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('capabilities: PASS');
