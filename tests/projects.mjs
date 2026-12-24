// The owner's project corrections (3 December 2026), permanently: 25 completed projects, one record each, academic
// work apart, catalog entries never counted as projects, the AI data policy kept out of the service catalog, the voice
// agent described only as voice communication with customers, and the delivered clinic project.
//   node tests/projects.mjs
import { readFileSync } from 'node:fs';
import KB from '../worker/kb.js';
import { CAPABILITIES, AI_DATA_PRIVACY_POLICY } from '../worker/capabilities.js';
import { PROJECTS, ACADEMIC_PROJECTS, NOT_COUNTED, COMPLETED_PROJECTS_TOTAL, UNDOCUMENTED, missingDetails } from '../worker/projects.js';
import { SYSTEM, SYSTEM_LITE } from '../worker/persona.js';
import { retrieve } from '../worker/rag.js';
import { problems, context } from '../worker/guard.js';

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log(`FAIL ${what}`); } };
const rec = (id) => KB.records.find((r) => r.id === id);
const ids = new Set(KB.records.map((r) => r.id));

// 1. the count: 25 completed projects, owner-confirmed; documented ones are individual, never a grouped entry
check(COMPLETED_PROJECTS_TOTAL === 25, 'the completed-project total is 25');
check(PROJECTS.length + UNDOCUMENTED === 25, 'documented plus undocumented projects make 25');
check(PROJECTS.length <= 25 && UNDOCUMENTED >= 0, 'no more documented projects than the total');
check(new Set(PROJECTS.map((p) => p.id)).size === PROJECTS.length, 'project ids are unique');
check(new Set(PROJECTS.map((p) => p.name.toLowerCase())).size === PROJECTS.length, 'no project is listed twice under the same name');
for (const p of PROJECTS) {
  check(p.type === 'commercial', `${p.id}: a counted project is a commercial delivery`);
  check(!/\b(?:and|،|,)\b.*\b(?:projects|systems)\b/i.test(p.name), `${p.id}: one project, not a group`);
  for (const f of ['name', 'provenance', 'scope', 'production', 'today']) check(typeof p[f] === 'string' && p[f].length > 0, `${p.id}: ${f} is set`);
  for (const e of p.evidence) check(ids.has(e), `${p.id}: evidence ${e} is a knowledge record`);
  check(p.evidence.length > 0 || /owner-confirmed/.test(p.provenance), `${p.id}: has evidence or an owner confirmation`);
  const r = rec(`project.${p.id}`);
  check(r && r.text.includes(p.name), `project.${p.id} has its own knowledge record`);
}
const count = rec('project.count');
check(count && /completed 25 projects/.test(count.text) && count.text.includes(`The other ${UNDOCUMENTED}`), 'the count record states 25 and how many are undocumented');
for (const p of [SYSTEM, SYSTEM_LITE]) check(p.includes('MK Automation has completed 25 projects') && PROJECTS.every((x) => p.includes(x.name)), 'Mario\'s instructions carry the count and every documented project');
// catalog entries are capabilities, not projects: no capability groups delivered projects or stands for a count
check(!CAPABILITIES.some((c) => /delivered projects/i.test(c.name) || c.evidence.filter((e) => /\.overview$|^(?:mgmt|order)-agents\./.test(e)).length > 1), 'no capability entry stands for the delivered projects');
check(CAPABILITIES.filter((c) => c.status === 'DEMONSTRATED').every((c) => !PROJECTS.some((p) => p.name === c.name)), 'a demonstrated capability is not a project entry');
// academic, open-source, prototype and portfolio work is never counted
const counted = new Set(PROJECTS.map((p) => p.id));
check(ACADEMIC_PROJECTS.length > 0 && ACADEMIC_PROJECTS.every((p) => p.type === 'academic' && !counted.has(p.id)), 'academic projects are kept apart');
check(NOT_COUNTED.every((p) => !counted.has(p.id) && ids.has(p.evidence)), 'open-source tools, prototypes and portfolio pieces are not counted');
check(/Academic work is not counted/.test(count.text), 'the count record says academic work is not counted');
for (const q of ['كام مشروع سلمتوا؟', 'How many projects have you completed?', 'kam mashroo3 3amalto?']) {
  const got = (await retrieve({}, null, q)).records.map((r) => r.id);
  check(got.includes('project.count'), `the count record is found for "${q}"`);
}

