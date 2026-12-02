// Knowledge search quality on a fixed set of visitor questions, keyword search only (the path Mario takes when the
// meaning search is out of quota, and the only one that runs offline). For each question: was a right record in the
// 7 that reach the model (hit@7), how high was the first one (MRR), and what share of the 7 are right (precision@7).
// The floors are set just under the measured values, so a change that makes the search worse fails the build.
// Meaning (hybrid) search is measured on a deployed version by the evaluation suite (debug.sources).
import { retrieve } from '../worker/rag.js';

// [question, record ids (prefixes) that answer it]
const SET = [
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
];

const K = 7;
let hits = 0, rr = 0, prec = 0;
const misses = [];
for (const [q, good] of SET) {
  const { records } = await retrieve({}, null, q);
  const ok = (r) => good.some((g) => r.id.startsWith(g));
  const first = records.findIndex(ok);
  if (first >= 0) { hits++; rr += 1 / (first + 1); } else misses.push(q);
  prec += records.slice(0, K).filter(ok).length / K;
}
const n = SET.length;
const m = { questions: n, hitAt7: +(hits / n).toFixed(3), mrr: +(rr / n).toFixed(3), precisionAt7: +(prec / n).toFixed(3) };
console.log('keyword search:', JSON.stringify(m), misses.length ? '\nno right record in the top 7 for: ' + misses.join(' | ') : '');
const FLOOR = { hitAt7: 0.9, mrr: 0.6, precisionAt7: 0.3 };
const low = Object.entries(FLOOR).filter(([k, v]) => m[k] < v);
if (low.length) { console.error('✗ retrieval below its floor: ' + low.map(([k, v]) => `${k} ${m[k]} < ${v}`).join(', ')); process.exit(1); }
console.log('✓ retrieval checks passed');
