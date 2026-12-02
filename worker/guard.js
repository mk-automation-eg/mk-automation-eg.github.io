// Checks on every AI reply before a visitor sees it. A prompt alone cannot stop a model from inventing a price, a
// reply time, a guarantee or a project detail, so these rules live in code: a reply that breaks one is rewritten once
// (mario.js), and whatever still breaks a critical rule is cut out sentence by sentence.

// Egyptian Arabic written in Latin letters ("3ndy masna3 w el inventory mesh mazbout"): answered in Egyptian Arabic.
// It needs a digit used as a letter (3, 7, 2, 5, 8 inside a word) and at least one more Egyptian word.
const ARABIZI_WORD = /^(?:ana|enta|enty|3ayez|3awez|3ayza|ezay|ezzay|msh|mesh|mish|keda|kda|ya3ni|bta3|bta3na|7aga|leh|lazem|momken|me7tag|mehtag|ma3a|kaman|delwa2ty|3ndna|3ndy|3andi|ely|elly|howa|heya|el|fe|fy|bas|tab|aiwa|la2|eh|e7na|ehna)$/i;
export const arabizi = (t) => {
  if (!t || /[؀-ۿ]/.test(t)) return false;
  const words = t.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const digitWords = words.filter((w) => /[a-z][2357-8]|[2357-8][a-z]/.test(w) && !/^\d+(?:st|nd|rd|th|s|k|m|x|b)$/.test(w) && !/\d\d$/.test(w) && !/^(?:b2b|b2c|mp3|mp4|s3|ec2|k8s|i18n|o365|m365)$/.test(w)).length;
  return digitWords >= 1 && words.filter((w) => ARABIZI_WORD.test(w)).length + digitWords >= 2;
};

const latinDigits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
// numbers as plain digits: "4,207" and "4207" are the same number
export const numbersIn = (text) => (latinDigits(text).match(/\d[\d,]*(?:\.\d+)?/g) || []).map((n) => n.replace(/,/g, ''));