// 2. the AI data policy is a policy, not a service
check(!CAPABILITIES.some((c) => /models? on (?:the )?client/i.test(c.name + ' ' + c.description)), 'no capability is about training models on client data');
check(AI_DATA_PRIVACY_POLICY.kind === 'AI_DATA_PRIVACY_POLICY' && /does not train AI models on a client’s data/.test(AI_DATA_PRIVACY_POLICY.statement), 'the AI data policy keeps its meaning');
check(AI_DATA_PRIVACY_POLICY.evidence.every((e) => ids.has(e)) && /never train models on your data/i.test(rec('site.solutions.ai-agents.32').text), 'the policy rests on the site record');
check(/not a promise that data never leaves/.test(AI_DATA_PRIVACY_POLICY.limits), 'the policy makes no wider guarantee');
check(!/fine[-_ ]?tun|\.train\(|training job/i.test(['mario.js', 'rag.js', 'persona.js', 'guard.js'].map((f) => readFileSync(new URL(`../worker/${f}`, import.meta.url), 'utf8')).join('\n')), 'no code trains or fine-tunes a model');
for (const p of [SYSTEM, SYSTEM_LITE]) check(p.includes('AI data policy (a policy, not a service)') && !/We do not provide these:[^\n]*Training AI models/.test(p), 'the prompt keeps the policy out of the services');

// 3. the former UNKNOWN items, decided by the owner on 5 December 2026: four offered, the Odoo partnership not
for (const [id, status, says] of [['crm-platforms', 'CONFIRMED_OFFERED', /offers this with its own team/], ['third-party-bi-tools', 'CONFIRMED_OFFERED', /offers this with its own team/],
  ['industrial-automation', 'CONFIRMED_OFFERED', /offers this with its own team/], ['call-centre-staffing', 'CONFIRMED_OFFERED', /offers this with its own team/], ['odoo-partnership', 'CONFIRMED_NOT_OFFERED', /does not provide this/]]) {
  const c = CAPABILITIES.find((x) => x.id === id);
  const r = rec(`capability.${id}`);
  check(c && c.status === status && c.source === 'owner' && r && r.status === 'OWNER_CONFIRMED' && says.test(r.text) && !r.text.startsWith('Not confirmed either way'), `${id} is ${status} by the owner, with a decision record saying so`);
}

// 4. the voice agent: voice communication with customers, never orders
const voice = rec('order-agents.voice-agent');
check(/communicates with a business's customers by voice/.test(voice.text) && /not described as taking orders/.test(voice.text), 'the voice agent record says voice communication only');
check(!voice.claims.some((c) => /order/i.test(c)), 'no voice agent claim mentions orders');
const ORDERS = /(?:voice|phone) agents? (?:that |which )?(?:takes?|checks?|looks? up|records?)[^.]{0,20}orders?|phone agents that take orders|checks orders on a call|Phone orders through a voice agent|بيراجع الطلبات أثناء المكالمة|طلبات بالتليفون عن طريق وكيل صوتي|ويتأكد من الطلب/i;
const pages = KB.records.filter((r) => r.status === 'PUBLISHED' && /voice|صوتي|phone|التليفون/i.test(r.text));
check(!pages.some((r) => ORDERS.test(r.text)), `no site record gives the voice agent orders: ${pages.filter((r) => ORDERS.test(r.text)).map((r) => r.id).join(', ')}`);
for (const p of [SYSTEM, SYSTEM_LITE]) check(!ORDERS.test(p) && /never say it takes, records, looks up or manages orders/.test(p), 'Mario\'s instructions keep the voice agent to voice communication');
check(/voice-based conversational agent/.test(PROJECTS.find((p) => p.id === 'voice-agent').scope), 'the voice agent project is voice communication');

// 5. the clinic project: delivered, owner-confirmed, with no code here and no invented detail
const clinic = PROJECTS.find((p) => p.id === 'clinic');
check(clinic && /delivered/.test(clinic.production) && /owner-confirmed/.test(clinic.provenance), 'the clinic project is delivered and owner-confirmed');
check(clinic.evidence.length === 0, 'the clinic project counts without source code or records in this repository');
check(/Not documented/.test(clinic.scope) && clinic.today === 'not documented', 'no clinic detail or current status is invented');
check(PROJECTS.filter((p) => /clinic/i.test(p.name)).length === 1, 'the clinic project is counted once');
const health = KB.records.filter((r) => /healthcare/.test(r.id));
check(!health.some((r) => /not yet delivered a clinic project|ما سلّمناش مشروع لعيادة/.test(r.text)), 'the healthcare page no longer says no clinic project was delivered');
check(health.some((r) => /We have delivered a clinic project|سلّمنا مشروع لعيادة/.test(r.text)), 'the healthcare page says a clinic project was delivered');

// 6. the guard
const ctx = context(['question'], 'facts');
const flagged = (s) => problems(s, ctx).some((p) => p.id === 'capability');
for (const s of ['Our voice agent takes orders by phone.', 'Our voice agent looks up the order during the call.', 'الوكيل الصوتي بياخد الطلبات من العملاء.', 'المساعد الصوتي بيراجع الطلب أثناء المكالمة.', 'We have not yet delivered a clinic project.', 'لسه ما سلّمناش مشروع لعيادة.']) check(flagged(s), `guard catches: ${s}`);
for (const s of ['The voice agent talks with customers by voice.', 'الوكيل الصوتي بيتكلم مع العملاء بالصوت.', 'We have delivered a clinic project.', 'سلّمنا مشروع عيادة.', 'Our voice agent does not take orders; it talks with customers.']) check(!flagged(s), `guard passes: ${s}`);

// 7. a vehicle count asked in English is answered by the GPS project's own fleet size, and by no other project's
const fleetMissing = (q) => missingDetails(q, 'vehicles tracked: 7').some((a) => a.id === 'PROJECT_QUANTITY');
for (const q of ['How many vehicles were in the GPS project you built?', 'How many vehicles did you track in the project you delivered?']) check(!fleetMissing(q), `the fleet size answers: ${q}`);
check(fleetMissing('How many vehicles were in the supermarket project you built?'), 'the GPS fleet size never answers for another project');

console.log(`projects: ${COMPLETED_PROJECTS_TOTAL} completed, ${PROJECTS.length} documented one by one, ${UNDOCUMENTED} waiting for the owner's records, ${ACADEMIC_PROJECTS.length} academic apart`);
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('projects: PASS');
