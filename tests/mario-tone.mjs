// The owner's tone rules in code (5 December 2026): brevity, a masculine voice and no internal wording, plus the
// Egyptian-Arabic regression set (tests/arabic-regression.json) run through the Worker with the models mocked.
// Nothing leaves this machine.
import { readFileSync } from 'node:fs';
import worker, { cooldown, failures as rests } from '../worker/mario.js';
import { cut, OFFER, problems, context, brief, masculine, wordsOf, tooLong, ASKS_EXPLANATION, BRIEF_WORDS, SAFE, HOLD, APPROVED, detailText } from '../worker/guard.js';
import { STATUS_POLICY } from '../worker/capabilities.js';
import { missingDetails } from '../worker/projects.js';

const failed = [];
const check = (ok, what) => { if (!ok) failed.push(what); };
const ctx = (visitor = 'سؤال') => context([visitor], '');
const ids = (reply, visitor = 'سؤال') => problems(reply, ctx(visitor), visitor).map((p) => p.id);
const OWNER_WORDING = /information available|available to us|المعلومات المتاحة|التفاصيل المتاحة|المتاح[ةه] عندنا|\brecords\b/i;
const FEM_SELF = /(?:أنا|انا)\s+(?:مش\s+)?(?:متأكدة|فاهمة)|مش متأكدة|هساعدِك/;

// ---- brevity
const long = 'أودو مناسب جدًا لشغل زي ده لأنه بيجمع المبيعات والمخزون والحسابات في مكان واحد. ' +
  'كمان تقدر تتابع كل فرع لوحده وتشوف حركة البضاعة بين الفروع أول بأول من غير ما تستنى تقارير آخر الشهر. ' +
  'وفوق ده كله فيه تقارير جاهزة كتير بتساعد الإدارة تاخد قرارات أسرع وأوضح في كل حاجة تخص الشغل اليومي. ' +
  'وكمان النظام بيكبر معاك لما تفتح فروع جديدة أو تضيف موظفين، من غير ما تغيّر طريقة الشغل اللي اتعودت عليها. ' +
  'وكمان التقارير بتبقى محدثة على طول، والإدارة تشوف أداء كل فرع جنب التاني في نفس الشاشة. ' +
  'إنتوا كام فرع؟ وبتستخدموا إيه دلوقتي؟';
check(wordsOf(long) > BRIEF_WORDS, 'the long sample is over the limit');
check(tooLong(long, 'بتشتغلوا أودو؟')?.id === 'brevity', 'a long reply to a short question is flagged for a shorter rewrite');
check(!tooLong(long, 'ممكن تشرحلي إزاي أودو بيربط المخزون بالحسابات؟'), 'a visitor who asked for an explanation may get a longer reply');
check(!tooLong('أيوه، بنشتغل على Odoo Community. إنتوا كام فرع؟', 'بتشتغلوا أودو؟') && !tooLong(long, 'بتشتغلوا أودو؟', wordsOf(long) + 10), 'a short reply passes, and a reviewed answer given to the model raises the limit to its own length');
const cutShort = brief(long + '\nSHOW: /solutions/erp-odoo/');
check(wordsOf(cutShort) <= BRIEF_WORDS && (cutShort.match(/[?؟]/g) || []).length === 1 && /SHOW: \/solutions\/erp-odoo\//.test(cutShort) && cutShort.startsWith('أودو مناسب'),
  'still long after the rewrite: cut to its first sentences and one question, keeping the page commands');

// ---- masculine voice
check(ids('أنا مش متأكدة من النقطة دي، الفريق هيأكدها.').includes('gender'), 'Mario speaking of himself in the feminine is flagged');
check(ids('أنا فاهمة قصدك تمامًا.').includes('gender'), '"أنا فاهمة" is flagged');
check(ids('هساعدِك تختار الحل المناسب.').includes('gender'), 'a feminine "you" is flagged when the visitor never spoke in the feminine');
check(!ids('هساعدِك تختار الحل المناسب.', 'أنا مهندسة ومحتاجة سيستم للمعمل').includes('gender'), 'a visitor who speaks of herself in the feminine may be addressed in the feminine');
check(!ids('الإدارة مش عارفة حركة البضاعة بين الفروع.').includes('gender'), 'a feminine noun in the sentence ("الإدارة مش عارفة") is not Mario');
check(!ids('أنا متأكد إن ده ممكن، والفريق يأكد التفاصيل.').includes('gender'), 'the masculine form passes');
const fixedFem = masculine('أهلًا د. أحمد، أنا مش متأكدة من النقطة دي، وهساعدِك نوصل للحل. د. منى فاهمة الموضوع.');
check(/أنا مش متأكد من/.test(fixedFem) && /هساعدك/.test(fixedFem) && /د\. أحمد/.test(fixedFem) && /د\. منى فاهمة/.test(fixedFem),
  'the feminine forms about Mario become masculine; names, titles and other people stay as given');

// ---- no internal wording
for (const s of ['المعلومة دي مش موجودة في المعلومات المتاحة عندنا.', 'التفاصيل المتاحة مش بتقول ده.', "That detail is not in the information available to us.", 'Our records do not show that.'])
  check(ids(s).includes('wording'), `internal wording is flagged: ${s}`);
check(!ids('الفريق هيأكدلك النقطة دي بعد ما يراجع المطلوب.').includes('wording'), '"the team confirms it" passes');
check(!ids('We can build a system that keeps your records in one place.').includes('wording'), "the visitor's own records are not internal wording");

