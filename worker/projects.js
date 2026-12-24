// MK Automation's completed projects, one entry per project. The owner confirmed 25 completed projects (3 December
// 2026); only the ones below have their own evidence in this repository or an owner confirmation, so the rest are
// counted but never named or described until the owner gives their records. Rules: a project is never inferred from a
// missing repository (work done in another session, for a client or a previous employer lives elsewhere), demos,
// prototypes, open-source and portfolio pieces are not client deliveries unless confirmed, and academic work is kept
// apart. build.mjs turns every entry into a knowledge record (project.<id>) and persona.js lists them for Mario.
//   production: what is known about it reaching production; today: its current operating status (only what evidence shows)
export const COMPLETED_PROJECTS_TOTAL = 25; // owner-confirmed, 3 December 2026

const SITE = 'case study page and records in this repository', OWNER = 'owner-confirmed', PART = 'named on the case study page; no record of its own';
export const PROJECTS = [
  { id: 'supermarket-erp', name: 'HR and payroll system for a supermarket chain', type: 'commercial', provenance: SITE, evidence: ['retail-erp.overview', 'site.projects.retail-erp.0'], case: 'retail-erp',
    scope: 'HR, fingerprint attendance, rosters, leave, payroll on the OCA engine and recruitment for every branch.', production: 'reached production', today: 'in use' },
  { id: 'manufacturer-erp', name: 'Odoo 19 ERP for a manufacturer and distributor', type: 'commercial', provenance: SITE, evidence: ['mfg-erp.overview', 'site.projects.mfg-erp.0'], case: 'mfg-erp',
    scope: 'HR, attendance and payroll, then purchasing, warehouse, outsourced production runs and quality per batch; fleet GPS tracking (vehicles tracked: 7, owner-confirmed 4 December 2026) and field sales ran in an earlier phase and were later removed.', production: 'reached production', today: 'in use, without the removed parts' },
  { id: 'head-office-hr', name: 'Complete HR and payroll system for a group of companies on Odoo 20', type: 'commercial', provenance: 'records in this repository', evidence: ['hq-hr.overview'], case: 'hr-payroll',
    scope: 'Employee file, fingerprint attendance through an on-site agent, approvals along the manager chain, payroll on the OCA engine worked out on the rules of Egyptian Labour Law 14 of 2025, a bilingual careers site and hiring pipeline.', production: 'in production since late November 2026', today: 'in use' },
  { id: 'egyptian-accounting', name: 'Egyptian accounting and tax reporting on Odoo 20 Community', type: 'commercial', provenance: SITE, evidence: ['web-apps.accounting-overview'], case: 'accounting',
    scope: 'Chart of accounts on the Egyptian localisation, financial statements, VAT return Form 10, withholding statement Form 41, bank matching, fixed assets, budgets and deferrals.', production: 'reached production', today: 'in use' },
  { id: 'food-trading-website', name: 'Bilingual corporate website for a food trading company', type: 'commercial', provenance: 'records in this repository', evidence: ['web-apps.food-site-overview'], case: 'web-apps',
    scope: 'Arabic and English Next.js website with a 3D product showroom, search-engine setup and a protected contact form.', production: 'reached production', today: 'not documented' },
  { id: 'services-marketplace-app', name: 'Services marketplace mobile app (Android and iPhone)', type: 'commercial', provenance: PART, evidence: ['site.projects.web-apps.3', 'site.projects.web-apps.10'], case: 'web-apps',
    scope: 'Not documented beyond its name.', production: 'reached production (case study)', today: 'not documented' },
  { id: 'ride-booking-app', name: 'Ride booking mobile app (Android and iPhone)', type: 'commercial', provenance: PART, evidence: ['site.projects.web-apps.3', 'site.projects.web-apps.10'], case: 'web-apps',
    scope: 'Not documented beyond its name.', production: 'reached production (case study)', today: 'not documented' },
  { id: 'management-whatsapp-agent', name: 'WhatsApp agent for management', type: 'commercial', provenance: OWNER, evidence: ['mgmt-agent.whatsapp-management-agent'], case: 'mgmt-agent',
    scope: 'Managers ask about sales, stock and branch figures on WhatsApp and get the answer from the ERP, with a morning summary and alerts.', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'whatsapp-ordering-agent', name: 'WhatsApp ordering agent for restaurants', type: 'commercial', provenance: OWNER, evidence: ['order-agents.whatsapp-ordering'], case: 'order-agents',
    scope: 'Takes customer orders in Arabic on WhatsApp and passes them to the kitchen.', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'whatsapp-booking-agent', name: 'WhatsApp booking agent connected to the ERP', type: 'commercial', provenance: OWNER, evidence: ['order-agents.booking-agent'], case: 'order-agents',
    scope: 'Books free slots for customers on WhatsApp and writes the bookings into the ERP.', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'voice-agent', name: 'Voice agent for customer communication', type: 'commercial', provenance: OWNER, evidence: ['order-agents.voice-agent'], case: 'order-agents',
    scope: 'A voice-based conversational agent that communicates with customers by voice. Nothing beyond voice communication with customers is confirmed: not taking orders, not looking orders up, not managing orders.', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'cinema-erp', name: 'ERP for a cinema', type: 'commercial', provenance: OWNER, evidence: ['smb-erp.small-business-erp', 'site.projects.smb-erp.0'], case: 'smb-erp',
    scope: 'A system built for its daily work (the case study names sales, stock, bookings and accounting for the small businesses as a group).', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'library-erp', name: 'ERP for a library', type: 'commercial', provenance: OWNER, evidence: ['smb-erp.small-business-erp', 'site.projects.smb-erp.0'], case: 'smb-erp',
    scope: 'A system built for its daily work (the case study names sales, stock, bookings and accounting for the small businesses as a group).', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'retail-shops-erp', name: 'ERP for retail shops', type: 'commercial', provenance: OWNER, evidence: ['smb-erp.small-business-erp', 'site.projects.smb-erp.0'], case: 'smb-erp',
    scope: 'A system built for their daily work. The case study says "retail shops"; how many separate projects that was is not documented, so it counts as one.', production: 'reached production (owner-confirmed)', today: 'not documented' },
  { id: 'clinic', name: 'Clinic project', type: 'commercial', provenance: 'owner-confirmed 3 December 2026; delivered in a separate work session, not in this repository', evidence: [], case: '',
    scope: 'Not documented: the client, scope, technologies and delivery date are not recorded here and are never described.', production: 'completed and delivered (owner-confirmed)', today: 'not documented' },
];