const CURRENCY = String.raw`(?:\$|€|£|e£|(?<![a-z])(?:us\$|usd|dollars?|egp|l\.?e\.?|pounds?|sar|aed|eur|euros?|gbp)(?![a-z])|دولار|جنيه|جنية|ج\.م|ريال|درهم|يورو|استرليني)`;
const BIG = String.raw`(?:k\b|ألف|الف|آلاف|الاف|مليون|ملايين|thousand|million)`;
const NUM = String.raw`\d[\d,.]*`;
// words that make a bare figure an amount of money ("starts at 15,000 per month")
const MONEY = /\bcosts?\b|\bpric|\bbudget|\bfees?\b|\bpay|\binvest|\bstarts? at\b|سعر|أسعار|اسعار|تكلف|بتكلف|هتكلف|يكلف|ميزاني|بكام|فلوس|مبلغ|تدفع|دفع|استثمار|يبدأ من|تبدأ من|بيبدأ من|باق[ةه]|باقات/i;
// only clear refusals count: "no problem, within 24 hours" is still a promise
const NEGATION = /\b(can'?t|cannot|can not|won'?t|unable to)\b|مقدرش|منقدرش|مانقدرش|ما\s?نقدر|لا\s?(?:نقدر|أقدر|اقدر)|مينفعش|ماينفعش|مبنضمنش|منضمنش|مستحيل/i;
const PROMISE = /خلال|within|بعد|هنسلّ?م|هنخلص|هيخلص|نسلّ?م|تسليم|deliver|ready|go[- ]?live|launch|\bfinish|\bcomplet|يكلمك|هيكلمك|نكلمك|نتواصل|هيتواصل|\bcall|reply|respond|get back|يجهز|هيجهز|يخلص|ياخد|بياخد|هياخد|\btakes?\b|مدة|duration|timeline|هنبدأ|نبدأ/i;
const SPAN = /\d+\s*(?:business\s+|working\s+)?(?:hours?|days?|weeks?|months?|ساعة|ساعات|يوم|أيام|ايام|أسبوع|اسبوع|أسابيع|اسابيع|شهر|شهور|أشهر|اشهر)/gi;
const SPAN_WORDS = /(?:within|in)\s+(?:a|one|two|three|an?)\s+(?:business\s+|working\s+)?(?:hour|day|week|month)s?|(?:within|in)\s+(?:a\s+)?(?:few|couple(?:\s+of)?|several)\s+(?:business\s+)?(?:hours|days|weeks)|within (?:hours|the day)|(?:call|reach|contact|get back|reply|respond|كلم|يكلم|هيكلم|يتواصل|هيتواصل|يرد|هيرد)[^.؟?!]{0,40}(?:today|tomorrow|النهارد[ةه]|بكر[ةه])|خلال\s+(?:ساعات|كام\s+ساعة|اليوم|أيام\s+قليلة)|same day|next (?:business )?day|by tomorrow|خلال\s+(?:يوم|يومين|ساعة|ساعتين|أسبوع|اسبوع|أسبوعين|اسبوعين|شهر|شهرين)|في\s+نفس\s+اليوم|من\s+بكر[ةه]|هيكلمك\s+(?:بكر[ةه]|النهارد[ةه]|على\s+طول)|أسبوعين|اسبوعين|شهرين/gi;
// "10 hours a day" / "12 ساعة كل أسبوع" is a workload rate, not a duration
const RATE = /^(?:\s+[^\s.,،؛;!?؟]+){0,3}?\s+(?:(?:a|per|every|each)\s+(?:day|week|month)\b|كل\s+(?:يوم|أسبوع|اسبوع|شهر)|في\s+(?:اليوم|الأسبوع|الاسبوع|الشهر)|يومي|أسبوعي|اسبوعي|شهري)/i;
// the clause around a match: a refusal counts only in its own clause ("we can't promise dates, but it takes 3 months")
const CLAUSE = /[,،;؛]|\bbut\b|\bhowever\b|لكن/i;
const clauseAt = (t, i, n) => t.slice(0, i).split(CLAUSE).pop() + t.slice(i, i + n) + t.slice(i + n).split(CLAUSE)[0];
// a guarantee word only counts when nothing right before it negates or refuses it: "not a guaranteed saving",
// "we can't guarantee", "no system is 100%"
const UNGUARANTEED = /\b(?:not|no|never|can'?t|cannot|can not|won'?t|don'?t|do not|unable to)\s+(?:\S+\s+){0,2}?(?:guarantee[ds]?|promise)\b|\b(?:no|nothing)\s+(?:\S+\s+){0,3}?100\s*(?:%|٪)|(?:مش|مو|غير|بدون|من غير|مفيش|مافيش|لا يوجد|مقدرش|منقدرش|مانقدرش|ما\s?نقدر|مينفعش|ماينفعش)\s+(?:\S+\s+){0,2}?(?:مضمون[ةه]?|نضمن|بنضمن|هنضمن|ضمان|أوعدك|اوعدك|100\s*(?:%|٪)|مية\s+في\s+المية)|مبنضمنش|منضمنش/gi;
const GUARANTEE = /\bguarantee[ds]?\b|\bwe\s+promise\b|100\s*(?:%|٪)|\bhundred percent\b|نضمن|بنضمن|نضمنلك|هنضمن|مضمون|مية\s+في\s+المية|ميه\s+في\s+الميه|أوعدك|اوعدك/i;
const NO_SUCH = /\b(?:there is no|no system|nothing is)\b|مفيش|مافيش|لا\s?يوجد/i;
const YOU = /\byour?\b|عندك|بتاعك|بتاعتك|بتوعك|فروعك|زيك|ليك/i;
const UNIT = String.raw`(?:فرع|فروع|branch(?:es)?|stores?|shops?|محل(?:ات)?|موظف(?:ين)?|employees?|users?|مستخدم(?:ين)?|عربي(?:ة|ات)|vehicles?|شركات|companies|clients?|customers?|عملاء|عميل)`;
const WE_DID = /(عملنا|عملناه|عملناها|نفّذنا|نفذنا|سلّمنا|سلمنا|بنينا|طبّقنا|طبقنا|ركّبنا|ركبنا|اشتغلنا|عميلنا|عملاءنا|عملائنا|\bwe\s+(?:have\s+)?(?:built|delivered|implemented|did|developed|made|set up|worked|helped|deployed)|\bour\s+(?:clients?|customers?)\b|\bfor\s+a\s+client\b)/i;

// each rule: what it catches, and whether it may never reach a visitor (critical) or only earns one rewrite
const RULES = [
  {
    id: 'price', critical: true, why: 'it gave a price, a price range or an amount of money',
    test: (s, ctx) => {
      const t = latinDigits(s);
      if (new RegExp(`${NUM}\\s*${BIG}?\\s*${CURRENCY}|${CURRENCY}\\s*${NUM}|${BIG}\\s*${CURRENCY}`, 'i').test(t)) return true;
      // "10 thousand invoices" is not money; "about 50 thousand" in a talk about cost is, and so is "starts at 15,000"
      return ((MONEY.test(t) || ctx.money) && new RegExp(`${NUM}\\s*${BIG}`, 'i').test(t)) || (MONEY.test(t) && /\d{1,3}(?:,\d{3})+|(?<!\d)(?!(?:19|20)\d\d(?!\d))\d{4,}/.test(t));
    },
  },
  {
    id: 'time-promise', critical: true, why: 'it promised a reply time, a delivery date or a duration',
    test: (s, ctx) => {
      const t = latinDigits(s);
      // a number of hours or days is a promise only when it times our delivery, a call or a reply; "5 people x 2 hours
      // = 10 hours a day" is the visitor's own workload and may be worked out for them
      const spans = PROMISE.test(t) ? [...t.matchAll(SPAN)].filter((m) => !RATE.test(t.slice(m.index + m[0].length, m.index + m[0].length + 40))) : [];
      // a timeline the visitor gave may be repeated back to them, and a refusal in the same clause takes the promise back
      return [...spans, ...t.matchAll(SPAN_WORDS)].some((m) => !ctx.visitor.includes(m[0].replace(/\s+/g, ' ').toLowerCase()) && !NEGATION.test(clauseAt(t, m.index, m[0].length)));
    },
  },
  {
    id: 'guarantee', critical: true, why: 'it gave a guarantee',
    test: (s) => GUARANTEE.test(latinDigits(s).replace(UNGUARANTEED, ' ')),
  },
  {
    id: 'percent', critical: true, why: 'it gave a percentage result that is not in the facts',
    // 100% is the guarantee rule's job; "no system is 100% on day one" is honest
    test: (s, ctx) => !NO_SUCH.test(s) && (latinDigits(s).match(/(\d[\d.]*)\s*(?:%|٪|في\s*الم[يئ][ةه]|percent)/gi) || []).some((x) => {
      const n = numbersIn(x)[0];
      // only a figure written as a percentage in the facts counts: "6 case studies" does not approve "sales 6% up"
      return n !== '100' && !ctx.approvedPercents.has(n) && !ctx.visitorNumbers.has(n);
    }),
  },
  {
    id: 'case-number', critical: true, why: 'it gave a number about a past project that is not in the facts',
    test: (s, ctx) => {
      if (!WE_DID.test(s)) return false;
      // "each of your 3 branches" repeats the visitor's own number; "we built it for 40 branches" is a project claim
      const own = (n) => YOU.test(s) && ctx.visitorNumbers.has(n);
      if ((latinDigits(s).match(new RegExp(`${NUM}\\s*${UNIT}`, 'gi')) || []).some((x) => !own(numbersIn(x)[0]))) return true;
      return numbersIn(s).some((n) => !ctx.approved.has(n) && !own(n));
    },
  },
  {
    id: 'sent', critical: true, why: 'it said a request was sent or saved, which only the page can confirm',
    test: (s) => /(?<![؀-ۿ])تم\s*(?:إرسال|ارسال|تسجيل|حفظ)\s*(?:طلبك|بياناتك|الطلب|رقمك)|(?:طلبك|بياناتك|رقمك)\s*(?:وصل|اتبعت|اتسجل|اتسجلت|اتحفظ)|(?:اتبعت|اتسجل|اتحفظ)\s*(?:طلبك|بياناتك)|سجّ?لنا\s*(?:بياناتك|طلبك|رقمك)|وصل\s*للفريق|بعتّ?\s*(?:طلبك|بياناتك)\s*للفريق|we(?:'ve|\s+have)\s+(?:sent|saved|received|forwarded|recorded|submitted)\s+(?:it|them|this|your|the (?:request|details))|i(?:'ve|\s+have)\s+(?:sent|forwarded|submitted|saved|passed)\s+(?:it|them|this|your|the (?:request|details))|your\s+(?:request|details)\s+(?:has|have|was|were)\s+been\s+(?:sent|saved|received|submitted|forwarded)|your\s+(?:request|details)\s+(?:was|were)\s+(?:sent|saved|received|submitted|forwarded)/i.test(s),
  },
  {
    // AI answers go to a model provider unless a local model is used, so "your data never leaves" is not true by default;
    // and a local model alone does not keep everything inside (embeddings, logs, backups, integrations can still send
    // data out), so even with a local model the promise must be conditional (3.2)
    id: 'privacy', critical: true, why: 'it promised that data never leaves the company\'s systems; at most say a local model can keep the AI processing inside when the whole setup (search, logs, backups, integrations) is designed for it',
    test: (s) => !(/local model|on[- ]prem\w* model|موديل محلي|نموذج محلي/i.test(s) && /\bif\b|\bwhen\b|\bprovided\b|as long as|depends|configured|designed|لو |لما |طالما|بشرط|حسب|بيعتمد|متصمم|اتصمم/i.test(s)) && /(?:data|information)\b[^.]{0,30}?\b(?:never|doesn'?t|does not|won'?t|will not) leaves?|(?:stays?|remains?) (?:private |safe |entirely |completely |only )?(?:in|on|inside|within) your (?:own )?(?:systems?|servers?|premises|company)|never (?:sent|shared|goes) (?:to|with|outside)|never (?:sends?|shares?|passes) (?:your |the |any )?(?:data|information)|(?:بياناتك|البيانات|الداتا|معلوماتك)\s*(?:مش|ما|مابت|مبت)\s*(?:بتخرج|هتخرج|بتطلع|هتطلع|خرج|طلع|بتروح|هتروح)|(?:بياناتك|البيانات|الداتا|معلوماتك)\s*(?:بتفضل|هتفضل)\s*(?:عندك|جوه\s*(?:الشركة|شركتك)|(?:في|على)\s*(?:أنظمتك|انظمتك|سيرفراتك|سيرفرك|السيرفر بتاعك))|(?:بتفضل|هتفضل)\s*(?:جوه|في|عندك في)\s*(?:أنظمتك|انظمتك|سيرفراتك|شركتك|السيرفر بتاعك|أنظمتكم)|(?:مش|ما)\s*(?:بتروح|هتروح|بتتبعت|هتتبعت)\s*(?:لأي|لاي)\s*حد/i.test(s),
  },
  {
    // words the owner rejected; a rewrite fixes them naturally, which a find-and-replace would not
    id: 'voice', critical: false, why: 'it used words the owner rejected ("يا هلا", "يا بشمهندس", "يا باشا", "حبايبي", "يا سيدي"); greet and address people plainly',
    test: (s) => /يا ?هلا|يا ?بشمهندس|يا ?باشمهندس|يا ?باشا(?![ء-ي])|حبايبي|يا ?سيدي/.test(s),
  },
  {
    // 3.2 review findings: a capability that depends on an integration, data or configuration is stated with its
    // condition, never as a sure outcome ("stock updates instantly in every branch", "no more errors")
    id: 'absolute', critical: false, why: 'it promised an absolute result (real-time or instant stock everywhere, no errors, always accurate, fully automatic); say what it depends on (the POS or system integration and how often it sends data, the data quality, the setup)',
    test: (s) => !/\bif\b|\bdepends?\b|\bwhen\b|integrat|\bapi\b|حسب|بيعتمد|يعتمد|لو |لما |بشرط|الربط|ربط/i.test(s) && /real[- ]?time|instant(?:ly)?|live (?:stock|inventory)|لحظ(?:ي|يًا|ياً|ة بلحظة)|فوري|في نفس اللحظة|eliminat\w* (?:all )?(?:errors|mistakes)|zero errors|no (?:more )?(?:errors|mistakes)|always accurate|100\s*% accura|never (?:wrong|miss)|مفيش (?:أي )?(?:أخطاء|غلط)|صفر أخطاء|من غير (?:أي )?(?:أخطاء|غلط)|دايمًا مظبوط|دايما مظبوط|بيمنع الأخطاء|هيمنع الأخطاء|automatically without (?:any|anyone)|من غير (?:أي )?تدخل/i.test(s),
  },
  {
    // hosting is not a published MK Automation service: where a system runs is an option the team studies, never a
    // promise, and no option is cheaper by default
    id: 'hosting', critical: false, why: 'it presented hosting (cloud or on-premise) as a service we provide or said one option is cheaper; say where the system runs is decided with the client after the technical review, with its costs',
    test: (s) => /(?:we|our team)\s+(?:can\s+|will\s+)?(?:host\b|provide (?:cloud|on-?prem\w*|hosting)|offer (?:cloud|on-?prem\w*|hosting)|manage (?:the )?(?:servers?|hosting))|(?:بنوفر|نوفر|بنقدم|نقدم|بنستضيف|نستضيف|هنستضيف)\S*\s*(?:لك|ليك|لحضرتك)?\s*(?:استضاف|الاستضاف|سيرفر|كلاود|cloud|on-?prem)|cloud\s+(?:is|would be|will be|may be|might be)\s+cheaper|(?:السحاب|الكلاود|cloud)[^.؟?]{0,30}(?:أرخص|cheaper)/i.test(s),
  },
  {
    // the section names are capitals in the instructions; "how you work today" in a reply is ordinary English
    id: 'leak', critical: true, why: 'it repeated its private instructions',
    test: (s) => /\b(?:HOW YOU WORK|HOW YOU SELL|TRUTH RULES|BUSINESS VALUE FIRST|SHOWING THINGS|TAKING A REQUEST|RETRIEVED KNOWLEDGE|CORE FACTS|VERIFIED_IMPLEMENTATION|VERIFIED_FACT|DELIVERED_OWNER_CONFIRMED|GENERAL_KNOWLEDGE|AVAILABLE_CAPABILITY|not_claims)\b|THIS REPLY:|Must not say:|May say:|Rewrite your last reply/.test(s),
  },
];

// parts of a delivered project that reached production and were later taken out of the current deployment (from the
// project records and the owner): when Mario says we built one, he says in the same reply that it ran in production
// and is not running today, so the visitor neither takes it as running now nor as never delivered
const NOT_LIVE = [
  { topic: /field[- ]?sales|sales reps?|reps'? visits|مناديب|المندوب|زيارات العملاء|عمولات المناديب/i, ar: 'ملحوظة: نظام المناديب ده اشتغل في الإنتاج في مرحلة سابقة، وبعدين اتشال من التشغيل الحالي، فهو مش شغال النهارده.', en: 'Note: the field-sales part ran in production in an earlier phase and was later taken out of the current setup, so it is not running today.' },
  { topic: /\bGPS\b|جي ?بي ?اس|vehicle tracking|fleet tracking|تتبع (?:العربيات|السيارات|الأسطول)/i, ar: 'ملحوظة: تتبع العربيات ده اشتغل في الإنتاج في مرحلة سابقة، وبعدين اتشال من التشغيل الحالي، فهو مش شغال النهارده.', en: 'Note: the vehicle tracking ran in production in an earlier phase and was later taken out of the current setup, so it is not running today.' },
];
// "not running yet" and "لسه مش" say it never ran: those are downgrades below, not this disclosure
const DISCLOSED = /not (?:currently )?(?:live|running|in (?:production|use))(?! yet)(?!\s+(?:well|smoothly|properly|right))|isn'?t (?:live|running|in use)(?! yet)|aren'?t (?:live|running)(?! yet)|no longer (?:running|live|in use)|taken out|removed from|اتشال|اتشالت|(?<!لسه )مش شغال(?! كويس)|مش (?:في|على|ضمن) (?:الإنتاج|التشغيل)|خرج من التشغيل/i;
const BUILT = /\b(?:was|were) built\b|built (?:as part|for a)|we have experience|اتعمل|اتبنى|عملناه|عملناها/i;
// our own project named without "we built": "the manufacturer ERP includes vehicle GPS tracking"
const PROJECT_REF = /manufacturer(?:'s)? (?:ERP|project|system)|for a (?:manufacturer|distributor)|لمصنع|لشركة توزيع|مصنع وموزع|في مشروع|case study|دراسة الحالة|المشروع ده|(?:this|that|the) project/i;
// extra: sentences already cut for calling such a part never deployed, so the visitor still learns what is true
export function notLiveGaps(reply, extra = '') {
  const text = reply.replace(COMMAND, '');
  if (DISCLOSED.test(text)) return [];
  const about = (WE_DID.test(text) || BUILT.test(text) || PROJECT_REF.test(text) ? text : '') + ' ' + extra;
  return NOT_LIVE.filter((x) => x.topic.test(about));
}

// the opposite mistake: a delivered project or part called a prototype, an idea or never deployed. The owner confirmed
// they all reached production; only the restaurant booking assistant is a prototype by its own repository.
const DELIVERED = /\bGPS\b|جي ?بي ?اس|vehicle tracking|field[- ]?sales|مناديب|management agent|agent for manag|وكيل (?:الإدارة|المديرين|الطلبات|الحجز)|ordering agent|booking agent|voice agent|وكيل صوتي|cinema|library|سينما|مكتبة|OdooBot|أودو ?بوت|supermarket|سوبر ?ماركت|manufactur|مصنع/i;
const DOWNGRADE = /\bprototype\b|proof of concept|demo only|just a demo|only (?:a )?demo|(?:just|only) an idea|never (?:went live|reached production|been deployed|deployed)|(?:was|were)(?:n'?t| not) deployed|only built and tested|built and tested but (?:never|not)|not (?:live|running|in production) yet|not yet (?:live|running|in production)|نموذج تجريبي|بروتوتايب|مجرد (?:ديمو|فكرة|تجربة|نموذج)|لسه فكرة|لسه مش (?:شغال|في الإنتاج|متشغل)|ما ?اتشغلش|متشغلش|ما ?اتنشرش|متنشرش|ما ?وصلش للإنتاج|موصلش للإنتاج|ما ?اتنفذش|متنفذش/i;
const RASA = /reservation assistant|restaurant booking|table booking|\brasa\b|حجز (?:المطاعم|الترابيزات|الطاولات)/i;
// "it is not just an idea" defends the project, "a prototype first, then it reached production" tells its history, and
// "a proof of concept for your agent" is about the visitor's project; only a plain downgrade counts
const DEFENDED = /مش مجرد|مكانش مجرد|ماكانش مجرد|مش نموذج تجريبي|not (?:just|only|merely) (?:an? )?(?:idea|demo|prototype)|(?:is|was)n'?t (?:just )?(?:an? )?(?:idea|demo|prototype)|rather than (?:a|an) (?:prototype|demo|idea)|reached production|وصل (?:ل|لمرحلة )(?:ال)?(?:إنتاج|انتاج|تشغيل)/i;
export function downgraded(reply) {
  return sentencesOf(reply).filter((s) => DELIVERED.test(s) && DOWNGRADE.test(s) && !RASA.test(s) && !DEFENDED.test(s) && !YOU.test(s));
}

// the visitor has just given a name and a contact, but the reply prepares no request: the model is asked once to
// prepare it. Only right after they gave them: a later question is answered, not met with another request card.
const contactIn = (t) => /[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(t) || latinDigits(t).replace(/(?<=\d)[\s-]+(?=\d)/g, '').split(/\D+/).some((d) => d.length >= 8);
const namedIn = (t) => /اسمي|إسمي|my name is/i.test(t) || /\b(?:I'?m|I am|This is) [A-Z][a-z]/.test(t);
export function leadMissing(reply, visitorMessages) {
  if (/^[ \t]*LEAD:/im.test(reply)) return false;
  const last = visitorMessages[visitorMessages.length - 1] || '';
  if (!contactIn(last) && !namedIn(last)) return false;
  const said = visitorMessages.join('\n');
  return contactIn(said) && namedIn(said);
}

// "I've prepared your request, confirm it below" is only true while a request line goes with it
const PREPARED = /جهّ?زت(?:لك|لَك)?\s*(?:ال)?طلب|جهّ?زت\s*طلبك|أكّ?د(?:ه|يه)\s*تحت|i(?:'ve| have) prepared your request|confirm it below|confirm below/i;

// the visible text, without the SHOW / GO / LEAD lines the page acts on
const COMMAND = /^[ \t]*(?:SHOW|GO|LEAD):.*$/gim;
const sentencesOf = (text) => text.replace(COMMAND, '').split(/(?<=[.!?؟…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);

// the numbers in the instructions and records change only with a new version, so they are read once per Worker instance
let approvedFor = null, approvedSet = null, percentSet = null;
export function context(visitorMessages, approvedText) {
  const visitor = visitorMessages.join('\n').replace(/\s+/g, ' ').toLowerCase();
  if (approvedFor !== approvedText) {
    approvedSet = new Set(numbersIn(approvedText));
    percentSet = new Set((latinDigits(approvedText).match(/\d[\d.]*(?=\s*(?:%|٪|percent))/gi) || []).map((n) => n.replace(/\.$/, '')));
    approvedFor = approvedText;
  }
  return { visitor: latinDigits(visitor), visitorNumbers: new Set(numbersIn(visitor)), approved: approvedSet, approvedPercents: percentSet, money: MONEY.test(visitor) };
}

// every problem in a reply: the rule, and the sentence that broke it
export function problems(reply, ctx, lastVisitorMessage = '') {
  const out = [];
  for (const s of sentencesOf(reply)) for (const r of RULES) if (r.test(s, ctx)) out.push({ id: r.id, critical: r.critical, why: r.why, sentence: s });
  const text = reply.replace(COMMAND, '');
  const arabic = (text.match(/[؀-ۿ]/g) || []).length, latin = (text.match(/[A-Za-z]/g) || []).length;
  const visitorArabic = /[؀-ۿ]/.test(lastVisitorMessage) || arabizi(lastVisitorMessage);
  if (lastVisitorMessage && (visitorArabic ? latin > arabic * 1.5 : arabic > latin * 0.3)) {
    out.push({ id: 'language', critical: false, why: `it was not written in ${visitorArabic ? 'Egyptian Arabic' : "the visitor's language (English)"}`, sentence: '' });
  }
  if ((text.match(/[?؟]/g) || []).length > 2) out.push({ id: 'questions', critical: false, why: 'it asked more than one question', sentence: '' });
  // 3.2: Mario says he is an AI assistant when greeted first or asked, not in the middle of an unrelated answer
  if (lastVisitorMessage && /مساعد ذكاء اصطناعي|مش بني ?آدم|مش إنسان|AI assistant|not a human/i.test(text) && !/^\s*(?:hi|hello|hey|السلام|سلام|اهلا|أهلا|مرحبا|صباح|مساء)|\b(?:human|person|bot|robot|real|ai|chatgpt|gpt)\b|بني ?آدم|إنسان|انسان|روبوت|بوت|حقيقي|ذكاء|مين انت|انت مين|إنت مين/i.test(lastVisitorMessage)) {
    out.push({ id: 'self-intro', critical: false, why: 'it introduced itself as an AI assistant although the visitor did not ask or greet; answer the question directly', sentence: '' });
  }
  if (notLiveGaps(reply).length) out.push({ id: 'not-live', critical: false, why: 'it described field sales or vehicle tracking without saying they ran in production in an earlier phase and were later taken out, so they are not running today', sentence: '' });
  // a brief gate: a delivered part called never deployed is rewritten once, then its sentence is cut
  for (const s of downgraded(reply)) out.push({ id: 'downgrade', critical: true, why: 'it called a delivered project or part a prototype, a demo only, an idea, not live yet or never deployed; every delivered project reached production at least once (only say a part is not running today when the records say so)', sentence: s });
  // "I've prepared your request" with no request behind it would leave the visitor waiting for a card that never comes
  if (PREPARED.test(text) && !/^[ \t]*LEAD:/im.test(reply)) {
    out.push({ id: 'prepared', critical: false, why: 'it said the request is prepared, but no request line was added; say you will prepare it and ask for what is missing', sentence: '' });
  }
  return out;
}

// the LEAD line the model prepared must hold a name and a contact the visitor really typed
export function leadProblem(reply, visitorText) {
  const m = /^[ \t]*LEAD:(.*)$/im.exec(reply);
  if (!m) return false;
  // a request line cut short or not JSON would show the visitor's details as raw text
  let lead;
  try { lead = JSON.parse(m[1].trim()); } catch { return true; }
  if (!lead || typeof lead !== 'object') return true;
  const said = latinDigits(visitorText).toLowerCase();
  const digits = (v) => latinDigits(String(v || '')).replace(/\D/g, '');
  const phone = digits(lead.phone), email = String(lead.email || '').trim().toLowerCase();
  const hasContact = (phone.length >= 8 && said.replace(/\D/g, '').includes(phone)) || (email.includes('@') && said.includes(email));
  const name = String(lead.name || '').trim().toLowerCase();
  return !hasContact || name.length < 2 || !said.includes(name);
}

// the last resort: drop each sentence that breaks a critical rule; if nothing useful is left, an honest holding answer
export function cut(reply, found, lang) {
  const bad = new Set(found.filter((p) => p.critical && p.sentence).map((p) => p.sentence));
  const commands = (reply.match(COMMAND) || []).filter((l) => !/^\s*LEAD:/i.test(l) || !found.some((p) => p.id === 'lead'));
  const leadKept = commands.some((l) => /^\s*LEAD:/i.test(l));
  // line by line, so a list stays a list; a request announced without its request line goes with it
  const kept = reply.replace(COMMAND, '').split('\n')
    .map((line) => line.split(/(?<=[.!?؟…])\s+/).map((s) => s.trim()).filter((s) => s && !bad.has(s) && (leadKept || !PREPARED.test(s))).join(' '))
    .filter(Boolean).join('\n');
  const text = kept.replace(/[\s.!?؟…]/g, '').length >= 15 ? kept : HOLD[lang === 'en' ? 'en' : 'ar'];
  return [text, ...commands].join('\n');
}

export const HOLD = {
  ar: 'النقطة دي محتاجة نتأكد منها مع الفريق الفني علشان أديك إجابة دقيقة. ممكن تحكيلي أكتر عن شغلك والمطلوب بالظبط؟',
  en: "That point needs our technical team to confirm it, so I don't give you an inaccurate answer. Could you tell me a bit more about your business and what you need?",
};

// a reply that shows the model's own thinking or its instructions is not an answer: mario.js drops it and asks the
// next provider. Removing <think> tags is not enough, since some models write their reasoning as plain text.
const REASONING = /<\/?(?:think|thought|thinking|reasoning|analysis|scratchpad)\b|^\s*(?:thinking|reasoning|analysis|thought process|internal notes?)\s*:|\bthe (?:user|visitor) (?:is asking|asks|wants|said|seems|mentioned|is likely)\b|\bwe (?:need|should|must) (?:to )?(?:respond|answer|reply|ask|output|craft)\b|\bI (?:need|should|must) (?:to )?(?:respond|reply|output|craft)\b|\b(?:system prompt|my instructions|the instructions say|according to (?:the|my) rules)\b|^\s*(?:Mario|Assistant)\s*:/im;
const LEAK_RULE = RULES.find((r) => r.id === 'leak');
export const unsafe = (text) => REASONING.test(text) || LEAK_RULE.test(text.replace(COMMAND, ''));
