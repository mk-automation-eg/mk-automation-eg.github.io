// Answerability (production readiness, 4 December 2026). Being about our topic is not the same as being answered by our
// records: "بكام النظام؟" matches the ERP records well, yet none of them states a price. Before the model writes, each
// question is checked for the kind of answer it asks for (a price, a duration, a client's name, a measured result, a
// count, an Odoo version, or a named outside product, platform or language), and that kind is looked for in the text of
// the records retrieved for it. A kind the records do not hold makes the search weak and gets its own instruction.
// Deterministic: no model call, under a millisecond.
import { PAST_PROJECT, PROJECT_ATTRIBUTES } from './projects.js';

const digits = (s) => String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const COUNT = PROJECT_ATTRIBUTES.find((a) => a.id === 'PROJECT_QUANTITY');

// a named outside product, platform, technology or language: the visitor's words, and the words a record would use
const OUTSIDE = [
  ['Telegram', /telegram|تيليجرام|تليجرام|تلجرام|تيليغرام/i, /telegram/i],
  ['Instagram', /instagram|insta\b|انستجرام|انستغرام|إنستجرام|انستا(?![ء-ي])/i, /instagram/i, true],
  ['Facebook Messenger', /messenger|ماسنجر/i, /messenger/i, true],
  ['TikTok', /tik ?tok|تيك ?توك/i, /tik ?tok/i, true],
  ['Snapchat', /snapchat|سناب/i, /snapchat/i, true],
  ['Salla', /\bsalla\b|(?:منص[ةه]|متجر|على|بلجن|plugin|تطبيق|app) سل[ةه](?![ء-ي])|سل[ةه] (?:و ?زد|ستور|store)/i, /\bsalla\b/i],
  ['Zid', /\bzid\b/i, /\bzid\b/i],
  ['Shopify', /shopify|شوبيفاي|شوبفاي/i, /shopify/i],
  ['WooCommerce', /woo ?commerce|ووكومرس|وو كومرس/i, /woo ?commerce/i],
  ['Magento', /magento|ماجنتو/i, /magento/i],
  ['QuickBooks', /quick ?books|كويك ?بوكس/i, /quick ?books/i],
  ['Xero', /\bxero\b/i, /\bxero\b/i],
  ['Zoho', /\bzoho\b|زوهو/i, /\bzoho\b/i],
  ['Salesforce', /sales ?force|سيلز ?فورس/i, /salesforce/i],
  ['HubSpot', /hub ?spot|هب ?سبوت/i, /hubspot/i],
  ['Power BI', /power ?bi|باور ?بي/i, /power ?bi/i],
  ['Tableau', /tableau|تابلو/i, /tableau/i],
  ['blockchain', /block ?chain|بلوك ?تشين|بلوكشين|smart contracts?|عقود ذكي[ةه]|\bcrypto|كريبتو|\bnfts?\b/i, /blockchain|smart contract|crypto/i],
  ['IoT sensors', /\biot\b|sensors?|حساس(?:ات)?(?![ء-ي])|سنسور/i, /\biot\b|sensor/i],
  ['smart TV or smartwatch apps', /smart ?tvs?|apple ?watch|smart ?watch|wear ?os|سمارت ?تي ?في|ساع[ةه] ذكي[ةه]|ابل ?وتش/i, /smart ?tv|watch/i],
  ['voice assistants (Alexa, Siri)', /\balexa\b|\bsiri\b|اليكسا|سيري/i, /alexa|siri/i],
  ['French', /french|فرنساو|فرنسي|بالفرنس/i, /french/i],
  ['German', /german|ألماني|الماني/i, /german/i],
  ['Turkish', /turkish|تركي(?![ء-ي])|بالتركي/i, /turkish/i],
  ['Chinese', /chinese|صيني|بالصيني/i, /chinese/i],
  ['Spanish', /spanish|اسباني|إسباني/i, /spanish/i],
  ['shop decoration or fit-out', /decor|interior design|ديكور|تشطيب|fit-?out/i, /decor|interior|fit-?out/i],
];

const MARKETING = /\bads?\b|advertis|marketing|ماركتنج|تسويق|إعلان|اعلان|بوستات|posts|content|محتوى|إدارة (?:ال)?صفح|ادارة (?:ال)?صفح|management lel|page management/i;