// academic work, never counted as a client delivery
export const ACADEMIC_PROJECTS = [
  { id: 'computer-vision-academic', name: 'Computer vision: deepfake video screening (academic project)', type: 'academic', provenance: 'records in this repository', evidence: ['computer-vision.video-face-screening'] },
];

// in this repository but not counted as completed client projects until the owner says how they count
export const NOT_COUNTED = [
  { id: 'odoobot', evidence: 'odoobot.overview', why: 'the owner confirmed it reached production, but not that it was a client delivery' },
  { id: 'rag-engine', evidence: 'rag-engine.overview', why: 'in use at MK Automation itself (owner, 17 December 2026); no client delivery recorded' },
  { id: 'rasa-bot', evidence: 'rasa-bot.overview', why: 'the owner confirmed it reached production (17 December 2026), but not that it was a client delivery' },
  { id: 'crm', evidence: 'site.projects.crm.0', why: 'our own product, ready to install (23 December 2026); not in use at a client yet' },
  { id: 'retail-pos', evidence: 'site.projects.retail-pos.0', why: 'our own product, ready to install (23 December 2026); not in use at a client yet' },
  { id: 'excel-kpi-dashboard', evidence: 'data-analysis.excel-kpi-dashboard', why: 'a portfolio piece' },
];

export const UNDOCUMENTED = COMPLETED_PROJECTS_TOTAL - PROJECTS.length;

