// dev2 label adjudication (4 December 2026). tests/retrieval-dev2.json is kept exactly as written on 3 December; its
// "no record answers this" labels predate the owner's capability decisions of 3 December and the UNKNOWN records of
// 4 December, so some questions now have a record that is the right answer ("not offered", "through a partner", "not
// confirmed"). Each change is listed with its evidence and written to a separate file, retrieval-dev2-adjudicated.json.
// These were engineering proposals; the owner approved them on 5 December 2026 (chat), with the rest of the dev2
// adjudication (DEV2_ADJUDICATION_REPORT.md). Both versions are always reported side by side.
//   node tests/adjudicate-dev2.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { CAPABILITIES } from '../worker/capabilities.js';
import KB from '../worker/kb.js';

const DEV2 = JSON.parse(readFileSync(new URL('./retrieval-dev2.json', import.meta.url), 'utf8'));
// question text (start) -> the catalog entry whose record answers it
const PROPOSED = [
  ['Do you implemnt SAP Business One', 'other-erp-platforms'],
  ['ممكن تعملولنا reports على Power BI', 'third-party-bi-tools'],
  ['Can you run a penetration test', 'cybersecurity-services'],
  ['بتركبوا كاميرات مراقبة', 'it-field-services'],
  ['محتاج حد يصمملي لوجو', 'design-marketing'],
  ['momken te3melo management lel facebook', 'design-marketing'],
  ['بتبيعوا أجهزة بصمة؟ عايز أشتري', 'hardware-sales'],
  ['Are you an official Odoo Gold partner', 'odoo-partnership'],
  ['هل تقدمون دورات تدريبية في أودو', 'public-courses'],
  ['عندنا مشاكل في الشبكة والأجهزة', 'it-field-services'],
  ['بتعملوا industrial automation', 'industrial-automation'],
  ['Can you rent us two full-time data entry', 'business-outsourcing'],
  ['هل توفرون موظفي مركز اتصال', 'call-centre-staffing'],
  ['ممكن تمسكوا المرتبات بتاعتنا', 'payroll-outsourcing'],
  ['We already use Salesforce', 'crm-platforms'],
  ['بتعملوا مسك دفاتر', 'business-outsourcing'],
];
const at = '2026-12-04T10:30:00Z';
const APPROVAL = 'APPROVED: owner, 5 December 2026 (chat)';
const ids = new Set(KB.records.map((r) => r.id));
const decisions = DEV2.map((x, n) => {
  const hit = PROPOSED.find(([start]) => x.q.startsWith(start));
  const base = { question_id: `dev2-${String(n + 1).padStart(3, '0')}`, q: x.q, original_label: { good: x.good, class: x.class } };
  if (!hit) return { ...base, current_capability_status: null, supporting_owner_confirmed_record: null, reviewer_decision: 'KEEP', decision_reason: 'no catalog decision covers it; original label kept', review_timestamp: at, independent_review: 'not needed' };
  const c = CAPABILITIES.find((e) => e.id === hit[1]);
  if (!ids.has(`capability.${c.id}`)) throw new Error(`no record for ${c.id}`);
  return {
    ...base,
    current_capability_status: c.status,
    supporting_owner_confirmed_record: c.source === 'owner' ? `capability.${c.id} (${c.verified})` : `none: capability.${c.id} is an UNKNOWN record (${c.verified}); it answers "not confirmed either way"`,
    reviewer_decision: `RELABEL: good = ["capability.${c.id}"]`,
    decision_reason: c.source === 'owner'
      ? `the owner decided this service (${c.verified}, ${c.status}) after the label was written; its record is the right answer`
      : 'the service is UNKNOWN; its record (added 4 December 2026) says the information does not confirm it either way, which is the right answer',
    review_timestamp: at,
    independent_review: APPROVAL,
    adjudicated_label: { good: [`capability.${c.id}`], class: c.status === 'UNKNOWN' ? 'unknown-capability' : 'capability-decision' },
  };
});
if (decisions.filter((d) => d.adjudicated_label).length !== PROPOSED.length) throw new Error('a proposed question was not found in dev2');
writeFileSync(new URL('./retrieval-dev2-adjudication.json', import.meta.url), JSON.stringify({ date: '2026-12-04', approval: APPROVAL, original: 'tests/retrieval-dev2.json (unchanged)', proposals: PROPOSED.length, decisions }, null, 1));
writeFileSync(new URL('./retrieval-dev2-adjudicated.json', import.meta.url), JSON.stringify(DEV2.map((x, n) => (decisions[n].adjudicated_label ? { ...x, ...decisions[n].adjudicated_label, note: `${x.note} [adjudicated 4 Dec 2026, approved: owner, 5 December 2026 (chat)]` } : x)), null, 1));
console.log(`dev2: ${DEV2.length} questions, ${PROPOSED.length} relabels (${APPROVAL}), original unchanged`);