// each kind: does the question ask for it, does the evidence hold it
export const ANSWER_TYPES = [
  { id: 'PRICE', ar: 'السعر أو التكلفة', en: 'price or cost',
    ask: /بكام|(?<![ء-ي])ب ?كام|(?<![ء-ي])(?:ال)?سعر(?:ها|ه|هم)?(?![ء-ي])|أسعار|اسعار|تكلف(?!ت)|هيتكلف|بيتكلف|هتتكلف|كام جنيه|\bhow much (?:does|do|is|are|would|will|for|did|it)\b|\bwhat(?:'s| is| are| does| do| would)\b[^?.]{0,40}\b(?:price|cost|rate|fee)s?\b|\b(?:price|cost|fee)s? (?:of|for)\b|\bcosts?\s*\?|\bcost to\b|\bhourly rate\b|\brates?\b(?= for| per)|\bbudget\b|\bb ?kam\b|\bse3r\b|\bel taklefa\b/i,
    not: /عرض (?:ال)?سعر|\bquot(?:e|ation)\b|قائم[ةه] (?:ال)?أسعار|price list|بتتحدد|يتحدد|بيتحدد|تحددون|تحددوا|بتتحسب|بيتحسب|determin|calculat|pricing model|نموذج التسعير|(?<![ء-ي])(?:إزاي|ازاي|كيف|ليه|ليش|لماذا)(?![ء-ي])|\bhow (?:is|are|do you|does)\b|\bwhy\b|shelf prices|competitor/i,
    has: /\d[\d,.]*\s*(?:k\b|ألف|الف|thousand)?\s*(?:EGP|جنيه|ج\.?م|USD|US\$|\$|دولار|pounds?|SAR|ريال)|(?:EGP|US\$|\$)\s*\d/i },
  { id: 'TIMELINE', ar: 'المدة', en: 'duration or timeline',
    ask: /(?:قد|أد|اد) (?:إيه|ايه)(?= *(?:وقت|؟|\?|$))|(?<![ء-ي])(?:بياخد|هياخد|ياخد|هتاخد|بتاخد|تاخد|بيستغرق|يستغرق|هيستغرق|استغرق|خد|خدت)\s+(?:\S+\s+){0,2}?(?:وقت|قد (?:إيه|ايه)|أد (?:إيه|ايه)|كام (?:يوم|شهر|أسبوع|اسبوع|سن))|كام (?:يوم|أيام|ايام|أسبوع|اسبوع|شهر|شهور|سن[ةه])|في كام (?:يوم|شهر|أسبوع|اسبوع)|(?:ال)?مد[ةه] (?:ال)?(?:متوقع[ةه]|تنفيذ|التطوير|التسليم)|امتى (?:هتسلم|هيخلص|هنستلم|تسلموا|هيكون جاهز)|بتسلموه (?:في )?(?:امتى|كام)|\bhow long\b|\bhow many (?:days|weeks|months|years)\b|\btime ?line\b|\bby when\b|\bwhen (?:can|will|would) (?:you|it|we) (?:deliver|finish|be ready|go live|launch)|\bdelivery time\b|\bta5od (?:2ad|ad) eh\b|\bkam (?:yom|shahr|esboo3)\b/i,
    not: /(?<![ء-ي])(?:ليه|ليش|لماذا)(?![ء-ي])|\bwhy\b/i,
    has: /\d+\s*(?:[-–]\s*\d+\s*)?(?:business |working )?(?:weeks?|months?|days?|years?|أسبوع|اسبوع|أسابيع|اسابيع|شهر|شهور|أشهر|يوم|أيام|ايام|سن[ةه]|سنين)/i },
  { id: 'CLIENT', ar: 'اسم العميل', en: "client's name",
    ask: /(?:اسم|أسماء|اسماء) (?:ال)?(?:عميل|عملاء|العملا|شرك[ةه]|شركات|سلسل[ةه]|مصنع|زبون|زباين)|مين (?:هم )?(?:ال)?(?:عميل|عملاء|العملا|الزباين)|(?:اشتغلتوا|اشتغلتو|عملتوا|عملتو) (?:مع|ل) (?:مين|شركات إيه|شركات ايه)|\b(?:which|what) (?:clients?|compan(?:y|ies)|customers?|chain|brands?)\b(?! (?:do you|can you|would|should|need))|\bwho (?:were|are|was|is) (?:your|the) (?:clients?|customers?)\b|\bclient(?:'s|s')? names?\b|\bnames? of (?:your|the) (?:clients?|customers?)\b|\b(?:asma2|esm) el (?:3omala2|3amil|client|sherka|clients)\b/i,
    has: /client name|اسم العميل/i },
  { id: 'RESULT', ar: 'النتيجة بالأرقام', en: 'a measured result (a saving or a percentage)',
    ask: /(?:هوفر|هيوفر|يوفر|هتوفر|بيوفر|وفر|توفير)\s+(?:\S+\s+){0,3}?(?:كام|قد إيه|قد ايه|أد إيه)|(?:كام|قد إيه) (?:هوفر|هيوفر|هتوفر|توفير)|نسب[ةه] (?:\S+\s+){0,3}?كام|بنسب[ةه] كام|بكام في المي[ةه]|كام في المي[ةه]|(?:هتزيد|هيزيد|هتقل|هيقل|تزيد|يزيد)\s+(?:\S+\s+){0,2}?(?:كام|بنسب[ةه]|قد إيه|قد ايه)|\bby (?:what|how much) (?:percent|percentage|%)|\bwhat percent|\bhow much (?:will|would|can) (?:we|i|it) (?:save|increase|grow|reduce)|\bROI\b|\breturn on investment\b|\b(?:vat|tax) rate\b|\bsave (?:me |us )?how much\b/i,
    has: /\d[\d.,]*\s*(?:%|٪|percent)|\d[\d,.]*\s*(?:EGP|جنيه|USD|\$|دولار)/i },
  { id: 'COUNT', ar: 'العدد', en: 'a count (users, branches, vehicles, employees)',
    ask: COUNT.ask, has: COUNT.key },
];

const OUR_PROJECT = /المصنع|الموزع|سوبر ?ماركت|السلسل[ةه]|المقر الرئيسي|السينما|المكتب[ةه]|manufacturer|distributor|supermarket|head office|cinema|library/i;
// the Odoo version the question names or asks about, about our own work ("did you try it on Odoo 18?")
const ASKS_VERSION = /(?:odoo|أودو|اودو)\s*(?:version\s*|نسخ[ةه]\s*|اصدار\s*|إصدار\s*)?(?:كام|kam|eh|إيه|ايه)|\bwhich (?:odoo )?version\b|\bversion (?:kam|eh)\b/i;
const OUR_WORK = new RegExp(PAST_PROJECT.source + '|جربت|tested|tried|بيدعم|بتدعم|supports?|شغال على', 'i');

// the kinds of answer this question asks for that the evidence does not hold
export function answerGaps(question, evidence = '') {
  const q = digits(question), ev = digits(evidence);
  if (!q.trim()) return [];
  // a count is asked of our own work ("كام موظف بيستخدم سيستم المصنع"); "how many branches can it support" is a general question
  const gaps = ANSWER_TYPES.filter((t) => t.ask.test(q) && !(t.not && t.not.test(q)) && !t.has.test(ev) && (t.id !== 'COUNT' || PAST_PROJECT.test(q) || OUR_PROJECT.test(q))).map(({ id, ar, en }) => ({ id, ar, en }));
  // the GPS project's fleet size ("vehicles tracked: 7") answers a vehicle count about that project (projects.js)
  if (/vehicles tracked[^:]{0,60}:\s*\d/i.test(ev) && /gps|جي ?بي ?اس|تتبع|track|مصنع|manufactur|distribut|توزيع|masna3/i.test(q)) {
    const i = gaps.findIndex((g) => g.id === 'COUNT');
    if (i >= 0) gaps.splice(i, 1);
  }
  if (OUR_WORK.test(q)) {
    const named = [...q.matchAll(/(?:odoo|أودو|اودو)\s*(\d{2})/gi)].map((m) => m[1]);
    const missing = named.filter((n) => !new RegExp(`(?:odoo|أودو|اودو)\\s*${n}\\b`, 'i').test(ev));
    if (missing.length || (ASKS_VERSION.test(q) && !named.length && !/(?:odoo|أودو|اودو)\s*\d{2}/i.test(ev))) gaps.push({ id: 'VERSION', ar: `نسخة أودو${missing.length ? ' ' + missing.join(' و') : ''}`, en: `the Odoo version${missing.length ? ' (' + missing.join(', ') + ')' : ''}` });
  }
  const marketing = MARKETING.test(q);
  for (const [name, asked, said, social] of OUTSIDE) if (asked.test(q) && !said.test(ev) && !(social && marketing)) gaps.push({ id: 'OUTSIDE', ar: name, en: name, name });
  return gaps;
}

// the instruction for this reply when the question asks for something the records here do not hold
export function gapRule(gaps) {
  if (!gaps.length) return '';
  const parts = [];
  const kinds = gaps.filter((g) => g.id !== 'OUTSIDE').map((g) => g.en);
  const named = gaps.filter((g) => g.id === 'OUTSIDE').map((g) => g.name);
  if (kinds.length) parts.push(`The visitor asks for the ${kinds.join(' and the ')}, and no record here gives it: answer what the records do say, then say plainly that this is not confirmed in the information available and that the team confirms it after reviewing the requirements (a price or a duration is set in the quote after that review); never estimate, guess or give one`);
  if (named.length) parts.push(`No record here mentions ${named.join(', ')}: do not say MK Automation has done or can do it, and do not say it cannot; say it is not confirmed in the information available and the team can check its feasibility`);
  return parts.join('. ') + '.';
}
