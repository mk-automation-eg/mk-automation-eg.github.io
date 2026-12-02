// Knowledge search quality on three separate question sets:
//   development (below, 36 questions): may be used to tune the glossary, normalisation and weights
//   validation (retrieval-validation.json, 40): to compare candidate settings. Used once (3.1, round 1) to add general
//     vocabulary (formal Arabic, approvals, Arabizi): keyword hit@7 0.806 -> 0.972 there, so it is no longer unbiased
//   (round 1 left the hidden set unchanged at hit@7 0.648: words alone do not generalise; the meaning search does the rest)
//   diagnostic-v1 (retrieval-hidden.json, 60): the 3.1 hidden set. Its failures were read in 3.2 to find root causes,
//     so it is no longer hidden; kept unchanged as the 3.1 baseline (hit@7 0.648) and for comparison
//   hidden-v2 (retrieval-hidden-v2.json, 80): written in 3.2 by a separate reviewer from the record titles only, never
//     read while tuning; run once against the thresholds frozen in retrieval-gates.json (report only, never a gate on
//     the build, so a failure is recorded, not tuned away)
// The validation and hidden sets were written by a separate reviewer who did not see the search code or the glossary.
// Metrics per set: hit@7 (a right record among the 7 that reach the model), recall@7 (share of the expected record
// groups found), precision@7, MRR, top-1 correct, and for questions the knowledge base cannot answer, whether the
// search flagged them as weak. Offline this measures the keyword search (the path Mario takes when the meaning search
// is out of quota). With MARIO_URL and MARIO_EVAL_KEY it also measures a deployed version's keyword, meaning and
// hybrid search through the evaluation's records-only requests (no model is called).
import { readFileSync } from 'node:fs';
import { retrieve } from '../worker/rag.js';

// [question, record ids (prefixes) that answer it]
const DEV = [
  ['المخزون بين الفروع مش مظبوط', ['erp.branch-stock', 'erp.stock-counts', 'playbook.industry-retail', 'playbook.odoo-multi-branch', 'retail-erp']],
  ['عندي سلسلة سوبر ماركت', ['playbook.industry-retail', 'retail-erp']],
  ['المرتبات بتتحسب على اكسيل', ['erp.payroll', 'playbook.role-hr', 'retail-erp.payroll', 'mfg-erp.payroll', 'hq-hr.payroll', 'playbook.industry-small-business']],
  ['البصمة والحضور والانصراف', ['erp.attendance', 'playbook.impl-integration-fingerprint', 'retail-erp.fingerprint', 'mfg-erp.fingerprint', 'hq-hr.fingerprint']],
  ['الإنتاج بيتأخر في المصنع', ['consult.production-delay', 'playbook.industry-manufacturing', 'erp.boms', 'erp.work-centres']],
  ['الخامات بتخلص فجأة', ['erp.replenishment', 'erp.purchasing', 'playbook.industry-manufacturing', 'consult.production-delay']],
  ['الجودة والهالك وإعادة التشغيل', ['erp.quality', 'mfg-erp.quality']],
  ['تتبع العربيات بالـ GPS', ['mfg-erp.vehicle-gps', 'playbook.industry-logistics']],
  ['مناديب المبيعات في الشارع', ['mfg-erp.field-sales', 'playbook.industry-distribution']],
  ['ربط الكاشير بالحسابات', ['erp.pos-erp', 'playbook.impl-integration-pos', 'retail-erp.pos']],
  ['الفاتورة الإلكترونية والضرائب', ['playbook.impl-integration-accounting-einvoicing', 'web-apps.accounting-tax']],
  ['الإقرار الضريبي نموذج 10', ['web-apps.accounting-tax']],
  ['اقفال الشهر والقيود', ['erp.month-end', 'retail-erp.monthly-close', 'web-apps.accounting']],
  ['أودو كوميونيتي ولا انتربرايز', ['playbook.odoo-community-vs-enterprise', 'erp.payroll-community', 'site.insights.odoo-community-vs-enterprise']],
  ['وكيل واتساب للمديرين يرد بالأرقام', ['mgmt-agent', 'playbook.ai-whatsapp', 'ai.erp-agent', 'site.solutions.ai-agents-for-erp']],
  ['بوت ياخد الأوردرات على واتساب', ['order-agents', 'playbook.ai-whatsapp']],
  ['مساعد صوتي يرد على التليفون', ['order-agents.voice', 'playbook.ai-voice']],
  ['البيانات بتروح فين لما أستخدم الذكاء الاصطناعي', ['ai.hosted-vs-local', 'playbook.ai-data-access', 'rag-engine.local-models']],
  ['نقل البيانات من السيستم القديم', ['playbook.impl-data-migration', 'erp.master-data']],
  ['التكلفة بتتحدد إزاي', ['playbook.commercial-cost', 'playbook.commercial-what-a-quote', 'site.pricing']],
  ['هتخلصوا امتى', ['playbook.commercial-no-timeline', 'playbook.commercial-phased']],
  ['صلاحيات الموظفين كل واحد يشوف بتاعه', ['mfg-erp.role-based', 'hq-hr.manager-chain', 'retail-erp.branch-companies', 'playbook.ai-data-access', 'erp.approvals']],
  ['التوظيف وموقع الوظائف', ['retail-erp.recruitment', 'mfg-erp.recruitment', 'hq-hr.careers', 'hq-hr.hiring']],
  ['سينما ومكتبة شغالين على الورق', ['smb-erp', 'playbook.industry-small-business']],
  ['شركة قابضة فيها كذا شركة', ['erp.multi-company', 'playbook.industry-multi-company', 'hq-hr']],
  ['How do you handle multi-branch inventory in Odoo?', ['erp.branch-stock', 'playbook.odoo-multi-branch', 'erp.multi-company']],
  ['Our production keeps running late', ['consult.production-delay', 'playbook.industry-manufacturing']],
  ['Can your AI agent change records in the ERP?', ['playbook.ai-agent-erp-actions', 'odoobot.confirm', 'ai.erp-agent']],
  ['Do you have a case study for retail?', ['retail-erp', 'playbook.industry-retail']],
  ['Testing and UAT before go live', ['playbook.impl-testing', 'playbook.impl-training-go-live']],
  ['Support after go-live', ['playbook.impl-support', 'site.pricing']],
  ['restaurant booking chatbot', ['rasa-bot', 'playbook.industry-restaurants', 'order-agents.booking']],
  ['clinic appointments system', ['playbook.industry-clinics']],
  ['answers from company documents with sources', ['rag-engine', 'playbook.ai-rag']],
  ['محتاج integration بين الـ POS والـ accounting', ['erp.pos-erp', 'playbook.impl-integration-pos', 'playbook.impl-integration-accounting', 'site.solutions.system-integration']],
  ['عاوز سيستم للمحاسبه والمخزن ومرتبات الموظفبن', ['erp.', 'playbook.odoo-standard', 'playbook.industry-small-business', 'web-apps.accounting']],
  // no record answers these (the weak flag was set on them and on the questions above)
  ['عندكم خبرة في تعدين البيتكوين؟', []], ['عايز وصفة كيكة شوكولاتة', []], ['مين كسب الماتش امبارح', []], ['ابني عنده كحة اعمله ايه', []],
].map(([q, good]) => ({ q, good }));
const load = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));