// ---- a client is not a friend (owner, 14 December 2026)
for (const s of ['إيه الأخبار؟', 'طمنّا عليك.', 'طمنا عليك، كله فل؟', 'ماشي.', 'إيه اللي جابك ناحيتنا النهارده؟', 'أهلاً، عامل إيه؟', 'So what brings you here today?'])
  check(ids(s).includes('small-talk'), `small talk is flagged: ${s}`);
for (const s of ['إيه أخبار المخزون بين الفروع؟', 'النظام ماشي مع أي عدد فروع.', 'الفرع عامل إيه في الجرد دلوقتي؟', 'الحمد لله، شكرًا لسؤالك. شغلك في إيه؟', 'التقرير جابلك أرقام كل فرع.'])
  check(!ids(s).includes('small-talk'), `business talk passes: ${s}`);
const chatty = 'إيه الأخبار؟ طمنّا عليك. كله فل؟';
check(cut(chatty, problems(chatty, ctx('ازيك'), 'ازيك'), 'ar') === OFFER.ar, 'a reply of nothing but small talk becomes an offer of help');
const half = 'الحمد لله، شكرًا لسؤالك. إيه اللي جابك ناحيتنا؟ احكيلي عن شغلك وأنا أساعدك.';
check(cut(half, problems(half, ctx('ازيك'), 'ازيك'), 'ar') === 'الحمد لله، شكرًا لسؤالك. احكيلي عن شغلك وأنا أساعدك.', 'only the small talk is cut, the useful part stays');

// ---- every fixed text Mario may send keeps the owner's wording and a masculine voice
const fixedTexts = [SAFE.unknown.ar, SAFE.unknown.en, SAFE.project.ar, SAFE.project.en, SAFE.opening.ar, SAFE.support.ar, HOLD.ar, HOLD.en, OFFER.ar, OFFER.en, STATUS_POLICY.UNKNOWN.ar,
  detailText([], 'ar'), detailText([], 'en'), detailText(missingDetails('بكام كان المشروع ده وكام فرع؟'), 'ar'), detailText(missingDetails('How much did that project cost?'), 'en'),
  ...Object.values(APPROVED).flatMap((x) => [x.ar, x.en])];
for (const t of fixedTexts) check(!OWNER_WORDING.test(t) && !FEM_SELF.test(t) && !problems(t, ctx(), '').some((p) => ['wording', 'gender'].includes(p.id)), `fixed text keeps the owner's wording: ${t.slice(0, 50)}`);

// ---- the Arabic regression set through the Worker: the model keeps sending a long, feminine reply that talks about
// "the information available"; what reaches the visitor follows the rules anyway
const SET = JSON.parse(readFileSync(new URL('./arabic-regression.json', import.meta.url), 'utf8')).questions;
check(SET.length === 20 && new Set(SET.map((x) => x.kind)).size === 3, 'the regression set holds 20 questions of three kinds');
for (const x of SET) check(ASKS_EXPLANATION.test(x.q) === x.explain, `explanation request read right: ${x.id}`);
const SITE = 'https://mk-automation-eg.github.io';
const env = { ALLOWED_ORIGINS: SITE, GROQ_API_KEY: 'test-groq' };
const bad = 'أنا مش متأكدة من النقطة دي. المعلومات المتاحة عندنا مش بتقول ده بالظبط. ' +
  'بس عمومًا الأنظمة اللي بنعملها بتساعد أصحاب الشركات يشوفوا شغلهم كله من مكان واحد ويتابعوا الأرقام كل يوم من غير مجهود. ' +
  'كمان بنقدر نربط الأنظمة دي بالحاجات اللي عندك دلوقتي علشان متبدأش من الصفر وتفضل شغال زي ما إنت متعود. ' +
  'هساعدِك نوصل للحل المناسب. تحب تحكيلي أكتر عن شغلك؟';
let sent = 0;
globalThis.fetch = async () => { sent++; return new Response(JSON.stringify({ choices: [{ message: { content: bad } }] }), { status: 200 }); };
let ip = 0;
for (const x of SET) {
  cooldown.clear(); rests.clear();
  const r = await worker.fetch(new Request('https://mario.test/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': `10.9.0.${++ip}` },
    body: JSON.stringify({ v: 2, messages: [{ role: 'user', content: x.q }], lang: 'ar' }) }), env);
  const reply = r.status === 200 ? (await r.json()).reply : '';
  const visible = reply.replace(/^[ \t]*(?:SHOW|GO|LEAD):.*$/gim, '').trim();
  check(reply && /[؀-ۿ]/.test(visible), `${x.id}: answered in Arabic`);
  check(!OWNER_WORDING.test(visible), `${x.id}: no "information available" wording reaches the visitor`);
  check(!FEM_SELF.test(visible), `${x.id}: Mario speaks of himself as a man`);
  check((visible.match(/[?؟]/g) || []).length <= 1, `${x.id}: one question at most`);
  // a fixed note (a part not running today, a fixed answer) may follow; the model's own words are what brevity cuts
  if (!x.explain) check(wordsOf(visible) <= BRIEF_WORDS + 45, `${x.id}: a short reply (${wordsOf(visible)} words)`);
}
check(sent > 0, 'the mocked model was asked');

if (failed.length) { console.error(failed.map((f) => '✗ tone: ' + f).join('\n')); process.exit(1); }
console.log(`✓ tone checks passed (brevity, masculine voice, wording, ${SET.length} Arabic regression questions)`);