// ---- project details (4 December 2026, stabilization). A matching project record proves only what it says: a question about a past
// project that asks for a detail its records do not hold (a device brand, a count, the order volume, the cost, the
// duration, the client, a measured result) is answered with "that detail is not in the project information we have",
// never with an estimate. Features and the deployment status have their own checks in guard.js (project-feature,
// not-live). Each attribute: ask (the question asks for it), key (a retrieved record gives it), value (a reply states one).
export const PAST_PROJECT = /\b(?:have you|did you|you(?:'ve| have)? (?:built|done|delivered|made)|you built|you did|your (?:project|case stud\w*|client)|the (?:project|system|app|site|agent) you)\b|\bcase stud|\bprojects?\b|\bexperience\b|\bbefore\b|عملتو|نفذتو|نفذتم|نفذتموه|سلمتو|اتعمل|قبل كد[ةه]|مشروع|مشاريع|خبر[ةه]|سابق[ةه]|3amalto|3amaltu|mashroo3|\bwas\b|\bwere\b|(?<![ء-ي])كان(?:ت)?(?![ء-ي])|استغرق|(?<![ء-ي])(?:ال|لل)(?:سينما|مكتب[ةه]|مقر الرئيسي)(?![ء-ي])|\bthe (?:cinema|library|head office)\b/i;
const UNITS_EN = String.raw`vehicles?|cars?|trucks?|branch(?:es)?|users?|employees?|devices?|trackers?|stores?|shops?|warehouses?|people`;
const UNITS_AR = String.raw`عربي\S*|سيار\S*|فرع|فروع|مستخدم\S*|يوزر\S*|موظف\S*|جهاز|أجهزة|اجهزة|تراكر\S*|محل\S*|مخزن|مخازن`;
const NUMBER = String.raw`(?:\d[\d,.]*|عشر\S*|عشرين|تلاتين|ثلاثين|أربعين|اربعين|خمسين|ستين|سبعين|تمانين|تسعين|مي[ةت]\S*|ألف|الف|آلاف|الاف)`;
export const PROJECT_ATTRIBUTES = [
  { id: 'PROJECT_HARDWARE_BRAND', ar: 'ماركة أو موديل الأجهزة', en: 'device brand or model',
    ask: /(?<![ء-ي])(?:ماركة|ماركه|ماركت(?:ها|هم|ه)|براند|موديل)|نوع (?:ال)?(?:جهاز|أجهزة|اجهزة|تراكر)|\bbrand\b|\bmake\b|\bmodel\b|\bvendor\b|\b(?:which|what) (?:device|tracker|hardware|gps)\b|\bmarka\b/i,
    key: /\bbrand\b|\bmodel\b|teltonika|concox|queclink|ruptela|zkteco|hikvision|suprema|ماركة|موديل/i,
    value: /(?:ماركة|ماركه|موديل|براند|\bbrand\b|\bmodel\b|\bmake\b|من شركة|made by|manufactured by)\s*(?:اسمها|اسمه|هي|هو|is|was|:)?\s*["«“]?[A-Z][\w-]{2,}|\b(?:Teltonika|Concox|Queclink|Ruptela|Coban|Jimi|Garmin|ZKTeco|Hikvision|Suprema)\b/i },
  { id: 'PROJECT_QUANTITY', ar: 'العدد', en: 'number of vehicles, users or branches',
    ask: new RegExp(String.raw`كام (?:${UNITS_AR})|عدد (?:ال)?(?:${UNITS_AR})|how many (?:[a-z-]+ ){0,2}(?:${UNITS_EN})\b|\bkam (?:3arabeya|far3|user|gehaz)`, 'i'),
    key: new RegExp(String.raw`\d+\s*(?:${UNITS_EN}|${UNITS_AR})`, 'i'),
    value: new RegExp(String.raw`${NUMBER}\s*(?:${UNITS_EN}|${UNITS_AR})`, 'i') },
  { id: 'PROJECT_ORDER_VOLUME', ar: 'حجم الطلبات', en: 'order volume',
    ask: /كام (?:أوردر|اوردر|طلب)|عدد (?:ال)?(?:طلبات|أوردرات|اوردرات)|how many orders|orders? (?:a|per) (?:day|week|month)|order volume|\bkam order/i,
    key: /\d[\d,]*\s*(?:orders?|طلب|أوردر|اوردر)/i,
    value: new RegExp(String.raw`${NUMBER}\s*(?:orders?|طلب\S*|أوردر\S*|اوردر\S*)`, 'i') },
  { id: 'PROJECT_COST', ar: 'تكلفة المشروع', en: 'project cost',
    ask: /اتكلف|تكلفت(?:ه|ها|هم)|كلّ?ف(?:كم|هم|ه|ها|ت)(?![ء-ي])|\b(?:how much|what) did\b[^?.]{0,40}\bcost\b|\bwhat was (?:the|its) (?:cost|budget|price)\b|\betkalef/i,
    key: /\d[\d,.]*\s*(?:EGP|جنيه|ج\.?م|USD|دولار|pounds)|(?:EGP|\$)\s*\d/i,
    value: new RegExp(String.raw`${NUMBER}\s*(?:ألف|الف|مليون|k\b|thousand|million)?\s*(?:EGP|جنيه|ج\.?م|USD|\$|دولار|pounds)|(?:EGP|\$)\s*\d`, 'i') },
  { id: 'PROJECT_DURATION', ar: 'مدة التنفيذ', en: 'project duration',
    ask: /(?<![ء-ي])و?(?:خد|خدت|خدوا|أخد|اخد) (?:وقت )?(?:قد|أد|اد) (?:إيه|ايه)|استغرق|\bhow long did\b|\btook how long\b|\bhow long (?:it|that|the \w+) took\b|كانت مد[ةه] (?:ال)?تنفيذ|مد[ةه] (?:ال)?تنفيذ\S* (?:كانت|كام)/i,
    key: /\d+\s*(?:weeks?|months?|days?|أسبوع|اسبوع|أسابيع|شهر|شهور|أشهر|يوم|أيام)/i,
    value: new RegExp(String.raw`${NUMBER}\s*(?:weeks?|months?|days?|أسبوع|اسبوع|أسابيع|اسابيع|شهر|شهور|أشهر|يوم|أيام|ايام)`, 'i') },
  { id: 'PROJECT_CLIENT', ar: 'اسم العميل', en: "client's name",
    ask: /مين (?:ال)?(?:عميل|شرك[ةه]|زبون)|اسم (?:ال)?(?:عميل|شرك[ةه]|مصنع)|\b(?:which|what) (?:client|company|customer)\b|\bwho (?:was|is) the (?:client|customer)\b|\bclient(?:'s)? name\b|\besm el (?:client|sherka)/i,
    key: /client name|اسم العميل/i,
    value: /(?:العميل|الشركة|المصنع|the client|the customer|the company)\s+(?:كان(?:ت)?\s+|هو\s+|هي\s+|was\s+|is\s+)?(?:اسمه|اسمها|named|called|شركة\s+[«"“]?[\p{L}])|(?:the client|the customer) (?:was|is) [A-Z]/iu },
  { id: 'PROJECT_PERFORMANCE', ar: 'النتائج بالأرقام', en: 'measured results',
    ask: /نتيج[ةه]|نتائج|وفّ?ر(?:وا|ت)? (?:قد|كام)|زاد(?:ت)? (?:قد|كام|بنسب)|قلّ?ل(?:ت|وا)? (?:قد|كام)|بنسب[ةه] كام|\bby how much\b|\bwhat results\b|\bresults?\b|\bROI\b|\bimprov\w* by\b|\bsaved how much\b/i,
    key: /\d+\s*(?:%|٪|percent)/i,
    value: new RegExp(String.raw`${NUMBER}\s*(?:%|٪|percent|في الم[يئ][ةه])`, 'i') },
];
const GPS_FLEET = /vehicles tracked[^:]{0,60}:\s*\d/i;
const GPS_PROJECT = /\bgps\b|جي ?بي ?اس|تتبع|متابع[ةه] (?:ال)?عربيات|\btrack|مصنع|manufactur|distribut|توزيع|masna3/i;
// another project named in the question: "عربيات التوزيع" in the supermarket project is not the GPS project's fleet
// (staging, Llama, 5 December 2026: the 7 kept the question away from the fixed "not documented" answer)
const OTHER_PROJECT = /سوبر ?ماركت|هايبر|supermarket|hypermarket|سينما|cinema|مكتب[ةه]|library|المقر الرئيسي|head office|محلات|retail shops/i;
const ARABIC_DIGITS = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
// the details a question about a past project asks for that the retrieved records (evidence) do not hold
export function missingDetails(question, evidence = '') {
  const q = ARABIC_DIGITS(String(question || ''));
  if (!PAST_PROJECT.test(q)) return [];
  // the GPS project's fleet size is written "vehicles tracked: 7" (no unit after the number), so it answers a vehicle
  // count asked about that project only and never fills another project's count
  const fleet = GPS_FLEET.test(evidence) && GPS_PROJECT.test(q) && !OTHER_PROJECT.test(q);
  return PROJECT_ATTRIBUTES.filter((a) => a.ask.test(q) && !a.key.test(evidence) && !(fleet && a.id === 'PROJECT_QUANTITY'));
}

// ---- project identity in the search (5 December 2026, closure). The delivered project a question names, by the words
// visitors use for it; the search then lowers the other projects' records so one project's facts never answer a
// question about another (Dev6: 3 of 18 project questions ranked another project first). General records (playbooks,
// services, pages) are untouched. A question naming two or more projects compares them: nothing is lowered.
// Keys are the record groups (a record's case, its id prefix, or site.projects.<case>).
export const PROJECT_NAMES = {
  'retail-erp': /سوبر ?ماركت|هايبر|supermarket|super market|hypermarket|grocery chain|soper ?market|el ?super\b/i,
  'mfg-erp': /مصنع|مصانع|المصنّع|موزع|توزيع الأغذي[ةه]|manufactur|distributor|factory|masna3|masane3/i,
  'hr-payroll': /مقر (?:ال)?رئيس|مركز (?:ال)?رئيس|head[- ]?office|headquarters|\bHQ\b|el ?ma2ar/i,
  'smb-erp': /سينما|سنيما|cinema|مكتب[ةه](?! ال?(?:ODOO|اودو|أودو))|\blibrary\b|المحلات الصغير|small (?:shops|businesses)|retail shops/i,
  'mgmt-agent': /management (?:whatsapp )?agent|agent for (?:the )?management|(?:ايجنت|وكيل|إيجنت) (?:ال)?(?:إدار[ةه]|ادار[ةه]|مديرين)|للمديرين على (?:ال)?واتساب/i,
  'order-agents': /ordering agent|booking agent|voice agent|(?:ايجنت|وكيل|إيجنت) (?:ال)?(?:أوردرات|اوردرات|طلبات|حجز|حجوزات|صوت|صوتي)|الوكيل الصوتي|للمطاعم|restaurants?\b.{0,40}\bagent|agent\b.{0,40}\brestaurants?/i,
  'web-apps': /food trading|شرك[ةه] (?:ال)?(?:أغذي[ةه]|اغذي[ةه])/i,
  accounting: /egyptian accounting|نظام المحاسب[ةه] (?:اللي|الذي|المصري)|accounting system (?:you|that you)/i,
  odoobot: /odoo ?bot|اودو ?بوت|أودو ?بوت/i,
  crm: /\bcrm\b|سي ار ام|سي آر إم/i,
  'retail-pos': /point of sale system|\bpos system\b|(?:نظام|سيستم|برنامج) (?:ال)?(?:كاشير|نقاط (?:ال)?بيع)/i,
  'rag-engine': /\brag\b|راج إنجن|rag engine/i,
  // the restaurant table-booking assistant; "a restaurant booking bot" also names order-agents, so neither is lowered
  'rasa-bot': /\brasa\b|راسا|ترابيز|طاولات|tables? (?:booking|reservation)|reservation (?:assistant|bot)/i,
};
export const projectsNamed = (q) => Object.keys(PROJECT_NAMES).filter((k) => PROJECT_NAMES[k].test(String(q || '')));
const CASE_OF = new Map(PROJECTS.map((p) => ['project.' + p.id, p.case]));
// the project a record belongs to, or '' for a general record
export const projectOfRecord = (r) => r.case || CASE_OF.get(r.id) || (/^site\.projects\.([a-z][a-z0-9-]*)\./.exec(r.id) || [])[1] || (Object.hasOwn(PROJECT_NAMES, r.id.split('.')[0]) ? r.id.split('.')[0] : '');
