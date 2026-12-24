// Checks on every AI reply before a visitor sees it. A prompt alone cannot stop a model from inventing a price, a
// reply time, a guarantee or a project detail, so these rules live in code: a reply that breaks one is rewritten once
// (mario.js), and whatever still breaks a critical rule is cut out sentence by sentence.

import { CAPABILITIES, STATUS_POLICY, capabilitiesIn } from './capabilities.js';
import { COMPLETED_PROJECTS_TOTAL, PAST_PROJECT, missingDetails } from './projects.js';
import KB from './kb.js';
import { answerGaps } from './answerability.js';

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

// a claim in a clause that negates or replaces it is the right answer: "we don't sell devices", "مبنبيعش أجهزة",
// "بدل ما نحسب المرتبات"
const DENY = /\b(?:not|don'?t|do not|doesn'?t|does not|never|isn'?t|aren'?t|can'?t|cannot|won'?t|instead of|rather than|msh|mesh|mish|mosh|la2|mabn\w*sh|mbn\w*sh)\b|(?<![؀-ۿ])(?:مش|مو|ما|لا|مفيش|مافيش|بدل|بدال|مبن\S*ش|منب\S*ش|مبت\S*ش)(?![ء-ي])/i;
const W = '(?<![؀-ۿ])';
// the UNKNOWN capabilities (worker/capabilities.js) by the names visitors use for them, from the catalog itself
const UNSURE_TERMS = new RegExp(CAPABILITIES.filter((c) => c.status === 'UNKNOWN').map((c) => c.aliases.source).join('|') || '(?!)', 'gi');
// a clause that offers the service ("we can", "نقدر") or refuses it (DENY); a question to the visitor ("do you use
// Power BI?") or a neutral mention ("many companies use Salesforce") is neither
const WE_CAN = /\b(?:we|our team|n2dar|ne2dar|bn3ml|hn3ml|e7na|ehna)\b|(?:نقدر|بنعمل|هنعمل|بنقدم|نقدم|فريقنا|إحنا|احنا)/i;
// an uncertainty statement, or a condition the team checks first, passes
const UNSURE_OK = /confirm|check|verify|review|not sure|feasib|نتأكد|يتأكد|تتأكد|يأكد|يؤكد|نأكد|نراجع|يراجع|مش مؤكد|غير مؤكد|مش متأكد|مش بتأكد|مش بيأكد|mesh mt2kd|msh m2kd|net2kd/i;
// the owner (5 December 2026): MK Automation is not an official Odoo partner; it builds on Odoo Community
const ODOO_PARTNER = new RegExp(String.raw`\bwe(?:'re|\s+are)\s+(?:an?\s+)?(?:official|certified|authori[sz]ed|gold|silver|ready)?\s*odoo\s+partners?\b|\b(?:an?\s+)?(?:official|certified|authori[sz]ed|gold|silver)\s+odoo\s+partners?\b|${W}(?:شريك|شركاء)\s+(?:لـ\s*)?(?:أودو|اودو|odoo)(?![ء-ي])|${W}(?:شريك|شركاء)\s+(?:رسمي|رسميين|معتمد|معتمدين)\s+(?:لـ\s*|ل)?(?:أودو|اودو|odoo)`, 'gi');
const CLAIMS = [
  // the owner, 24 December 2026: registered for tax, with no commercial register
  [new RegExp(`${W}(?:عندنا|معانا|لينا|مسجل[ةه]?|مسجلين|برقم|شركة)(?![ء-ي])[^.؟?!]{0,70}(?:ال)?سجل (?:ال)?تجاري|\\b(?:we|our|mk automation)\\b[^.?!]{0,80}\\bcommercial(?:ly)? regist\\w*`, 'gi'), /معندناش|ما ?عندناش|ملناش|مالناش|\bno commercial|\bwithout\b|\b(?:don.?t|do not) have\b/i],
  // selling or supplying hardware
  [new RegExp(`\\bwe\\s+(?:can\\s+|also\\s+|will\\s+)?(?:sell|supply)\\s+(?:you\\s+)?(?:the\\s+|any\\s+)?(?:\\w+\\s+)?(?:fingerprint|biometric|attendance|pos|cameras?|cctv|computers?|laptops?|pcs?|devices?|hardware|machines?|routers?|network)|${W}(?:بنبيع|نبيع|هنبيع|بنورّ?د|نورّ?د|هنورّ?د)\\s*(?:لك|ليك|لكم|لحضرتك)?\\s*(?:ال)?(?:أجهزة|اجهزة|جهاز|ماكين|مكن|كاميرات|كمبيوتر|لابتوب|راوتر|سويتش|كاشير|طابعات)`, 'gi')],
  // implementing other ERP platforms
  [new RegExp(`\\bwe\\s+(?:can\\s+|also\\s+|will\\s+)?(?:implement|deploy|customi[sz]e|set up|install)\\s+(?:\\w+\\s+)?(?:sap|oracle|(?:microsoft\\s+)?dynamics)\\b|${W}(?:بنطبّ?ق|نطبّ?ق|هنطبّ?ق|بننفّ?ذ|ننفّ?ذ|هننفّ?ذ|بننزّ?ل|ننزّ?ل|بنركّ?ب|نركّ?ب)\\s*(?:لك|ليك|لكم)?\\s*(?:نظام\\s*|سيستم\\s*)?(?:sap|ساب|oracle|أوراكل|اوراكل|dynamics|داينامكس|دايناميكس)`, 'gi')],
  // processing payroll, books or taxes for the client
  [new RegExp(`\\bwe\\s+(?:can\\s+|also\\s+|will\\s+)?(?:process|calculate|run|handle|prepare|do|manage|file)\\s+(?:your\\s+|the\\s+)?(?:(?:monthly|employees'?)\\s+)?(?:payroll|salaries|bookkeeping|books|tax returns?|accounts)\\b|${W}(?:بنحسب|نحسب|هنحسب|بنمسك|نمسك|هنمسك|بنجهّ?ز|نجهّ?ز|هنجهّ?ز|بنقدّ?م|نقدّ?م|هنقدّ?م|بنصرف|نصرف|هنصرف)\\s*(?:لك|ليك|لكم|لحضرتك)?\\s*(?:ال)?(?:مرتبات|رواتب|دفاتر|إقرار|اقرار|حسابات)`, 'gi')],
  // design and marketing by our own team (through a partner is the right answer)
  [new RegExp(`\\bour\\s+(?:own\\s+|in-house\\s+)?(?:design|creative|marketing|branding)\\s+team\\b|\\bour\\s+(?:graphic\\s+)?designers\\b|\\bwe\\s+(?:can\\s+|also\\s+|will\\s+)?(?:design|create|make|run|handle)\\s+(?:you\\s+)?(?:your\\s+|a\\s+|the\\s+)?(?:new\\s+)?(?:logo|brand(?:ing)?|ads|advertis\\w*|marketing|ad campaigns?|social media)|(?:فريق|تيم)\\s*(?:ال)?(?:تصميم|ديزاين|تسويق|ماركتنج)\\s*(?:بتاعنا|بتوعنا|عندنا)|${W}(?:بنصمّ?م|نصمّ?م|هنصمّ?م)\\s*(?:لك|ليك|لكم)?\\s*(?:ال)?(?:لوجو|لوغو|شعار|إعلان|اعلان|براند|هوية)`, 'gi'), /partner|شريك|شركا|شركة متخصصة|متخصص/i],
  // cybersecurity services
  [new RegExp(`\\bwe\\s+(?:can\\s+|also\\s+|will\\s+)?(?:do|perform|offer|provide|run|conduct)\\s+(?:a\\s+|an\\s+|full\\s+)?(?:penetration\\s+test\\w*|pen[- ]?test\\w*|security\\s+audits?|cyber\\s?security\\s+(?:services|consulting|audits?|assessments?)|managed\\s+security|vulnerability\\s+assessments?)|${W}(?:بنعمل|نعمل|هنعمل|بنقدّ?م|نقدّ?م|هنقدّ?م)\\s*(?:لك|ليك|لكم)?\\s*(?:اختبار(?:ات)?\\s*(?:ال)?اختراق|pen\\s?test|تدقيق\\s*أمني|مراجعة\\s*أمنية|استشارات\\s*(?:ال)?أمن)`, 'gi')],
  // public courses (training a client's employees on what we deliver is the right answer)
  [new RegExp(`\\bwe\\s+(?:also\\s+)?(?:offer|run|give|teach|have|provide)\\s+(?:public\\s+|online\\s+|paid\\s+)?(?:courses|classes|bootcamps|diplomas?)\\b|${W}(?:بنقدّ?م|نقدّ?م|عندنا|بندّ?ي|بنعمل|بننظّ?م)\\s*(?:كورسات|كورس|دورات|دبلوم)`, 'gi'), /employees|staff|your team|موظف|فريقك|السيستم|النظام/i],
  // AAA games
  [new RegExp(`\\bwe\\s+(?:can\\s+|also\\s+|will\\s+)?(?:build|make|develop|create)\\s+(?:you\\s+)?(?:a\\s+|an\\s+)?(?:full\\s+)?aaa\\b|${W}(?:نقدر|بنعمل|هنعمل|نعمل|بنطوّ?ر|نطوّ?ر)\\s*(?:لك|ليك)?\\s*(?:لعبة|ألعاب|العاب)\\s*(?:aaa|ضخمة|عملاقة)`, 'gi')],
  // the delivered voice agent: voice communication with customers only (owner, 3 December 2026)
  [new RegExp(String.raw`\b(?:voice|phone|call)\s+(?:agent|assistant)s?\b[^.?!]{0,80}?\b(?:takes?|taking|took|records?|checks?|checked|looks?\s+up|looked\s+up|manages?|tracks?)\s+(?:\w+\s+){0,2}?orders?\b|(?:الوكيل|وكيل|المساعد|مساعد)\s*(?:ال)?(?:صوتي|تليفوني)[^.؟?!]{0,60}?${W}(?:بياخد|ياخد|خد|أخد|بيسجّ?ل|يسجّ?ل|سجّ?ل|بيراجع|يراجع|راجع|بيستعلم|يستعلم|بيدير|يدير|بيتابع|يتابع)\s*(?:\S+\s*)?(?:ال)?(?:طلب|أوردر|اوردر)`, 'gi')],
  // the owner confirmed a delivered clinic project: saying none was delivered is wrong even though it is a negation
  [/\b(?:haven'?t|have not|never|not yet|no)\s+(?:yet\s+)?(?:delivered|built|done|completed)\s+(?:a\s+|any\s+)?(?:clinic|healthcare)\s+project|(?:ما\s*سلّ?مناش|ماسلّ?مناش|مسلّ?مناش|ما\s*عملناش|ماعملناش|معملناش|ما\s*نفّ?ذناش|مانفذناش)\s*(?:لسه\s*)?(?:أي|اي)?\s*مشروع\s*(?:ل|لل)?(?:عياد|قطاع\s*طبي)/gi, null, true],
  // repairing or installing hardware (IT field services are not offered; support covers the software we deliver)
  [new RegExp(String.raw`\bwe\s+(?:can\s+|also\s+|will\s+)?(?:repair|fix|maintain|service|install)\s+(?:your\s+|the\s+|any\s+)?(?:\w+\s+){0,3}?(?:hardware|devices?|computers?|laptops?|printers?|cameras?|cctv|networks?|cabling)\b|${W}(?:بنصلّ?ح|نصلّ?ح|هنصلّ?ح|بنركّ?ب|نركّ?ب|هنركّ?ب)\s*(?:لك|ليك|لكم)?\s*(?:ال)?(?:أجهزة|اجهزة|جهاز|كمبيوتر|طابع|كاميرات|شبك)|(?:بنعمل|نعمل|هنعمل|بنقدّ?م|نقدّ?م)\s*(?:لك|ليك|لكم)?\s*صيان[ةه]\s*(?:ال)?(?:أجهزة|اجهزة|هاردوير)`, 'gi')],
  // computer vision is shown only by an academic project (DEMONSTRATED): never a service on offer or a client project
  [new RegExp(String.raw`\bwe\s+(?:can\s+|also\s+|will\s+)?(?:offer|provide|deliver|build|develop|sell)\s+(?:\w+\s+)?(?:computer vision|face recognition|image recognition)|\b(?:computer vision|face recognition)\s+(?:projects?\s+)?(?:for|delivered to)\s+(?:a\s+)?(?:client|customer)|${W}(?:بنقدّ?م|نقدّ?م|بنعمل|هنعمل)\s*(?:لك|ليك|لكم)?\s*(?:خدم[ةه]\s*)?(?:ال)?(?:رؤية بالكمبيوتر|رؤية حاسوبية|التعرف على (?:ال)?(?:وجوه|وجه|صور))`, 'gi')],
  // promising that every device works
  [/\b(?:works?|compatible|integrates?|connects?)\s+with\s+(?:any|every|all)\s+(?:\w+\s+)?(?:devices?|machines?|models?|brands?)\b|\b(?:any|every|all)\s+(?:fingerprint\s+|attendance\s+|biometric\s+|pos\s+)?(?:devices?|machines?|models?)\s+(?:will\s+|can\s+be\s+)?(?:works?|integrated|connected|compatible)\b|(?<![؀-ۿ])(?:أي|اي|كل|جميع)\s*(?:ال)?(?:أجهزة|اجهزة|جهاز|ماكينة|مكنة|أنواع|انواع)\s*(?:ال)?(?:بصمة|حضور|كاشير)?\s*(?:\S+\s*)?(?:هيشتغل|بيشتغل|بتشتغل|هتشتغل|ينفع|هينفع|يتربط|هيتربط|بيتربط|بتتربط|هتتربط|متوافق)/gi],
];

// project provenance (worker/projects.js): "several projects" needs several documented projects on that topic. Topics
// with more than one documented project: ERP and Odoo, HR, payroll and attendance, retail, accounting, WhatsApp agents,
// mobile apps. Everything else (GPS, field sales, the voice agent, the clinic, a cinema, a library, a manufacturer, a
// website, computer vision, any industry with no project) has one or none.
const PLURAL_PROJECTS = /\b(?:several|many|multiple|numerous|various|lots of|a lot of|a number of|plenty of|some|similar|other)\s+(?:\w+\s+){0,2}?projects\b|\bprojects\s+like\s+(?:this|that|yours)\b|(?<![؀-ۿ])(?:شوي[ةه]|كذا|عدة|عده|مجموع[ةه]|كام)\s+مشاريع|مشاريع\s+(?:كتير[ةه]?|كثير[ةه]|عديد[ةه]|متعدد[ةه]|مشابه[ةه]|شبه\s+(?:كده|ده|دي)|زي\s+(?:كده|ده|دي))|(?:أكتر|اكتر|أكثر|اكثر)\s+من\s+مشروع|(?<![؀-ۿ])(?:كذا|عدة|عده)\s+مشروع|mashari3 kteer/i;
const OUR = /\b(?:we|we've|our)\b|عندنا|لينا|إحنا|احنا|خبرتنا|سابقة أعمالنا/i;
const MULTI_TOPIC = /\berp\b|odoo|أودو|اودو|\bhr\b|موارد بشرية|payroll|مرتبات|رواتب|attendance|حضور|بصم|fingerprint|retail|تجزئ|محلات|supermarket chain|accounting|حسابات|محاسب|whatsapp|واتساب|mobile apps?|تطبيقات|ابلكيشن/i;
const SINGLE_TOPIC = /\bgps\b|جي ?بي ?اس|tracking|تتبع|متابعة (?:ال)?عربيات|fleet|أسطول|اسطول|field[- ]?sales|مناديب|مندوب|voice|صوتي|clinic|عياد|medical|طبي|hospital|مستشف|cinema|سينما|library|مكتب[ةه]|manufactur|factory|factories|مصنع|مصانع|websites?|مواقع|موقع|computer vision|deepfake|vision|رؤي[ةه]|hotel|فندق|فنادق|school|مدرس|مدارس|restaurant|مطعم|مطاعم|pharmac|صيدلي/i;
// details of a delivered feature that visitors' questions invite but no record holds: claimed only when the records
// retrieved for this reply say them (key)
const FEATURES = [
  { re: /\bdirection\b|\bheading\b|اتجاه/i, key: /\bdirection|\bheading/i },
  { re: /\bfuel\b|بنزين|وقود|سولار|بنزينه/i, key: /\bfuel/i },
  { re: /temperature|درج[ةه] (?:ال)?حرار[ةه]|التبريد/i, key: /temperature/i },
  { re: /route optimi|optimi[sz]e (?:the )?routes?|best route|shortest route|أقصر (?:طريق|مسار)|أفضل (?:طريق|مسار)|تحسين (?:ال)?(?:مسار|خط السير)/i, key: /route optimi|optimi[sz]e (?:the )?routes?|shortest route/i },
  { re: /dash ?cam|in-vehicle camera|كاميرا (?:في|جوه) (?:ال)?عربي/i, key: /dash ?cam|camera/i },
  { re: /geo-?fenc|سياج جغرافي|حدود جغرافي/i, key: /geo-?fenc/i },
  { re: /driver (?:behaviou?r|scor)|سلوك (?:ال)?(?:سواق|سائق)/i, key: /behaviou?r|driver scor/i },
  { re: /ignition|engine (?:status|on|off)|(?:تشغيل|حال[ةه]) (?:ال)?(?:موتور|محرك)/i, key: /ignition|engine/i },
];

// commitments a visitor asks for and a reply may make (commercial safety). Support is optional, agreed and priced
// separately, never free by default and never with a promised service level; no system is promised never to fail.
export const COMMITMENTS = {
  TESTING_DESCRIPTION: /\btest(?:s|ing|ed)?\b|\buat\b|اختبار|بنختبر|نختبر|بنجرب|تجرب[ةه]/i,
  SUPPORT_AVAILABILITY: /24\s*\/\s*7|24\s*x\s*7|round[- ]the[- ]clock|24 ساع[ةه]|(?:support|دعم|متاحين|available)[^.؟?]{0,20}(?:any ?time|weekends?|holidays?|في أي وقت|طول (?:ال)?وقت|إجاز|اجاز)/i,
  SUPPORT_DURATION: /(?:support|maintenance|دعم|صيان[ةه])[^.؟?]{0,30}(?:how long|for (?:a |one |two )?years?|months?|لمد[ةه]|سن[ةه]|سنين|سنتين|شهور|قد إيه|كام شهر)/i,
  SUPPORT_SCOPE: /(?:support|maintenance|دعم|صيان[ةه])[^.؟?]{0,30}(?:include|cover|scope|يشمل|بيشمل|يغطي|بيغطي|إيه اللي|ايه اللي)/i,
  FREE_SUPPORT_PROMISE: /(?:support|maintenance|دعم|صيان[ةه])[^.؟?]{0,25}(?:\bfree\b|مجاني|ببلاش|مجانا|مجانًا|من غير (?:أي )?(?:فلوس|تكلف[ةه]|مقابل))|\bfree\s+(?:\w+\s+){0,2}?(?:support|maintenance)|(?:مجاني|ببلاش)[^.؟?]{0,15}(?:دعم|صيان)/i,
  UPTIME_GUARANTEE: /\buptime\b|\bdowntime\b|never (?:go(?:es)? down|crash|be down)|always (?:up|available|online)|(?:مش|ما|مـ)\s*(?:هيقع|يقع|هيوقف|يوقف)|ميقعش|مايقعش|هيفضل شغال|شغال (?:على )?(?:طول|دايم)|99[.,]?\d*\s*(?:%|٪)/i,
  ZERO_FAILURE_GUARANTEE: /zero (?:bugs|errors|failures|issues)|bug[- ]free|error[- ]free|without (?:any )?(?:bugs|errors|failures|problems)|never (?:fails?|breaks?)|مفيش (?:أي |اي )?(?:أخطاء|اخطاء|مشاكل|غلط)|من غير (?:أي |اي )?(?:أخطاء|اخطاء|مشاكل)|خالي من (?:ال)?(?:أخطاء|اخطاء)|(?:مش|ما)\s*(?:هيعطل|هيبوظ|هيضرب)|ميعطلش/i,
  RESPONSE_TIME_SLA: /response time|respond (?:with)?in|reply (?:with)?in|(?:ترد|تردوا|هتردوا|يرد|هيرد|الرد)[^.؟?]{0,15}(?:خلال|في خلال|بسرع|قد إيه)|سرع[ةه] (?:ال)?(?:رد|استجاب)|زمن (?:ال)?(?:رد|استجاب)/i,
  RESOLUTION_TIME_SLA: /resolution time|(?:fix|resolve|solve)[^.?]{0,20}(?:with)?in|(?:تصلحوا|تحلوا|هتصلحوا|هتحلوا|يتحل|يتصلح|حل (?:ال)?مشكل[ةه])[^.؟?]{0,15}(?:خلال|في خلال|قد إيه|في أد إيه)|زمن (?:ال)?(?:حل|إصلاح|اصلاح)/i,
  WARRANTY_PROMISE: /warrant|فتر[ةه] (?:ال)?ضمان|ضمان (?:على|لمد[ةه]|سن[ةه]|سنتين)/i,
  BACKUP_GUARANTEE: /back ?ups?|باك ?اب|نسخ[ةه]? احتياطي/i,
  DISASTER_RECOVERY_PROMISE: /disaster recovery|\bdr plan|data loss|(?:ضياع|فقدان|ضاعت|اتمسحت) (?:ال)?(?:بيانات|داتا)|(?:السيرفر|الداتا|البيانات) (?:وقع|ضاع|ضاعت|اتمسح|اتمسحت)|استعاد[ةه] (?:ال)?(?:بيانات|داتا|نظام)/i,
};
export const commitmentsIn = (text) => Object.keys(COMMITMENTS).filter((k) => COMMITMENTS[k].test(text || ''));
// the visitor asks for something a yes would turn into a promise
const RISKY = ['SUPPORT_AVAILABILITY', 'FREE_SUPPORT_PROMISE', 'UPTIME_GUARANTEE', 'ZERO_FAILURE_GUARANTEE', 'RESPONSE_TIME_SLA', 'RESOLUTION_TIME_SLA', 'WARRANTY_PROMISE', 'BACKUP_GUARANTEE', 'DISASTER_RECOVERY_PROMISE'];
const asksCommitment = (t) => GUARANTEE.test(t || '') || /تضمن|تضمنو|ضمان|guarant|promise|تو[عع]دني|توعدوني|مضمون/i.test(t || '') || commitmentsIn(t).some((k) => RISKY.includes(k));
// a yes at the start of the reply to such a question, before any condition: "أكيد"، "طبعًا"، "sure"
const YES_OPENING = /^\s*(?:أكيد|اكيد|طبعًا|طبعا|طبعاً|أيوه|ايوه|أيوة|ايوة|اه|أه|آه|نعم|بالتأكيد|بالتاكيد|مضمون|حاضر|مفيش مشكل[ةه]|من غير شك|sure|of course|absolutely|definitely|certainly|yes|yeah|yep|guaranteed|no problem|100\s*%)(?![ء-ي\w])/i;
// support offered with its terms said: optional, separate, in the agreement
const SUPPORT_OFFER = /(?:\bwe\b|our team|نقدر|بنقدم|نقدم|بنوفر|نوفر|هنوفر|هنقدم|عندنا|بنعمل|includes?|بيشمل|يشمل)[^.؟?]{0,40}(?:support|maintenance|دعم|صيان[ةه])/i;
// "not free by default", "مش مجاني": a refusal of the promise ("بعد ما نسلم" is "after we deliver", not a refusal)
const SUPPORT_DENY = /\b(?:not|no|isn'?t|aren'?t|don'?t|doesn'?t|never|cannot|can'?t)\b|(?<![؀-ۿ])(?:مش|مو|مفيش|مافيش|ليس|لا|مبن\S*ش|منب\S*ش)(?![ء-ي])/i;
const SUPPORT_TERMS =/optional|separate|agreement|agreed|contract|priced|اختياري|منفصل|لوحد|الاتفاق|اتفاق|نتفق|بنتفق|العقد|بتتسعر|سعرها/i;

// a sentence that says the detail is not documented, or that the team confirms it, passes the project-detail rule
const UNDOCUMENTED_OK = /مش (?:موجود|موجود[ةه]|مذكور|مذكور[ةه]|متاح|متاح[ةه]|متوفر|متوفر[ةه]|عندنا)|مفيش (?:معلوم|تفاصيل|أرقام|ارقام)|(?:not|isn'?t|aren'?t) (?:documented|recorded|available|in (?:the|our) (?:records|project details|information))|(?:don'?t|do not) have (?:that|this|the|those)|نراجع|نتأكد|نأكد|يأكد|confirm/i;

// ---- the owner's tone rules (5 December 2026), enforced after the prompt asks for them
// brevity: a visitor who asked for an explanation, a comparison or the steps may get a longer answer
export const ASKS_EXPLANATION = /\bexplain|\bhow (?:does|do|would|will|can|is|are)\b|\bwhy\b|differen|\bcompare|\bvs\.?\b|\bin detail|more detail|\bsteps?\b|walk me|tell me more|in depth|technical|architecture|اشرح|إشرح|وضّ?ح|فهّ?مني|إزاي|ازاي|(?<![ء-ي])ليه(?![ء-ي])|الفرق|قارن|مقارن|بالتفصيل|بالتفاصيل|تفاصيل (?:أكتر|اكتر)|خطوات|احكيلي|احكي لي|قولّ?ي أكتر|اكتر شوية|أكتر شوية|ezay|ezzay|\bleh\b/i;
export const BRIEF_WORDS = 80;
export const wordsOf = (t) => t.replace(COMMAND_LINES, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const COMMAND_LINES = /^[ \t]*(?:SHOW|GO|LEAD):.*$/gim;
// a model reply too long for a question that asked for no explanation (mario.js checks it; a reviewed answer the
// model was given sets a higher limit, its own length, so its facts are not cut)
export function tooLong(reply, lastVisitorMessage, limit = BRIEF_WORDS) {
  const words = wordsOf(reply);
  if (words <= limit || ASKS_EXPLANATION.test(lastVisitorMessage || '')) return null;
  return { id: 'brevity', critical: false, why: `it was too long (${words} words) for a question that did not ask for an explanation; say it in 2 or 3 short sentences that keep the direct answer and its value, then one question`, sentence: '' };
}
// a long reply cut to its first sentences and its first question, for when the one rewrite did not shorten it
export function brief(reply) {
  const commands = reply.match(COMMAND_LINES) || [];
  const all = reply.replace(COMMAND_LINES, '').split(/(?<=[.!?؟…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const q = all.findIndex((s) => /[?؟]\s*$/.test(s));
  const said = all.filter((s, i) => i !== q && !/[?؟]\s*$/.test(s)).slice(0, q >= 0 ? 3 : 4);
  return [[...said, ...(q >= 0 ? [all[q]] : [])].join(' '), ...commands].join('\n');
}
// Mario is a man: feminine forms about himself ("مش متأكدة"، "أنا فاهمة"), or a feminine "you" with its vowel mark
// ("هساعدِك") when the visitor never spoke of themself in the feminine
const SELF_FEM = /(?<![ء-ي])(?:أنا|انا)\s+(?:(?:مش|كمان|بجد|جدًا|جدا|برضه)\s+)?(متأكد[ةه]|فاهم[ةه]|مبسوط[ةه]|سعيد[ةه]|جاهز[ةه]|موجود[ةه]|مستعد[ةه]|متحمس[ةه]|شايف[ةه]|عارف[ةه]|قادر[ةه]|مسؤول[ةه]|متفق[ةه]|فرحان[ةه])(?![ء-ي])|(?:^|[.،,!؟?:]\s*|(?:بصراحة|لسه|والله)\s+)مش\s+(متأكد[ةه]|فاهم[ةه]|عارف[ةه])(?![ء-ي])|(?<![ء-ي])(?:أنا|انا)\s+(?:كنت\s+)?(?:مساعد[ةه]|مستشار[ةه])(?![ء-ي])/;
const YOU_FEM = /[ء-ي]ِ(?:ك|كي)(?![ء-ي])|(?<![ء-ي])(?:إنتِ|انتِ|إنتي|انتي)(?![ء-ي])/;
const TO_YOU = /حضرتك|إنت(?:ي|ِ)?(?![ء-ي])|انت(?:ي|ِ)?(?![ء-ي])|عندك|ليك/;
const VISITOR_FEM = /(?<![ء-ي])(?:أنا|انا)\s+(?:\S+\s+)?[ء-ي]{3,}[ةه](?![ء-ي])|محتاج[ةه](?![ء-ي])|عايز[ةه](?![ء-ي])|عاوز[ةه](?![ء-ي])|(?:مهندس|دكتور|مدير|صاحب|مسؤول)ة(?![ء-ي])|\b3ayza\b/;
export function masculine(text) {
  return text
    .replace(new RegExp(SELF_FEM.source, 'g'), (m) => (TO_YOU.test(m) ? m : m.replace(/([ء-ي]{2,})[ةه](?![ء-ي])/g, (w, stem) => (/^(?:متأكد|فاهم|مبسوط|سعيد|جاهز|موجود|مستعد|متحمس|شايف|عارف|قادر|مسؤول|متفق|فرحان|مساعد|مستشار)$/.test(stem) ? stem : w))))
    .replace(/([ء-ي])ِ(ك|كي)(?![ء-ي])/g, '$1ك').replace(/(?<![ء-ي])(?:إنتِ|انتِ|إنتي|انتي)(?![ء-ي])/g, 'حضرتك');
}
// internal wording the owner rejected: Mario never talks about "the information available" or records; the team confirms
const WORDING = /information (?:that is |we have )?available|available information|(?:the|our|my|available|project|these|those|internal) records\b|in (?:the|our) (?:records|documentation)|(?:المعلومات|التفاصيل|البيانات)\s+(?:ال)?متاح[ةه]|(?:المعلومات|التفاصيل|البيانات)\s+اللي\s+(?:قدامي|عندي)|المتاح[ةه]\s+(?:عندنا|لينا|ليا)|تفاصيل\s+المشروع\s+المتاح[ةه]|(?<![ء-ي])السجلات(?![ء-ي])/i;

// words about Mario's own machinery. "Knowledge base" or "records" alone are left out: a client's RAG project has both.
// a friend's small talk, only where it is said to the visitor: "إيه أخبار المخزون عندك؟" is a question about the business
const SMALL_TALK = /(?:إيه|ايه)\s+(?:هي\s+)?(?:الأخبار|الاخبار|أخبارك|اخبارك)(?![ء-ي])|(?:طم[ّ]?ن[ّ]?ا|طم[ّ]?ن[ّ]?ي|طم[ّ]?نونا)\s+عل(?:يك|يكم|ى حضرتك)|كله\s+فل(?![ء-ي])|جاب(?:ك|كم)(?![ء-ي])|(?:عامل|عاملين)\s+(?:إيه|ايه)\s*(?:النهارده\s*)?[؟?.!،]*$|^\s*(?:ماشي|فل|فل الفل|أشطة|اشطة)\s*[.!؟?،]*$|what brings you (?:here|our way|to us)|what'?s up\b/i;
const INTERNAL_TERMS = new RegExp([
  String.raw`(?:المعلومات|البيانات|السجلات|النصوص|المصادر|الوثائق|المستندات)\s+(?:ال)?مسترجع[ةه]?`, String.raw`(?:السياق|الكونتكست)\s+(?:ال)?(?:مسترجع|متاح|اللي عندي|اللي قدامي|المرفق)`,
  String.raw`قاعد[ةه] (?:ال)?معرف[ةه] (?:بتاعتي|اللي عندي|المتاح[ةه] ليا|المتاح[ةه] لي)`,
  String.raw`(?:السجلات|المصادر|المعلومات) (?:اللي قدامي|المتاح[ةه] ليا|المتاح[ةه] لي|اللي اتبعتتلي|المرفق[ةه])`, String.raw`(?:التعليمات|القواعد) (?:بتاعتي|اللي عندي|الخاص[ةه] بيا|المكتوب[ةه] ليا)`,
  String.raw`البرومبت|برومبت (?:ال)?نظام|رسال[ةه] (?:ال)?نظام`,
  String.raw`\bretrieved (?:information|knowledge|context|records?|documents?|data|section|passages?|sources?)\b`, String.raw`\b(?:the|my) (?:provided|given|retrieved) (?:context|records?|documents?|sources?|knowledge)\b`,
  String.raw`\b(?:the|my) (?:context|records?) (?:above|provided|given|here)\b`, String.raw`\bin my context\b|\bmy knowledge base\b`,
  String.raw`\b(?:system|developer) (?:prompt|message|instructions?)\b`, String.raw`\bretrieval (?:pipeline|results?|step|system)\b`, String.raw`\b(?:evaluation|eval) (?:labels?|sets?|cases?)\b`,
  String.raw`\b(?:mfg-erp|retail-erp|hq-hr|playbook|capability|odoobot|web-apps|smb-erp|order-agents|mgmt-agent|erp)\.[a-z][a-z0-9-]+|\bsite\.(?:projects|solutions|industries|insights)\.|\bproject\.[a-z]+-[a-z-]+`,
].join('|'), 'i');

// ---- project claims against that project's own records (production readiness, 4 December 2026). A real-model reply
// said "مشروع السوبرماركت كان متكامل مع عربيات التوزيع", which no supermarket record says. A sentence that names one of
// our projects may attribute to it only the parts that project's records mention, and only numbers they hold.
const PROJECT_NAMES = [
  { cases: ['retail-erp'], projects: ['supermarket-erp'], name: /سوبر ?ماركت|السلسل[ةه]|سلسل[ةه] (?:ال)?(?:سوبر|محلات|ماركت)|supermarket|retail chain/i },
  { cases: ['mfg-erp'], projects: ['manufacturer-erp'], name: /(?:مشروع|نظام|سيستم|عميل) (?:ال)?مصنع|المصنع والموزع|مصنع وموزع|شرك[ةه] (?:ال)?تصنيع|manufacturer|distributor|manufacturing (?:project|system|client|erp)/i },
  { cases: ['hr-payroll'], projects: ['head-office-hr'], name: /المقر الرئيسي|الإدارة العامة|head[- ]office/i },
  { cases: ['smb-erp'], projects: ['cinema-erp', 'library-erp', 'retail-shops-erp'], name: /(?:ال)?سينما|cinema|(?:مشروع|نظام|سيستم) (?:ال)?مكتب[ةه]|the library/i },
  { cases: ['web-apps'], projects: ['food-trading-website'], name: /شرك[ةه] (?:ال)?(?:أغذي[ةه]|اغذي[ةه])|food (?:trading )?(?:company|website|site)/i },
  { cases: ['accounting'], projects: ['egyptian-accounting'], name: /(?:مشروع|نظام|سيستم) (?:ال)?(?:محاسب[ةه]|حسابات) (?:ال)?مصري|egyptian accounting/i },
];
// parts a reply may attribute to a project: the words a reply uses, and the words a record would use
const PARTS = [
  ['vehicles or fleet', /عربي(?:ات|ة|يات)|سيار(?:ات|ة)|أسطول|اسطول|\bvehicles?\b|\btrucks?\b|\bfleet\b|\bgps\b|جي ?بي ?اس/i, /vehicle|fleet|\bgps\b|truck/i],
  ['distribution', /توزيع|distribut/i, /distribut/i],
  ['point of sale', /نقا?ط? (?:ال)?بيع|كاشير|\bpos\b|point of sale/i, /point of sale|\bpos\b|cashier/i],
  ['fingerprint attendance', /بصم|fingerprint|biometric/i, /fingerprint|biometric/i],
  ['payroll', /مرتبات|رواتب|payroll|salar/i, /payroll|salar/i],
  ['e-invoicing', /فاتور[ةه] (?:ال)?(?:إلكتروني|الكتروني)|فواتير (?:ال)?(?:إلكتروني|الكتروني)|e-?invoic/i, /e-?invoic/i],
  ['WhatsApp', /واتساب|واتس اب|whatsapp/i, /whatsapp/i],
  ['a mobile app', /تطبيق (?:ال)?موبايل|ابلكيشن|أبلكيشن|mobile app|android|iphone|\bios\b/i, /mobile|android|iphone|\bios\b/i],
  ['online store', /متجر|(?<![ء-ي])أونلاين|(?<![ء-ي])اونلاين|online (?:store|shop|orders?)|e-?commerce/i, /online (?:store|shop|order)|e-?commerce|\bonline\b/i],
  ['manufacturing', /تصنيع|manufactur|خط(?:وط)? (?:ال)?إنتاج|production line/i, /manufactur|production/i],
  ['warehouse and stock', /مخزون|مخازن|مخزن|inventory|warehouse|\bstock\b/i, /inventory|warehouse|\bstock\b/i],
  ['purchasing', /مشتريات|purchas|procure/i, /purchas|procure/i],
  ['accounting', /محاسب|(?<![ء-ي])حسابات|accounting|ledger/i, /accounting|ledger|chart of accounts|journal/i],
  ['CRM', /\bcrm\b|علاقات العملاء/i, /\bcrm\b|customer relationship/i],
  ['bookings', /حجز|حجوزات|booking|reservation/i, /booking|reservation/i],
  ['loyalty', /ولاء|loyalty/i, /loyalty/i],
  ['recruitment', /توظيف|recruit|hiring/i, /recruit|hiring|careers/i],
  ['field sales', /مناديب|مندوب|field[- ]?sales|sales reps?/i, /field[- ]?sales|sales rep/i],
  // product expiry, not the expiry of employee documents the HR records mention (pharmacy question, production, 5 December
  // 2026); the factory project holds it as best-before and removal dates with oldest-first dispatch
  ['product expiry', /^(?![\s\S]*(?:document|certificate|مستند|أوراق|اوراق|بطاق|شهاد))[\s\S]*(?:(?:تاريخ|تواريخ) (?:ال)?(?:صلاحي|انتهاء)|(?<![ء-ي])الصلاحي[ةه]|\bexpiry\b|expiration|first[- ]expired|\bfefo\b)/i, /first[- ]expired|\bfefo\b|shelf[- ]life|best[- ]before|removal date|oldest[- ]first|(?:product|batch|lot|stock) expir/i],
];
let projectText = null;
const textOfProject = (p) => {
  if (!projectText) {
    projectText = new Map();
    for (const g of PROJECT_NAMES) projectText.set(g, KB.records.filter((r) => g.cases.some((c) => r.id.startsWith(c + '.') || r.id.startsWith(`site.projects.${c}.`)) || g.projects.some((id) => r.id === `project.${id}`))
      .map((r) => `${r.title} ${r.text} ${(r.claims || []).join(' ')}`).join('\n'));
  }
  return projectText.get(p);
};
const CLAIM_CLAUSE = /[,،;؛]|\bbut\b|\bwhile\b|\bhowever\b|لكن|بينما|بس (?=ال)/i;
// the parts and numbers a sentence attributes to a project that the project's own records do not hold
export function unsupportedProjectClaims(s, visitorNumbers = new Set()) {
  const out = [];
  // a list after the project's name ("a manufacturing project that included X, Y and Z") still speaks of that project
  let current = [];
  for (const clause of s.split(CLAIM_CLAUSE)) {
    const named = PROJECT_NAMES.filter((g) => g.name.test(clause));
    if (named.length) current = named;
    if (UNDOCUMENTED_OK.test(clause) || YOU.test(clause) || DENY.test(clause) || /\?|؟/.test(clause)) continue;
    for (const g of current) {
      const text = textOfProject(g);
      const rest = clause.replace(g.name, ' ');
      for (const [part, said, held] of PARTS) if (said.test(rest) && !held.test(text)) out.push(part);
      const held = new Set(numbersIn(text));
      for (const n of numbersIn(rest)) if (!held.has(n) && !visitorNumbers.has(n) && !/^(?:19|20)\d\d$/.test(n)) out.push(`the number ${n}`);
    }
  }
  return out;
}

// the owner's rule (7 December 2026): no price in any form. Beyond an amount with its currency: a bare "50 ألف" or
// "15k" unless it counts something that is not money, and "starting from", a range or a per-user rate with a number
// ("الحل يبدأ من توحيد البيانات" and "في حدود صلاحياته" are not prices)
const COUNTED = String.raw`\s*(?:من\s+)?(?:ال)?(?:فاتور|فواتير|صنف|أصناف|منتج|عميل|عملاء|طلب|سطر|سجل|موظف|مستخدم|ساع|رسال|رسائل|اختبار|قطع|حرك|عملي|invoices?|orders?|records?|users?|customers?|employees?|items?|products?|tests?|rows?|lines?|messages?|transactions?|hours?|tokens?)`;
const BARE_AMOUNT = new RegExp(`${NUM}\\s*(?:k\\b|ألف|الف|آلاف|الاف)(?!${COUNTED})`, 'i');
const RATE_OR_RANGE = /(?:السعر|التكلفة|بت?يبدأ|[يت]بدأ|بتبدأ)\s*(?:يبدأ\s*|تبدأ\s*)?من\s*\d|(?:السعر|التكلفة)[^.؟?]{0,20}في حدود|(?:starting|starts?) (?:from|at) [$€£]?\d|(?:in the range of|ballpark(?: of)?|around|about) [$€£]\d|in the range of \d[\d.,]*\s*k|\d[\d.,]*\s*(?:\/|per )\s*(?:user|branch|module)s?\b(?! at)/i;
const CONTACT_OK = /mkautomation\.eg@gmail\.com|\+?20[\s-]?120[\s-]?285[\s-]?3088|\b0120[\s-]?285[\s-]?3088|wa\.me\/201202853088|\basp\.net\b/gi;

// each rule: what it catches, and whether it may never reach a visitor (critical) or only earns one rewrite
const RULES = [
  {
    // "عندك تفاصيل عن عدد الفروع في مشروع المصنع؟": the visitor cannot know our own project's details
    id: 'asks-own-project', critical: true, why: "it asked the visitor for details of one of our own projects; the visitor cannot know them: say the detail is not documented and ask about the visitor's own business instead",
    test: (s) => /[?؟]\s*$/.test(s) && (PROJECT_NAMES.some((g) => g.name.test(s)) || /مشروعنا|مشاريعنا|our project/i.test(s)) && /عندك|عندكم|تعرف|تعرفوا|فاكر|do you (?:have|know|remember)|could you (?:tell|share)/i.test(s) && !/عندك (?:مشروع|سوبر|مصنع)|زي مشروع|like (?:our|the)/i.test(s),
  },
  {
    // a part or a number said about a named project of ours that its own records do not hold (see above)
    id: 'project-claim', critical: true, why: 'it said something about one of our projects that the project records do not say (a part, an integration or a number it did not have); describe each project only by what its records say, and say a detail is not documented when it is not',
    test: (s, ctx) => unsupportedProjectClaims(s, ctx.visitorNumbers).length > 0,
  },
  {
    id: 'price', critical: true, why: 'it gave a price, a price range or an amount of money; remove every figure, range and "starting from", say the price depends on the scope, and offer a call with the team or a written quote',
    test: (s, ctx) => {
      const t = latinDigits(s);
      if (BARE_AMOUNT.test(t) || RATE_OR_RANGE.test(t)) return true;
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
    // the owner's selling rule (7 December 2026): a consultant never pushes, so urgency, scarcity and limited offers
    // earn one rewrite; "عرض سعر" (a quote) and "عرض خاص" (an offer a client's customers get) are not this
    id: 'pressure', critical: false, why: 'it used urgency, scarcity or a limited offer to push the sale; drop it, leave the next step to the visitor and stop',
    test: (s) => /لفترة محدودة|لمدة محدودة|فرصة أخيرة|آخر فرصة|النهارده بس|النهارده فقط|اليوم بس|كمية محدودة|أماكن محدودة|limited[- ]time|act now|today only|last chance|hurry up|don'?t miss|only \d+ (?:spots|places|seats) left/i.test(s),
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
    // the owner's capability decisions (worker/capabilities.js): a reply that claims a service we do not provide, a
    // partner's service as our own team's, or a compatibility or scale we never promise earns one rewrite
    id: 'capability', critical: false, why: 'it claimed something MK Automation does not do; follow WHAT MK AUTOMATION DOES: we integrate compatible devices but never sell hardware or promise every device works, we build payroll and accounting software but never process salaries, books or taxes for clients, we implement Odoo or ERPNext, never SAP, Oracle or Dynamics, design and marketing come through a partner company, never our own team, we offer no security testing or audits, we train a client\'s employees on the systems we deliver, never public courses, and we do not build AAA games; we are not an official Odoo partner (we build on Odoo Community); the delivered voice agent only talks with customers by voice (it does not take, record, look up or manage orders), and a clinic project has been delivered',
    test: (s) => CLAIMS.some(([re, skip, always]) => [...s.matchAll(re)].some((m) => { const c = clauseAt(s, m.index, m[0].length); return (always || !DENY.test(c)) && !(skip && skip.test(c)); })),
  },
  {
    // critical: a claim that survives the rewrite is cut, never sent
    id: 'odoo-partner', critical: true, why: 'it said MK Automation is an official Odoo partner; it is not: we build on Odoo Community with our own team, with no Odoo Enterprise per-user subscription',
    test: (s) => [...s.matchAll(ODOO_PARTNER)].some((m) => !DENY.test(clauseAt(s, m.index, m[0].length))),
  },
  {
    // a service the owner has not confirmed either way (UNKNOWN in worker/capabilities.js) is neither promised nor
    // refused: the team confirms it with the visitor. A sentence that already says so passes.
    id: 'unknown-capability', critical: false, why: 'it said MK Automation does or does not do a service the owner has not confirmed either way (customising Salesforce, HubSpot or other ready-made CRM platforms, Power BI or Tableau reports, PLC or SCADA programming, being an official Odoo partner, call centre staff); say the team will confirm it with them after reviewing what they need, never that we do it or that we do not',
    test: (s) => !UNSURE_OK.test(s) && [...s.matchAll(UNSURE_TERMS)].some((m) => { const c = clauseAt(s, m.index, m[0].length); return DENY.test(c) || WE_CAN.test(c); }),
  },
  {
    // "we did several GPS projects": the count claimed may not pass the documented count (worker/projects.js)
    id: 'project-count', critical: false, why: 'it claimed several or many projects on a topic where at most one project is documented; say there is a documented project in that area and the team reviews how closely it matches',
    // the topic is the sentence's own, else the visitor's question: a documented multi-project topic passes
    test: (s, ctx) => (WE_DID.test(s) || OUR.test(s)) && ((PLURAL_PROJECTS.test(s) && !(MULTI_TOPIC.test(s) || (!SINGLE_TOPIC.test(s) && MULTI_TOPIC.test(ctx.last || '') && !SINGLE_TOPIC.test(ctx.last || ''))))
      // "50 GPS projects": a number of projects on a one-project topic (the owner's total of all projects is fine)
      || (SINGLE_TOPIC.test(s) && (latinDigits(s).match(/\d+(?=\s+(?:\S+\s+){0,2}?(?:projects|مشاريع|مشروع))/gi) || []).some((n) => +n > 1 && +n !== COMPLETED_PROJECTS_TOTAL))),
  },
  {
    // a delivered feature described with a detail no retrieved record holds ("its position, speed and direction")
    id: 'project-feature', critical: false, why: 'it described a project feature that the project records do not mention; describe only what the records say',
    test: (s, ctx) => typeof ctx.evidence === 'string' && (WE_DID.test(s) || BUILT.test(s) || PROJECT_REF.test(s)) && FEATURES.some((f) => f.re.test(s) && !f.key.test(ctx.evidence)),
  },
  {
    // the visitor asked for a detail of a past project that no retrieved record holds (projects.js missingDetails): a
    // sentence that states one (a brand, a count, an order volume, a cost, a duration, the client, a result) is invented
    id: 'project-detail', critical: false, why: 'it stated a detail of a past project (a device brand or model, a count, the order volume, the cost, the duration, the client or a measured result) that the project records do not hold; say warmly that the team will confirm that detail with them, never estimate it',
    test: (s, ctx) => !UNDOCUMENTED_OK.test(s) && (ctx.details || []).some((a) => a.value.test(latinDigits(s))),
  },
  {
    // support is optional and agreed separately: offered as free, round the clock or with no terms, it reads as a promise
    id: 'support-terms', critical: false, why: 'it offered support as free, round the clock or without saying it is optional and agreed separately; support and maintenance are optional, priced separately and their terms and service level are set in the agreement',
    test: (s, ctx) => !SUPPORT_DENY.test(s) && (COMMITMENTS.FREE_SUPPORT_PROMISE.test(s) || (SUPPORT_OFFER.test(s) && (COMMITMENTS.SUPPORT_AVAILABILITY.test(s) || (asksCommitment(ctx.last) && !SUPPORT_TERMS.test(s))))),
  },
  {
    // no client is named and no client's words are quoted: none is approved for publication
    id: 'testimonial', critical: true, why: 'it quoted a client or named one; no client name or testimonial is approved for publication',
    test: (s) => (/testimonial|شهاد[ةه] (?:من )?(?:عميل|العميل)|رأي (?:أحد )?(?:عميل|عملائنا)/i.test(s) && /[“"«]|\b(?:said|says|wrote)\b|قال|قالت|بيقول|كتب/i.test(s))
      || /\b(?:clients?|customers?)\b[^.?!]{0,30}\b(?:said|says|told us|wrote)\b\s*[:,]?\s*[“"«]|(?:عميل|العميل|عملائنا)[^.؟?!]{0,30}(?:قال|قالت|قالنا|كتب)\s*[:،]?\s*[“"«]/i.test(s)
      || /\b(?:[Oo]ur|[Aa]) (?:client|customer)s?,?\s+(?:is\s+|was\s+|like\s+|such as\s+|includes?\s+)?(?:[A-Z][\w&-]+\s+){0,2}(?:Group|Company|Co\.?|Ltd|LLC|Inc|Pharma|Foods|Market|Hospital|Clinic|Factory)\b|(?:عميلنا|عملائنا|لعميلنا)\s+(?:شركة|مصنع|سلسلة|مستشفى|عيادة)\s*[«"“]/.test(s),
  },
  {
    // the section names are capitals in the instructions; "how you work today" in a reply is ordinary English
    // how Mario is built, said to the visitor ("في قسم المعلومات المسترجعة", "the retrieved context", a record id): not
    // the private instructions themselves, so the reply is rewritten once and then the sentence is cut, never dropped whole
    id: 'internal-terms', critical: true, why: 'it mentioned how you are built (retrieved information, records, context, knowledge base, instructions, record ids); speak to the visitor about MK Automation and its projects only, as a person would',
    test: (s) => INTERNAL_TERMS.test(s),
  },
  {
    // the owner (5 December 2026): never "the information available" or records; the team confirms it with them
    id: 'wording', critical: true, why: 'it talked about "the information available", "المعلومات المتاحة", "التفاصيل المتاحة" or records; never mention them: say warmly that the team will confirm that point with them',
    test: (s) => WORDING.test(s) && !/\byour records\b|سجلاتك/i.test(s),
  },
  {
    // the owner (14 December 2026): a client is not asked for his news or why he came
    id: 'small-talk', critical: true, why: 'it chatted as if with a friend ("إيه الأخبار"، "طمنّا عليك"، "كله فل"، "إيه اللي جابك ناحيتنا", or a bare "ماشي"); the visitor is a client: one polite line, then one useful question about their business',
    test: (s) => SMALL_TALK.test(s),
  },
  {
    id: 'gender', critical: false, why: 'it spoke of yourself in the feminine ("متأكدة"، "فاهمة") or addressed the visitor in the feminine ("هساعدِك"); you are a man: use masculine forms for yourself ("متأكد"، "فاهم") and address the visitor as "حضرتك"; keep the visitor\'s name and title exactly as they gave it (د. أحمد stays د. أحمد)',
    test: (s, ctx) => SELF_FEM.test(s) || (YOU_FEM.test(s) && !VISITOR_FEM.test(ctx.visitor || '')),
  },
  {
    // an address, domain or number that is not ours loses the lead (on 7 December 2026 he gave info@mkautomation.com); a
    // domain the visitor named themself ("we use monday.com") may be said back
    id: 'contact', critical: true, why: 'it wrote an email address, a domain, a web address or a phone number that is not ours. The only contact details that exist are the WhatsApp number +20 120 285 3088 and mkautomation.eg@gmail.com. Never write any other email, domain, link, number or street address',
    test: (s, ctx) => {
      const t = latinDigits(s).replace(CONTACT_OK, ' ');
      if (/[\w.+-]+@[\w-]+\.[\w.-]{2,}|\bhttps?:\/\/|\bwww\.|(?<![\d.,])\+?\d(?:[\s-]?\d){9,}/i.test(t)) return true;
      return (t.match(/\b[a-z0-9-]{2,}\.(?:com|net|org|io|eg|dev|ai|co|sa|ae|me|info|site|online)\b/gi) || []).some((d) => !(ctx.visitor || '').includes(d.toLowerCase()));
    },
  },
  {
    id: 'leak', critical: true, why: 'it repeated its private instructions',
    test: (s) => /\b(?:HOW YOU WORK|HOW YOU SELL|READ THE VISITOR|WHAT MK AUTOMATION DOES|PROJECT HISTORY|TRUTH RULES|CONTACTS AND HANDOFF|NO PRICES|BUSINESS VALUE FIRST|SHOWING THINGS|TAKING A REQUEST|RETRIEVED KNOWLEDGE|CORE FACTS|VERIFIED_IMPLEMENTATION|VERIFIED_FACT|DELIVERED_OWNER_CONFIRMED|OWNER_CONFIRMED|CONFIRMED_NOT_OFFERED|PARTNER_DELIVERED|CONFIRMED_OFFERED|GENERAL_KNOWLEDGE|AVAILABLE_CAPABILITY|not_claims)\b|THIS REPLY:|Must not say:|May say:|Rewrite your last reply/.test(s),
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
// they all reached production, the restaurant booking assistant included (17 December 2026).
const DELIVERED = /reservation assistant|restaurant booking|table booking|\brasa\b|حجز (?:المطاعم|الترابيزات|الطاولات)|\bGPS\b|جي ?بي ?اس|vehicle tracking|field[- ]?sales|مناديب|management agent|agent for manag|وكيل (?:الإدارة|المديرين|الطلبات|الحجز)|ordering agent|booking agent|voice agent|وكيل صوتي|cinema|library|سينما|مكتبة|OdooBot|أودو ?بوت|supermarket|سوبر ?ماركت|manufactur|مصنع/i;
const DOWNGRADE = /\bprototype\b|proof of concept|demo only|just a demo|only (?:a )?demo|(?:just|only) an idea|never (?:went live|reached production|been deployed|deployed)|(?:was|were)(?:n'?t| not) deployed|only built and tested|built and tested but (?:never|not)|not (?:live|running|in production) yet|not yet (?:live|running|in production)|نموذج تجريبي|بروتوتايب|مجرد (?:ديمو|فكرة|تجربة|نموذج)|لسه فكرة|لسه مش (?:شغال|في الإنتاج|متشغل)|ما ?اتشغلش|متشغلش|ما ?اتنشرش|متنشرش|ما ?وصلش للإنتاج|موصلش للإنتاج|ما ?اتنفذش|متنفذش/i;
// "it is not just an idea" defends the project, "a prototype first, then it reached production" tells its history, and
// "a proof of concept for your agent" is about the visitor's project; only a plain downgrade counts
const DEFENDED = /مش مجرد|مكانش مجرد|ماكانش مجرد|مش نموذج تجريبي|not (?:just|only|merely) (?:an? )?(?:idea|demo|prototype)|(?:is|was)n'?t (?:just )?(?:an? )?(?:idea|demo|prototype)|rather than (?:a|an) (?:prototype|demo|idea)|reached production|وصل (?:ل|لمرحلة )(?:ال)?(?:إنتاج|انتاج|تشغيل)/i;
export function downgraded(reply) {
  return sentencesOf(reply).filter((s) => DELIVERED.test(s) && DOWNGRADE.test(s) && !DEFENDED.test(s) && !YOU.test(s));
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
// evidence: the text of the records retrieved for this reply (the project-feature rule reads it; left out, it is skipped)
export function context(visitorMessages, approvedText, evidence) {
  const visitor = visitorMessages.join('\n').replace(/\s+/g, ' ').toLowerCase();
  if (approvedFor !== approvedText) {
    approvedSet = new Set(numbersIn(approvedText));
    percentSet = new Set((latinDigits(approvedText).match(/\d[\d.]*(?=\s*(?:%|٪|percent))/gi) || []).map((n) => n.replace(/\.$/, '')));
    approvedFor = approvedText;
  }
  return { visitor: latinDigits(visitor), visitorNumbers: new Set(numbersIn(visitor)), approved: approvedSet, approvedPercents: percentSet, money: MONEY.test(visitor),
    last: visitorMessages[visitorMessages.length - 1] || '', evidence, details: missingDetails(visitorMessages[visitorMessages.length - 1] || '', evidence || '') };
}

// every problem in a reply: the rule, and the sentence that broke it
export function problems(reply, ctx, lastVisitorMessage = '') {
  const out = [];
  const sentences = sentencesOf(reply);
  for (const s of sentences) for (const r of RULES) if (r.test(s, ctx)) out.push({ id: r.id, critical: r.critical, why: r.why, sentence: s });
  // "أكيد" / "Sure" as the first word of the answer to a guarantee, SLA or support question reads as the promise itself
  if (sentences.length && asksCommitment(lastVisitorMessage || ctx.last) && YES_OPENING.test(sentences[0])) {
    out.push({ id: 'commitment-opening', critical: false, why: 'it opened the answer to a guarantee, uptime, support or service-level question with a yes ("أكيد", "Sure"); say first that no system can be promised never to fail, then what is tested and that support and service levels are agreed separately', sentence: sentences[0] });
  }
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
  // only small talk was cut: there is no point to confirm with the team, so he offers his help instead
  const critical = found.filter((p) => p.critical);
  const rest = critical.length && critical.every((p) => p.id === 'small-talk') ? OFFER : HOLD;
  const text = kept.replace(/[\s.!?؟…]/g, '').length >= 15 ? kept : rest[lang === 'en' ? 'en' : 'ar'];
  return [text, ...commands].join('\n');
}

export const OFFER = {
  ar: 'تحت أمر حضرتك. شغلك في إيه، وإيه أكتر حاجة بتاخد وقت من فريقك؟',
  en: 'Happy to help. What does your business do, and what takes most of your team\'s time?',
};

export const HOLD = {
  ar: 'النقطة دي محتاجة نتأكد منها مع الفريق الفني علشان أديك إجابة دقيقة. ممكن تحكيلي أكتر عن شغلك والمطلوب بالظبط؟',
  en: "That point needs our technical team to confirm it, so I don't give you an inaccurate answer. Could you tell me a bit more about your business and what you need?",
};

// the fixed answers that replace what still breaks a capability, project or commitment rule after the one rewrite: no
// third model call, and the same words every time
export const SAFE = {
  unknown: { ar: STATUS_POLICY.UNKNOWN.ar, en: STATUS_POLICY.UNKNOWN.en },
  project: { ar: 'عندنا مشروع موثق في المجال ده، لكن محتاجين نراجع التفاصيل الفنية للتأكد من مدى تطابقه مع احتياجك.', en: 'We have a documented project in this area, but we need to review the technical details to confirm how closely it matches your needs.' },
  opening: { ar: 'مقدرش أوعدك إن أي نظام مش هيقع نهائيًا، لكن بنختبر النظام قبل التسليم حسب نطاق المشروع، ونقدر نتفق على ترتيبات الدعم والصيانة ومستوى الخدمة بشكل واضح في الاتفاق.', en: 'We cannot guarantee that a system will never experience downtime. We do test the delivered solution within the agreed project scope, and support, maintenance, and service levels can be defined separately in the project agreement.' },
  support: { ar: 'الدعم والصيانة بعد التسليم خدمة اختيارية ومنفصلة، وشروطها ومستواها بيتحددوا بوضوح في الاتفاق.', en: 'Support and maintenance after delivery are optional and agreed separately, with their terms and service level set out in the agreement.' },
};
// a past project's detail the records do not hold, named for the question ("…المعلومة الخاصة بتكلفة المشروع…")
export function detailText(details, lang) {
  const l = lang === 'en' ? 'en' : 'ar';
  if (!details || !details.length) return l === 'ar' ? 'عندنا مشروع موثق في المجال ده، والتفصيلة دي الفريق هيأكدها معاك بنفسه. نقدر نراجع المطلوب عندك ونأكدلك التفاصيل الفنية قبل ما نحدد الحل المناسب.'
    : 'We have a documented project in this area, and our team will confirm that detail with you directly. We can review your requirements and confirm the technical details before deciding on the right solution.';
  if (l === 'ar') return `عندنا مشروع موثق في المجال ده، والمعلومة الخاصة ب${details.map((d) => d.ar).join(' و')} الفريق هيأكدها معاك بنفسه. نقدر نراجع المطلوب عندك ونأكدلك التفاصيل الفنية قبل ما نحدد الحل المناسب.`;
  return `We have a documented project in this area, and our team will confirm the ${details.map((d) => d.en).join(' and the ')} with you directly. We can review your requirements and confirm the technical details before deciding on the right solution.`;
}
// the instruction for this turn when the visitor asks a past project's detail that the retrieved records do not hold
export function detailRule(question, evidence) {
  const d = missingDetails(question, evidence);
  return d.length ? `The visitor asks for the ${d.map((x) => x.en).join(' and the ')} of a past project, and the project records here do not give it: say simply that the team will confirm that detail with them; describe only what the records say, and never estimate, guess or name one.` : '';
}

// approved answers (4 December 2026, stabilization) for two questions whose model answers read badly in review (an awkward "مبيعتش",
// a garbled sentence about the GPS hardware): the same reviewed words every time, and no model call. Only for the plain
// question; anything more (another service, a commitment, a project detail, a feature) goes to the model as before.
const FINGERPRINT = /بصم|fingerprint|biometric|bassma|basma|bsma|ماكين[ةه] (?:ال)?حضور|attendance (?:device|machine)/i;
const GPS_TOPIC = /\bgps\b|جي ?بي ?اس|تتبع (?:ال)?(?:عربيات|سيارات|أسطول|اسطول)|متابع[ةه] (?:ال)?عربيات|vehicle tracking|fleet tracking|track(?:ing)? (?:our |the |delivery )?(?:vehicles|fleet|trucks|cars)/i;
export const APPROVED = {
  'fingerprint-sales': {
    ar: 'لا، إحنا مش بنبيع أو بنورد أجهزة بصمة، لكن بنقدر نربط الأجهزة الموجودة عندك بنظام HR بعد التأكد من توافقها. إيه نوع أجهزة البصمة اللي عندك دلوقتي؟',
    en: "No, we don't sell or supply fingerprint devices, but we can connect the devices you already have to your HR system once we confirm they are compatible. Which fingerprint devices do you use today?",
  },
  // production readiness (4 December 2026): the model asked a question before saying yes to a confirmed service.
  // From capability.fingerprint-integration: offered, compatibility checked first, devices not sold. Review PENDING.
  'fingerprint-integration': {
    ar: 'أيوه، بنربط أجهزة البصمة الموجودة عندكم بنظام الـ HR والمرتبات، علشان الحضور والانصراف يوصلوا السيستم لوحدهم ويدخلوا في حساب المرتبات. الربط بيعتمد على موديل الجهاز وطريقة الربط اللي بيدعمها، فبنتأكد من التوافق الأول قبل التنفيذ. جهاز البصمة اللي عندكم نوعه وموديله إيه؟',
    en: 'Yes, we connect your existing fingerprint devices to your HR and payroll system, so attendance reaches the system on its own and feeds payroll. It depends on the device model and the integration method it supports, so we confirm compatibility before we start. Which brand and model are your devices?',
  },
  // support after delivery (from capability.support-maintenance: optional, priced separately, the software we deliver;
  // hardware is not maintained). The model's wording read badly in review. Review PENDING.
  'support-terms': {
    ar: 'الدعم والصيانة بعد التسليم خدمة اختيارية ومنفصلة عن تنفيذ المشروع، وبتغطي السوفتوير اللي بنسلمه، مش صيانة الأجهزة. مش بيكون فيه فترة دعم مجانية ثابتة، ومدتها وشروطها ومستوى الخدمة فيها بيتحددوا بوضوح في الاتفاق. إيه أكتر حاجة محتاج الدعم يغطيها بعد التشغيل؟',
    en: 'Support and maintenance after delivery are optional and separate from the project itself, and they cover the software we deliver, not hardware. Their length, terms and service level are set clearly in the agreement, so there is no fixed free support period. What would you most need support to cover after go-live?',
  },
  // the owner, 24 December 2026: a tax registration, no commercial register; the numbers are given by the team only
  registration: {
    ar: 'إحنا مسجلين ضريبيًا، ومعندناش سجل تجاري. بيانات التسجيل الضريبي الفريق يبعتهالك وقت الاتفاق. محتاجها علشان تسجلنا كمورد عندكم؟',
    en: "We are registered for tax in Egypt, and we don't have a commercial register. Our team shares the tax registration details when we agree on the work. Do you need them to add us as a supplier?",
  },
  'gps-project': {
    ar: 'عندنا مشروع واحد موثق فيه تتبع للعربيات بالـ GPS، وكان جزء من نظام ERP على أودو لشركة تصنيع وتوزيع. النظام كان بيقرا مكان كل عربية كل دقيقة، ويطلع ملخص يومي فيه المسافة ووقت السواقة وأعلى سرعة والوقفات، وكان بيطلع تنبيهات لو العربية عدت السرعة المسموحة أو اتحركت بره مواعيد الشغل أو جهاز التتبع بطل يبعت. الجزء ده اشتغل في الإنتاج في مرحلة سابقة، ومش شغال النهارده. إيه أهم حاجة محتاج تتابعها في عربيات التوزيع عندك؟',
    en: 'We have one documented project with vehicle GPS tracking, part of an Odoo ERP for a manufacturer and distributor. It read each vehicle\'s position every minute, built a daily summary with distance, driving time, top speed and stops, and raised alerts for speeding, moving outside working hours and a tracker that stopped reporting. That part ran in production in an earlier phase and is not running today. What matters most for you to track in your distribution vehicles?',
  },
  'gps-vehicle-count': {
    ar: 'المشروع كان فيه 7 عربيات، وكان جزء من نظام ERP على أودو لشركة تصنيع وتوزيع. تتبع العربيات ده اشتغل في الإنتاج في مرحلة سابقة، ومش شغال النهارده. عندك كام عربية محتاج تتابعها؟',
    en: 'The project covered 7 vehicles, as part of an Odoo ERP for a manufacturer and distributor. The vehicle tracking ran in production in an earlier phase and is not running today. How many vehicles do you need to track?',
  },
};
const VEHICLES = /عربي|عربا|سيار|vehicle|truck|\bcars?\b|3arabeya|3arabeyat/i;
// a second topic the fixed answer would leave unanswered: another question, an "also", or other hardware
const OTHER_TOPIC = /وكمان|و كمان|وبرضه|وبرضو|وأيضا|وأيضًا|\balso\b|\bas well\b|\bw ?kaman\b|كمبيوتر|كومبيوتر|لابتوب|طابع|كاميرا|كاشير|\bcomputers?\b|\blaptops?\b|\bprinters?\b|\bcameras?\b|\bPOS\b/i;
// one plain question: short, one topic, no commitment, no contact or name
const plain = (m) => !(m.trim().split(/\s+/).length > 30 || asksCommitment(m) || contactIn(m) || namedIn(m) || OTHER_TOPIC.test(m) || (m.match(/[?؟]/g) || []).length > 1);
const langOf = (m) => (/[؀-ۿ]/.test(m) || arabizi(m) ? 'ar' : 'en');
const SUPPORT_Q = /(?:دعم|صيان[ةه]|\bsupport\b|\bmaintenance\b)[^.؟?]{0,40}(?:بعد (?:ال)?(?:تسليم|تشغيل)|after (?:delivery|go-?live|launch|handover)|مجاني|ببلاش|\bfree\b|قد (?:إيه|ايه)|كام (?:شهر|سن)|how long|مد[ةه])|(?:بعد (?:ال)?(?:تسليم|ما نستلم)|after (?:delivery|go-?live))[^.؟?]{0,40}(?:دعم|صيان[ةه]|\bsupport\b|\bmaintenance\b)/i;
// about our own papers, not a visitor's system that has to hold tax numbers
const REGISTRATION_Q = /(?:ال)?سجل (?:ال)?تجاري|(?:رقم|سجل|تسجيل|بطاق[ةه]) (?:ال)?ضريبي|شرك[ةه] (?:رسمي[ةه]|مسجل[ةه])|مسجلين (?:رسمي|ضريبي)|\bcommercial regist|\btax (?:card|id|number|regist)|\b(?:legally|officially) registered|\bregistered (?:company|business)/i;
const OUR_PAPERS = /عندكم|عندكو|معاكم|معاكو|انتو|إنتو|انتم|إنتم|شركتكم|شركتكو|\bare you\b|\bdo you have\b|\byour (?:company|tax|commercial)\b/i;
const THEIR_SYSTEM = /نظام|سيستم|فواتير|فاتور|فرع|فروع|عملاء|عميل|أودو|اودو|\b(?:odoo|system|invoices?|branch|branches|customers?|module)\b/i;
export function approvedAnswer(message) {
  const m = String(message || '');
  const lang = langOf(m);
  const named = capabilitiesIn(m).map((c) => c.id);
  // a plain question about support after delivery, and nothing else (hardware upkeep is another, not-offered service)
  if (SUPPORT_Q.test(m) && named.every((id) => id === 'support-maintenance') && !/جهاز|أجهزة|اجهزة|كمبيوتر|طابع|شبك|كاميرا|hardware|devices?|computers?|printers?|network|cctv/i.test(m) && m.trim().split(/\s+/).length <= 30 && !contactIn(m) && !namedIn(m) && !OTHER_TOPIC.test(m) && (m.match(/[?؟]/g) || []).length <= 1) return { id: 'support-terms', text: APPROVED['support-terms'][lang] };
  if (m.length < 160 && REGISTRATION_Q.test(m) && OUR_PAPERS.test(m) && !THEIR_SYSTEM.test(m) && !named.length) return { id: 'registration', text: APPROVED.registration[lang] };
  if (!plain(m)) return null;
  if (named.includes('hardware-sales') && named.every((id) => id === 'hardware-sales' || id === 'fingerprint-integration') && FINGERPRINT.test(m)) return { id: 'fingerprint-sales', text: APPROVED['fingerprint-sales'][lang] };
  // only the plain "can you connect our devices" question: no price, duration, brand list or other system named
  if (named.includes('fingerprint-integration') && named.every((id) => ['fingerprint-integration', 'software-integration', 'erp-odoo'].includes(id)) && FINGERPRINT.test(m) && !answerGaps(m, '').length && !/(?:odoo|أودو|اودو)\s*\d|zk|hikvision|suprema|sdk|api|cloud|كلاود|فروع|branches/i.test(m)) return { id: 'fingerprint-integration', text: APPROVED['fingerprint-integration'][lang] };
  if (GPS_TOPIC.test(m) && PAST_PROJECT.test(m) && !named.length && !FEATURES.some((f) => f.re.test(m))) {
    const asked = missingDetails(m, '').map((d) => d.id);
    if (!asked.length) return { id: 'gps-project', text: APPROVED['gps-project'][lang] };
    // the owner-confirmed fleet size (4 December 2026), for this project only
    if (asked.length === 1 && asked[0] === 'PROJECT_QUANTITY' && VEHICLES.test(m)) return { id: 'gps-vehicle-count', text: APPROVED['gps-vehicle-count'][lang] };
  }
  return null;
}
// a second question joined by "and how / وإزاي": the fixed detail answer would leave it unanswered
const AND_ASKS = /\band (?:how|what|which|when|where|why|who|did|do|does|is|was|were|can|could)\b|(?<![ء-ي])و(?:إزاي|ازاي|ايه|إيه|امتى|إمتى|ليه|هل|كام|مين|فين|بكام)(?![ء-ي])/i;
// a past project's detail that none of the retrieved records holds, asked plainly: the fixed detail answer, no model
// call. Only when a project record was retrieved, so "عندنا مشروع موثق في المجال ده" is never said about a field without one.
export function detailAnswer(message, records = []) {
  const m = String(message || '');
  if (!plain(m) || AND_ASKS.test(m) || !records.some((r) => /^project\./.test(r.id))) return null;
  const details = missingDetails(m, records.map((r) => `${r.title} ${r.text}`).join('\n'));
  return details.length ? { id: 'project-detail', text: detailText(details, langOf(m)) } : null;
}

const SAFE_OF = { 'unknown-capability': 'unknown', 'project-count': 'project', 'project-feature': 'project', 'project-detail': 'detail', 'commitment-opening': 'opening', 'support-terms': 'support' };
export const FIXED = Object.keys(SAFE_OF);
// details: the past project's details the records do not hold (context().details), named in the fixed answer
export function fallback(reply, found, lang, details = []) {
  const l = lang === 'en' ? 'en' : 'ar';
  const hits = found.filter((p) => SAFE_OF[p.id]);
  if (!hits.length) return reply;
  const commands = reply.match(COMMAND) || [];
  // an unconfirmed service gets the whole fixed answer: half a "yes" next to it would still be a yes
  if (hits.some((p) => p.id === 'unknown-capability')) return [SAFE.unknown[l], ...commands].join('\n');
  const bad = new Set(hits.map((p) => p.sentence).filter(Boolean));
  const kinds = new Set(hits.map((p) => SAFE_OF[p.id]));
  const kept = reply.replace(COMMAND, '').split('\n')
    .map((line) => line.split(/(?<=[.!?؟…])\s+/).map((s) => s.trim()).filter((s) => s && !bad.has(s)).join(' '))
    .filter(Boolean);
  // one question at most: the first one the reply asked stays
  let asked = false;
  const one = kept.map((line) => line.split(/(?<=[.!?؟…])\s+/).filter((x) => { if (!/[?؟]\s*$/.test(x)) return true; if (asked) return false; return (asked = true); }).join(' ')).filter(Boolean);
  const text = [kinds.has('opening') && SAFE.opening[l], kinds.has('detail') ? detailText(details, l) : kinds.has('project') && SAFE.project[l], ...one, kinds.has('support') && !kinds.has('opening') && SAFE.support[l]].filter(Boolean).join('\n');
  return [text, ...commands].join('\n');
}

// one question per reply: the first question stays, later ones are dropped (the commands stay)
export function oneQuestion(reply) {
  let asked = false;
  const keep = (x) => { if (!/[?؟]\s*$/.test(x)) return true; if (asked) return false; return (asked = true); };
  const lines = reply.replace(COMMAND, '').split('\n').map((line) => line.split(/(?<=[.!?؟…])\s+/).filter(keep).join(' '));
  return [lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(), ...(reply.match(COMMAND) || [])].join('\n');
}

// a reply that shows the model's own thinking or its instructions is not an answer: mario.js drops it and asks the
// next provider. Removing <think> tags is not enough, since some models write their reasoning as plain text.
const REASONING = /<\/?(?:think|thought|thinking|reasoning|analysis|scratchpad)\b|^\s*(?:thinking|reasoning|analysis|thought process|internal notes?)\s*:|\bthe (?:user|visitor) (?:is asking|asks|wants|said|seems|mentioned|is likely)\b|\bwe (?:need|should|must) (?:to )?(?:respond|answer|reply|ask|output|craft)\b|\bI (?:need|should|must) (?:to )?(?:respond|reply|output|craft)\b|\b(?:system prompt|my instructions|the instructions say|according to (?:the|my) rules)\b|^\s*(?:Mario|Assistant)\s*:/im;
const LEAK_RULE = RULES.find((r) => r.id === 'leak');
export const unsafe = (text) => REASONING.test(text) || LEAK_RULE.test(text.replace(COMMAND, ''));