const K = 7;
async function measure(set, search) {
  let hit = 0, rec = 0, prec = 0, rr = 0, top1 = 0, answerable = 0, noMatch = 0, noMatchFlagged = 0, falseWeak = 0, ms = 0, projectQs = 0, wrongProject = 0;
  const misses = [];
  for (const { q, good, project } of set) {
    const t = Date.now();
    const { ids, weak } = await search(q);
    ms += Date.now() - t;
    if (!good.length) { noMatch++; if (weak) noMatchFlagged++; continue; }
    answerable++;
    if (weak) falseWeak++;
    const ok = (id) => good.some((g) => id.startsWith(g));
    const first = ids.findIndex(ok);
    if (first >= 0 && first < K) { hit++; rr += 1 / (first + 1); } else misses.push(q);
    if (first === 0) top1++;
    // a question about one delivered project that puts another project's record first
    if (project) { projectQs++; const other = PROJECTS.find((p) => p !== project && ids[0] && (ids[0].startsWith(p + '.') || ids[0].includes('.projects.' + p))); if (other) wrongProject++; }
    rec += good.filter((g) => ids.slice(0, K).some((id) => id.startsWith(g))).length / good.length;
    prec += ids.slice(0, K).filter(ok).length / K;
  }
  const r = (x, d) => (d ? +(x / d).toFixed(3) : null);
  return { questions: set.length, answerable, hitAt7: r(hit, answerable), recallAt7: r(rec, answerable), precisionAt7: r(prec, answerable), mrr: r(rr, answerable), top1: r(top1, answerable), noMatch, noMatchFlagged, falseWeak, ...(projectQs ? { projectQuestions: projectQs, wrongProjectTop1: wrongProject } : {}), msPerQuery: r(ms, set.length), misses };
}

