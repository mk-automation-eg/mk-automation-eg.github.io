// The "no good record" (weak) decision, permanently: (1) the frozen rule replayed on the bge-m3 signals staging
// returned for the development and validation questions (tests/weak-signals-devval.json, recorded 3 December 2026),
// with named cases per kind of question; (2) the decision itself on hand-made signals at its edges. Offline, no neurons.
//   node tests/weak-detection.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { signalsOf, isWeak, retrieve, WEAK_MEANING, WEAK_EVIDENCE } from '../worker/rag.js';

const { rows } = JSON.parse(readFileSync(new URL('./weak-signals-devval.json', import.meta.url), 'utf8'));
const decide = (r) => isWeak(signalsOf(r.scores));
const row = (start) => { const r = rows.find((x) => x.q.startsWith(start)); assert.ok(r, `recorded question missing: ${start}`); return r; };

// 1. replay: totals on the recorded questions (development 12 + validation 4 unrelated, 36 + 36 answerable)
const no = rows.filter((r) => !r.good.length), ans = rows.filter((r) => r.good.length);
const caught = no.filter(decide).length, falseWeak = ans.filter(decide).length;
assert.equal(no.length, 16); assert.equal(ans.length, 72);
assert.ok(caught >= 14, `unrelated caught ${caught}/16, was 14`);
assert.ok(falseWeak <= 0, `answerable flagged ${falseWeak}/72, was 0`);

// named cases: [kind, question start, expected weak]
const CASES = [
  ['strong meaning match', 'How do you handle multi-branch inventory in Odoo?', false],
  ['weak meaning, strong words (Egyptian, short)', 'هتخلصوا امتى', false],
  ['weak meaning, strong words (Arabizi)', 'e7na masna3 w bnshta8al', false],
  ['weak meaning, strong words (Arabizi, prices)', 'el as3ar bta3t el monafseen', false],
  ['high margin over the second record', 'Do you have a case study for retail?', false],
  ['low margin, answerable', 'clinic appointments system', false],
  ['the two searches agree on the record', 'Can your AI agent change records in the ERP?', false],
  ['the two searches disagree (no shared record), answerable', "We're an import and wholesale company.", false],
  ['similar to a service we offer, unrelated (security)', 'Do you do penetration testing for banks?', true],
  ['similar to a project domain, unrelated (construction costing)', 'بتعملوا حساب تكلفة المباني والخرسانة', true],
  ['uncommon vocabulary, answerable (tax form number)', 'الإقرار الضريبي نموذج 10', false],
  ['spelling mistakes, answerable', 'Do you intgrate with our exsiting POS?', false],
  ['generic vocabulary, unrelated ("cost")', 'How much does a wedding photographer cost?', true],
  ['generic vocabulary, unrelated ("build", "system")', 'Can you build me a crypto mining rig', true],
  ['ambiguous, answerable (how is cost decided)', 'التكلفة بتتحدد إزاي', false],
  ['partial: two problems in one question', 'عندنا مشكلتين: البصمة مش بتوصل للسيستم', false],
  ['Arabic and English mixed', 'محتاج integration بين الـ POS والـ accounting', false],
  ['Egyptian', 'الإنتاج بيتأخر في المصنع', false],
  ['Arabizi, answerable', '3ayez a3raf el system bta3ko by3mel payroll', false],
  ['off-topic, no shared words', 'مين كسب الماتش امبارح', true],
  ['off-topic, medical', 'ممكن السيستم يشخص الأمراض من صور الأشعة؟', true],
  // known limits, kept so a change is noticed: a question with many of the site's words ("app", "mobile") and a
  // product the site does not sell, with a meaning similarity just above the threshold
  ['known limit: unrelated with strong word evidence', 'ممكن تعملولي لعبة موبايل؟', false],
  ['known limit: unrelated just above the meaning threshold', 'Do you sell gaming laptops?', false],
];
for (const [kind, q, weak] of CASES) assert.equal(decide(row(q)), weak, `${kind}: expected ${weak ? 'weak' : 'not weak'}`);

// 2. the decision at its edges, on hand-made signals
const s = (m, wc, extra = {}) => ({ m, wc, margin: 0.01, overlap: 0, wordsWeak: wc < 1, ...extra });
assert.equal(isWeak(s(0.70, 0)), false, 'a strong meaning match is never weak, even with no shared words');
assert.equal(isWeak(s(0.30, 20)), false, 'strong word evidence keeps a low meaning similarity from being weak');
assert.equal(isWeak(s(0.30, 0)), true, 'both weak: weak');
assert.equal(isWeak(s(WEAK_MEANING, 0)), false, 'the meaning threshold itself is not weak');
assert.equal(isWeak(s(WEAK_MEANING - 0.001, WEAK_EVIDENCE)), false, 'the evidence threshold itself is not weak');
assert.equal(isWeak(s(WEAK_MEANING - 0.001, WEAK_EVIDENCE - 0.01)), true, 'just under both: weak');
// margin and agreement were measured and not used: they must not change the decision
for (const extra of [{ margin: 0 }, { margin: 0.2 }, { overlap: 0 }, { overlap: 10 }]) {
  assert.equal(isWeak(s(0.50, 2, extra)), true); assert.equal(isWeak(s(0.60, 2, extra)), false);
}
// the meaning search down (out of quota, no binding): the keyword rule decides alone
assert.equal(isWeak({ ...s(null, 0), wordsWeak: true }), true);
assert.equal(isWeak({ ...s(null, 30), wordsWeak: false }), false);
// the signals from the scores
const sig = signalsOf({ words: 12, coverage: 0.5, meaning: 0.6, top: { words: [['a', 12], ['b', 9]], meaning: [['b', 0.6], ['c', 0.55], ['a', 0.5]] } });
assert.deepEqual(sig, { m: 0.6, margin: 0.05, overlap: 2, wc: 6, wordsWeak: false });
assert.deepEqual(signalsOf({ words: 0, coverage: 0, meaning: null }), { m: null, margin: 0, overlap: 0, wc: 0, wordsWeak: true });

// 3. the keyword path end to end (no meaning search offline): unrelated with no shared words is weak, a clear
// question is not
assert.equal((await retrieve({}, null, 'مين كسب الماتش امبارح')).weak, true);
assert.equal((await retrieve({}, null, 'How do you handle multi-branch inventory in Odoo?')).weak, false);
assert.equal((await retrieve({}, null, 'clinic appointments system')).scores.top, undefined, 'the top 10s only go out to evaluation requests');

console.log(`✓ weak detection checks passed (replay: ${caught}/16 unrelated caught, ${falseWeak}/72 answerable flagged; ${CASES.length} named cases)`);