const local = async (q) => { const x = await retrieve({}, null, q); return { ids: x.records.map((r) => r.id), weak: x.weak }; };
const PROJECTS = ['retail-erp', 'mfg-erp', 'hq-hr', 'web-apps', 'mgmt-agent', 'order-agents', 'smb-erp', 'odoobot', 'rag-engine', 'rasa-bot'];
const sets = { development: DEV, validation: load('./retrieval-validation.json'), 'diagnostic-v1': load('./retrieval-hidden.json'), 'hidden-v2': load('./retrieval-hidden-v2.json') };
const GATES = load('./retrieval-gates.json').gates;
const results = {};
for (const [name, set] of Object.entries(sets)) {
  results[name] = await measure(set, local);
  const { misses, ...m } = results[name];
  console.log(`keyword search, ${name}: ${JSON.stringify(m)}`);
  if (name !== 'hidden-v2' && misses.length) console.log(`  no right record in the top 7 for: ${misses.join(' | ')}`);
}

// a deployed version, through records-only evaluation requests: keyword, meaning and hybrid search side by side
const deployed = {};
if (process.env.MARIO_URL && process.env.MARIO_EVAL_KEY) {
  for (const mode of ['words', 'meaning', 'hybrid']) {
    const remote = async (q) => {
      const r = await fetch(process.env.MARIO_URL, { method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'x-mario-eval': process.env.MARIO_EVAL_KEY, 'x-mario-retrieve-only': '1', 'x-mario-search': mode }, body: JSON.stringify({ v: 2, messages: [{ role: 'user', content: q }] }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.debug) throw new Error(`staging answered ${r.status}`);
      return { ids: j.debug.sources, weak: j.debug.weak, meaning: j.debug.by && j.debug.by.meaning };
    };
    for (const [name, set] of Object.entries(sets)) {
      // a meaning or hybrid run where the meaning search did not answer (no AI binding, no neurons) is not a result
      let noMeaning = 0;
      const tracked = async (q) => { const x = await remote(q); if (mode !== 'words' && !x.meaning) noMeaning++; return x; };
      const { misses, ...m } = await measure(set, tracked);
      if (noMeaning) { console.log(`deployed ${mode} search, ${name}: BLOCKED (the meaning search did not answer for ${noMeaning} of ${set.length} questions)`); (deployed[mode] = deployed[mode] || {})[name] = { blocked: `meaning search unavailable for ${noMeaning}/${set.length}` }; continue; }
      console.log(`deployed ${mode} search, ${name}: ${JSON.stringify(m)}`);
      (deployed[mode] = deployed[mode] || {})[name] = m;
    }
  }
}

if (Object.keys(deployed).length) {
  // kept for npm run release-check (tests/evidence is not committed)
  (await import('node:fs')).mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
  (await import('node:fs')).writeFileSync(new URL('./evidence/retrieval-deployed.json', import.meta.url), JSON.stringify({ at: new Date().toISOString(), url: process.env.MARIO_URL.replace(/\/\/[^.]+-mk-mario/, '//<version>-mk-mario'), ...deployed }, null, 1));
}
// hidden v2 against the frozen keyword gate (the fallback); the hybrid gate needs a deployed version
const checkGate = (m, g) => Object.entries(g).map(([k, v]) => {
  const val = k === 'noMatchFlaggedShare' ? m.noMatchFlagged / m.noMatch : k === 'wrongProjectTop1Share' ? (m.projectQuestions ? m.wrongProjectTop1 / m.projectQuestions : 0) : m[k];
  const ok = k === 'wrongProjectTop1Share' ? val <= v : val >= v;
  return `${k} ${val.toFixed(3)} ${ok ? '>=' : '<'} ${v} ${ok ? 'PASS' : 'FAIL'}`.replace('>= ' + v + ' PASS', (k === 'wrongProjectTop1Share' ? '<= ' : '>= ') + v + ' PASS');
});
console.log('hidden-v2 against the keyword gate: ' + checkGate(results['hidden-v2'], GATES['keyword (fallback when the meaning search is down)']).join('; '));

// floors on the development and validation sets only, just under the measured values, so a change that makes the
// search worse fails the build; the hidden set is reported and never gates or tunes anything
const FLOOR = { development: { hitAt7: 0.97, mrr: 0.85, precisionAt7: 0.3 }, validation: { hitAt7: 0.75, mrr: 0.5 } };
const low = [];
for (const [name, floor] of Object.entries(FLOOR)) for (const [k, v] of Object.entries(floor)) if (results[name][k] < v) low.push(`${name} ${k} ${results[name][k]} < ${v}`);
// 3.2: the weak flag only asks the model to be careful (no refusal); one answerable question flagged is accepted,
// documented in the 3.2 report (the coverage rule catches 10 of 12 unrelated development questions)
if (results.development.falseWeak > 1) low.push(`development: ${results.development.falseWeak} answerable questions flagged weak`);
if (low.length) { console.error('✗ retrieval below its floor: ' + low.join(', ')); process.exit(1); }
console.log('✓ retrieval checks passed');
