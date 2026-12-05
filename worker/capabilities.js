// What MK Automation does and does not do. MK Automation is a software solutions company: software development, ERP
// implementation, integration, automation and related digital solutions. It is not a hardware reseller, IT support
// provider, outsourcing agency, accounting firm, recruitment agency or training centre.
// Sources: the owner's decisions of 3 December 2026 (source: 'owner'), and the published site and knowledge records
// (source: 'documented', evidence = knowledge-record ids or a line of persona.js / guard.js).
//   CONFIRMED_OFFERED      MK Automation's own team delivers it
//   DEMONSTRATED           shown by a documented project; not by itself a service on offer
//   PARTNER_DELIVERED      arranged through a specialised partner company, never done by MK Automation's own team
//   CONDITIONAL            possible only after a feasibility or technical assessment; never promised
//   CONFIRMED_NOT_OFFERED  the company does not provide it (offer the verified alternative, if there is one)
//   UNKNOWN                no evidence either way: Mario says the information does not confirm it; never "not offered"
// build.mjs turns every owner decision into a knowledge record (capability.<id>, status OWNER_CONFIRMED) and
// persona.js lists the catalog in Mario's instructions, so this file is the single source for both.
const OWNER = 'owner-confirmed 3 December 2026', OWNER5 = 'owner-confirmed 5 December 2026', DOCS = 'documented in the knowledge base, 3 December 2026';
export const STATUSES = ['CONFIRMED_OFFERED', 'DEMONSTRATED', 'PARTNER_DELIVERED', 'CONDITIONAL', 'CONFIRMED_NOT_OFFERED', 'UNKNOWN'];

export const CAPABILITIES = [
  // own services
  { id: 'custom-software', name: 'Custom software development', status: 'CONFIRMED_OFFERED', source: 'documented', verified: DOCS, evidence: ['site.solutions.custom-software.0', 'site.solutions.custom-software.1'],
    description: 'Custom business software, internal tools, workflow systems, customer portals and backends built for a company.', restrictions: 'Scope, timeline and price come from a written scope.', alternatives: '' },
  { id: 'custom-crm', name: 'Custom CRM development', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Custom CRM systems built around each company’s sales process, customer relationships, follow-ups, workflows and operations, instead of fitting the team into a fixed CRM.', restrictions: 'Built by MK Automation; we also work on Salesforce, HubSpot, Zoho and other ready-made CRM platforms.', alternatives: '' },
  { id: 'erp-odoo', name: 'Odoo ERP implementation and customisation', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.solutions.erp-odoo.0', 'site.solutions.erp-odoo.9', 'site.solutions.erp-odoo.10', 'site.home.11'],
    description: 'Odoo implementation on Odoo Community and custom Odoo modules: sales, inventory, purchasing, accounting, HR, payroll, multi-branch, data migration, training and go-live.', restrictions: 'Some features exist only in Odoo Enterprise; the client is told before committing.', alternatives: '' },
  { id: 'erp-erpnext', name: 'ERPNext implementation', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'ERPNext implementation, when the project requirements and the technical fit call for it.', restrictions: 'Decided per project after the requirements and technical fit are reviewed; Odoo is the main platform.', alternatives: 'Odoo ERP implementation.' },
  { id: 'ai-agents', name: 'AI solutions and agents', status: 'CONFIRMED_OFFERED', source: 'documented', verified: DOCS, evidence: ['site.solutions.ai-agents.0', 'site.solutions.ai-agents.8', 'site.solutions.ai-agents.9', 'site.solutions.ai-agents.11', 'site.solutions.ai-agents-for-erp.0'],
    description: 'AI agents and assistants: WhatsApp agents, voice agents, support automation, answers from company documents (RAG) and assistants connected to the ERP.', restrictions: 'Actions are saved only after the user confirms; models are never trained on client data.', alternatives: '' },
  { id: 'business-automation', name: 'Business process automation', status: 'CONFIRMED_OFFERED', source: 'documented', verified: DOCS, evidence: ['site.solutions.business-automation.0', 'site.solutions.business-automation.8'],
    description: 'Approval workflows, automatic reports, reminders and alerts on WhatsApp and email.', restrictions: '', alternatives: '' },
  { id: 'web-development', name: 'Web development', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.solutions.web-mobile.0', 'site.websites.0'],
    description: 'Company websites, online ordering and booking, web apps and dashboards in Arabic and English, set up on Google Search and Maps.', restrictions: '', alternatives: '' },
  { id: 'mobile-apps', name: 'Mobile application development', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.websites.22', 'site.solutions.web-mobile.0'],
    description: 'Android and iPhone business apps connected to the company systems.', restrictions: '', alternatives: '' },
  { id: 'software-integration', name: 'Software integration', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.solutions.system-integration.0', 'site.solutions.system-integration.11', 'site.solutions.erp-odoo.17'],
    description: 'Connecting the ERP, point of sale, payments, WhatsApp and other systems through APIs.', restrictions: 'Each system is checked first; a system without an API may need database or file access, and some vendors restrict integration.', alternatives: '' },
  { id: 'fingerprint-integration', name: 'Fingerprint and attendance device integration', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.solutions.erp-odoo.17'],
    description: 'Software integration of the client’s existing, compatible fingerprint and attendance devices with the HR and payroll system, so attendance reaches the system on its own.', restrictions: 'Compatibility is verified first: the device model, its API or integration method and the technical requirements. Universal compatibility is never promised. MK Automation does not sell or supply the devices.', alternatives: '' },
  { id: 'payroll-software', name: 'Payroll software', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.solutions.erp-odoo.11', 'site.solutions.erp-odoo.0'],
    description: 'Payroll software and payroll modules: developed and implemented so the client’s own team calculates salaries, deductions and approvals in the system.', restrictions: 'The client’s team runs the payroll; MK Automation does not process salaries for clients.', alternatives: '' },
  { id: 'business-intelligence', name: 'Business intelligence and reporting', status: 'CONFIRMED_OFFERED', source: 'documented', verified: DOCS, evidence: ['site.solutions.business-intelligence.0', 'site.solutions.business-intelligence.8'],
    description: 'Dashboards, KPIs, data pipelines and reports from the company data.', restrictions: '', alternatives: '' },
  { id: 'consulting', name: 'Business analysis and solution design', status: 'CONFIRMED_OFFERED', source: 'documented', verified: DOCS, evidence: ['site.solutions.custom-software.23', 'site.solutions.custom-software.24', 'site.solutions.erp-odoo.25'],
    description: 'Requirements, fit-gap study and solution architecture before building.', restrictions: '', alternatives: '' },
  { id: 'support-maintenance', name: 'Software support and maintenance', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.pricing.13', 'site.websites.21'],
    description: 'Support and maintenance of the software MK Automation delivers, after go-live.', restrictions: 'Optional and priced separately.', alternatives: '' },
  { id: 'employee-system-training', name: 'Employee training on delivered systems', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: ['site.solutions.erp-odoo.9', 'site.home.32'],
    description: 'Training and onboarding the client’s employees on the systems MK Automation implements for them.', restrictions: 'Part of a client project; not public courses.', alternatives: '' },
  { id: 'secure-delivery', name: 'Security built into the software we deliver', status: 'CONFIRMED_OFFERED', source: 'documented', verified: DOCS, evidence: ['site.solutions.ai-agents.15', 'site.solutions.ai-agents-for-erp.20', 'site.solutions.ai-agents.32'],
    description: 'Access rules, permissions per branch and user, confirmation before any write, operation logs, and protecting the client’s information as part of responsible software delivery.', restrictions: 'An internal practice of software delivery, not a cybersecurity service.', alternatives: '',
    // no record of its own: the cybersecurity decision record says both what we do not offer and this practice
    see: 'cybersecurity-services' },
  { id: 'custom-games', name: 'Custom Interactive Experiences & Game Development', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Tailored game development and custom interactive experiences: purpose-built game functionality, platform-specific development and features aligned with the project objectives, within an agreed project scope.', restrictions: 'The type of game, platform, features and scope are discovered and assessed first. No large-scale AAA or massive commercial game productions.', alternatives: '' },
  // shown only by a project, not by itself a service on offer (the projects themselves: worker/projects.js)
  { id: 'computer-vision', name: 'Computer vision', status: 'DEMONSTRATED', source: 'documented', verified: DOCS, evidence: ['computer-vision.video-face-screening'],
    description: 'Computer vision, shown only by an academic project (deepfake video screening).', restrictions: 'Not a delivered client service and not a service on offer.', alternatives: '' },
  // through a partner
  { id: 'design-marketing', name: 'Design and marketing through a partner', status: 'PARTNER_DELIVERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Logo design, creative design, advertising and marketing services, arranged through a specialised partner company when a client needs them.', restrictions: 'Never done by MK Automation’s own team. Availability, dates, price and scope are confirmed with the partner first; the partner is not named without approval.', alternatives: '' },
  // after an assessment
  { id: 'hosting', name: 'Hosting and where the system runs', status: 'CONDITIONAL', source: 'documented', verified: DOCS, evidence: ['persona.js: hosting rule', 'guard.js: hosting', 'site.pricing.13'],
    description: 'Where the system runs (cloud or the client’s own servers) is decided with the client after the technical review.', restrictions: 'Hosting is paid to the provider the client chooses; MK Automation does not sell hosting, and no option is cheaper by default.', alternatives: '' },
  { id: 'local-ai-models', name: 'Local AI models', status: 'CONDITIONAL', source: 'documented', verified: DOCS, evidence: ['ai.hosted-vs-local-models', 'guard.js: privacy'],
    description: 'Running AI language models on the company’s own servers instead of a hosted provider.', restrictions: 'Depends on the hardware, the data sensitivity and the volume.', alternatives: '' },
  { id: 'integration-without-api', name: 'Integrating a system without an API', status: 'CONDITIONAL', source: 'documented', verified: DOCS, evidence: ['site.solutions.system-integration.1'],
    description: 'Integrating a system that has no API, through database or file access where it is safe.', restrictions: 'Some vendors restrict integration.', alternatives: '' },
  { id: 'odoo-enterprise-features', name: 'Odoo Enterprise-only features', status: 'CONDITIONAL', source: 'documented', verified: DOCS, evidence: ['site.home.11', 'site.solutions.erp-odoo.32', 'site.insights.odoo-community-vs-enterprise.3'],
    description: 'Features that exist only in Odoo Enterprise (full accounting, the payroll app, Studio, the mobile apps).', restrictions: 'Budget for Enterprise, or plan community or custom modules for those parts.', alternatives: 'Odoo Community with OCA or custom modules.' },
  { id: 'large-games', name: 'Large or highly complex game projects', status: 'CONDITIONAL', source: 'owner', verified: OWNER, evidence: [],
    description: 'Large or highly complex game projects.', restrictions: 'Need a separate feasibility assessment and are never promised; MK Automation does not claim large-scale AAA or massive commercial game productions.', alternatives: 'Custom interactive experiences and tailored game development within an agreed scope.' },
  // not offered
  { id: 'hardware-sales', name: 'Hardware sales and supply', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Selling or supplying computers, fingerprint and biometric devices, POS hardware, cameras, network equipment or any other physical IT equipment.', restrictions: '', alternatives: 'Software integration of the client’s existing, compatible fingerprint, attendance and POS devices.' },
  { id: 'it-field-services', name: 'IT infrastructure and field services', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Physical network installation, hardware maintenance and technical support for devices, CCTV installation.', restrictions: '', alternatives: 'Support and maintenance of the software MK Automation delivers.' },
  { id: 'cybersecurity-services', name: 'Cybersecurity services', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Penetration testing, security audits, managed cybersecurity and independent information security consulting as services.', restrictions: '', alternatives: 'Security built into the software MK Automation delivers (access rules, confirmations, logs).' },
  { id: 'payroll-outsourcing', name: 'Outsourced payroll processing', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Calculating or processing the client’s employee salaries every month as a managed service, or operating the client’s payroll department.', restrictions: '', alternatives: 'Payroll software and payroll modules the client’s own team runs.' },
  { id: 'business-outsourcing', name: 'Business process outsourcing', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Bookkeeping, tax return preparation, outsourced accounting, data-entry outsourcing and recruitment outsourcing.', restrictions: '', alternatives: 'Software that helps the client’s team run accounting, tax forms, data entry and recruitment.' },
  { id: 'other-erp-platforms', name: 'SAP, Oracle and Microsoft Dynamics implementation', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'Implementing SAP, Oracle ERP or Microsoft Dynamics.', restrictions: '', alternatives: 'Odoo, or ERPNext when the requirements and technical fit call for it.' },
  { id: 'public-courses', name: 'Public courses', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER, evidence: [],
    description: 'General public courses and independent training programmes for individuals; MK Automation is not a training centre.', restrictions: '', alternatives: 'Training the client’s employees on the systems MK Automation implements.' },
  // raised by visitors' questions in the development sets; the owner decided them on 5 December 2026
  { id: 'crm-platforms', name: 'Customising third-party CRM platforms', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER5, evidence: [],
    description: 'Implementing and customising Salesforce, HubSpot, Zoho and other ready-made CRM platforms, besides our own custom CRM development.', restrictions: '', alternatives: '' },
  { id: 'third-party-bi-tools', name: 'Third-party BI tools', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER5, evidence: [],
    description: 'Building reports in Power BI, Tableau or other third-party BI tools.', restrictions: '', alternatives: '' },
  { id: 'industrial-automation', name: 'Industrial automation', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER5, evidence: [],
    description: 'PLC, SCADA and production line control programming.', restrictions: '', alternatives: '' },
  { id: 'call-centre-staffing', name: 'Call centre staffing', status: 'CONFIRMED_OFFERED', source: 'owner', verified: OWNER5, evidence: [],
    description: 'Providing human call centre agents to answer a client’s customers.', restrictions: '', alternatives: '' },
  { id: 'odoo-partnership', name: 'Official Odoo partnership', status: 'CONFIRMED_NOT_OFFERED', source: 'owner', verified: OWNER5, evidence: [],
    description: 'Being an official Odoo partner (Ready, Silver or Gold): MK Automation is not one.', restrictions: '', alternatives: 'Odoo Community implementation, custom modules and integrations by our own team, with no Odoo Enterprise per-user subscription.' },
];

// how visitors ask about the owner's decisions (Egyptian, formal Arabic, Arabizi), added to their knowledge records so
// the keyword and meaning searches find them in any of those forms
// a data-handling policy, not a service: kept out of the catalog. Verified 3 December 2026 against this repository (no
// code trains or fine-tunes a model) and the site; it covers MK Automation's own practice only. What an AI provider does
// with the data depends on that provider's terms and plan (worker/mario.js PROVIDERS: the Gemini API unpaid tier may use
// what it receives to improve Google's products), so no wider guarantee follows from it.
export const AI_DATA_PRIVACY_POLICY = {
  id: 'ai-data-training', kind: 'AI_DATA_PRIVACY_POLICY', verified: 'site and repository, 3 December 2026', evidence: ['site.solutions.ai-agents.32'],
  statement: 'MK Automation does not train AI models on a client’s data.',
  limits: 'This is MK Automation’s own practice. The AI model provider agreed with the client handles data under its own terms, which are reviewed with the client; a local model is an option when nothing may leave the client’s servers. It is not a promise that data never leaves the client’s systems.',
};

const ASKED = {
  'custom-crm': 'سيستم CRM، برنامج إدارة عملاء، متابعة العملاء والمبيعات، CRM lel sales team، system 3omala2، customer relationship management',
  'erp-erpnext': 'اي ار بي نكست، ERPNext، erpnext',
  'fingerprint-integration': 'ربط أجهزة البصمة الموجودة بالسيستم، ربط ماكينة الحضور والانصراف بأودو، rabt agehzet el bassma',
  'payroll-software': 'سيستم مرتبات، برنامج رواتب، موديول المرتبات، system mortabat',
  'employee-system-training': 'تدريب الموظفين على السيستم، تدريب فريقنا على البرنامج، tadreeb el mowazafeen 3la el system',
  'custom-games': 'برمجة لعبة، تطبيق لعبة موبايل، ألعاب تفاعلية، le3ba mobile، game',
  'large-games': 'لعبة ضخمة زي الألعاب العالمية، AAA game، open world',
  'design-marketing': 'تصميم لوجو، هوية بصرية، تصميمات سوشيال ميديا، إعلانات وتسويق، logo design، marketing',
  'hardware-sales': 'بيع أجهزة بصمة، شراء ماكينة حضور، بيع كمبيوتر ولابتوب، أجهزة كاشير، كاميرات، bteb3o agheza، tbe3o bassma',
  'it-field-services': 'تركيب شبكات، كاميرات مراقبة، صيانة أجهزة الكمبيوتر، دعم فني للأجهزة، tarkeeb kameras، syanet agheza',
  'cybersecurity-services': 'اختبار اختراق، أمن معلومات، تدقيق أمني، penetration test، security audit، amn ma3lomat',
  'payroll-outsourcing': 'تحسبوا المرتبات بدالنا كل شهر، إدارة قسم المرتبات بالنيابة عننا، te7sbo el mortabat badalna',
  'business-outsourcing': 'مسك دفاتر، تقديم الإقرارات الضريبية بدالنا، محاسب خارجي، إدخال بيانات، توظيف، maska dafater، e2rar daribi',
  'other-erp-platforms': 'ساب، SAP، أوراكل، Oracle، مايكروسوفت داينامكس، Microsoft Dynamics',
  'crm-platforms': 'تخصيص سيلز فورس، هب سبوت، زوهو، customize Salesforce، HubSpot، Zoho CRM، bt3mlo salesforce',
  'third-party-bi-tools': 'تقارير باور بي آي، داشبورد Power BI، Tableau، تابلو، power bi reports',
  'industrial-automation': 'برمجة PLC، سكادا SCADA، أتمتة خطوط الإنتاج، تحكم في مكن المصنع، industrial automation',
  'call-centre-staffing': 'موظفين كول سنتر، مركز اتصال، موظفين يردوا على العملاء، call center agents',
  'odoo-partnership': 'شريك أودو رسمي، Odoo Gold partner، Silver partner، شريك معتمد لأودو، official odoo partner',
  'public-courses': 'كورسات، دورات تدريبية للأفراد، شهادة معتمدة، كورس اودو، korsat',
};
for (const c of CAPABILITIES) c.asked = ASKED[c.id] || '';

// the names and requests that point at each entry (English, Arabic, Egyptian, Arabizi). Entries that depend on the
// intent carry the verb: selling a device is hardware-sales, connecting one is fingerprint-integration. Read by
// capabilitiesIn (the decision before a reply is written), guard.js (the check after) and rag.js (exact matches rank first).
const A = '(?<![؀-ۿ])', Z = '(?![؀-ۿ])';
const ALIASES = {
  'custom-software': String.raw`custom (?:software|system|app)|(?:برنامج|سيستم|نظام) (?:خاص|مخصوص|مخصص)|system (?:5as|mkhsos)`,
  'custom-crm': String.raw`\bcrm\b|(?:إدارة|ادارة|متابعة) (?:ال)?عملاء|system 3omala2`,
  'erp-odoo': String.raw`\bodoo\b|أودو|اودو`,
  'erp-erpnext': String.raw`erp ?next|(?:اي|إي) ?ار ?بي ?نكست`,
  'ai-agents': String.raw`\bai agents?\b|chat ?bots?|شات ?بوت|(?:وكيل|ايجنت|إيجنت) (?:ذكي|واتساب|صوتي)|ذكاء اصطناعي|voice agent`,
  'business-automation': String.raw`\bautomat(?:e|ion|ing)\b|workflows?|أتمتة|اتمتة|(?:دورة|سلسلة) (?:ال)?موافقات`,
  'web-development': String.raw`\bweb ?sites?\b|\bweb apps?\b|${A}(?:موقع|مواقع)${Z}|we?bsite`,
  'mobile-apps': String.raw`mobile apps?|\bandroid\b|\biphone\b|ios app|${A}(?:تطبيق|ابلكيشن|أبلكيشن)|app mobile`,
  'software-integration': String.raw`\bintegrat\w*|\bapis?\b|${A}(?:ربط|تربط|نربط|يتربط|هتربطوا|تربطوا)|\brabt\b`,
  'fingerprint-integration': String.raw`(?:ربط|تربط|نربط|تربطوا|integrat\w*|connect\w*|link\w*|rabt)[^.؟?]{0,30}(?:بصم|fingerprint|biometric|attendance (?:device|machine)|ماكين[ةه] (?:ال)?حضور|bassma)|(?:بصم|fingerprint|biometric|bassma)[^.؟?]{0,30}(?:ربط|نربط|تربط|يتربط|integrat\w*|connect\w*|link\w*|rabt)`,
  'payroll-software': String.raw`payroll (?:software|system|module|app)|(?:سيستم|برنامج|نظام|موديول) (?:ال)?(?:مرتبات|رواتب)|system mortabat`,
  'business-intelligence': String.raw`dashboards?|داشبورد|\bkpis?\b|business intelligence|(?:تقارير|reports?) (?:ال)?(?:إدارة|management|مبيعات|sales)`,
  consulting: String.raw`\bconsult\w*|استشار|fit[- ]gap|تحليل (?:ال)?(?:متطلبات|عمليات)`,
  'support-maintenance': String.raw`\bsupport\b|\bmaintenance\b|صيان[ةه]|دعم فني|${A}(?:ال)?دعم${Z}|\bsyana\b`,
  'employee-system-training': String.raw`\btrain(?:ing)?\b|(?:ت|هت|بت|ن|هن)?(?:درب|دريب)(?:وا|ون|و)?\s+(?:ال)?(?:موظف|فريق|يوزر|ناس|مستخدم)|تدريب|tadreeb|hatdarbo|bedarbo|tdarbo`,
  'secure-delivery': String.raw`permissions?|صلاحيات|access rights|audit (?:log|trail)|\bsecur(?:e|ity)\b|(?:أمان|امان|حماي[ةه]) (?:ال)?(?:بيانات|سيستم|نظام|داتا)|تحمون|بتحموا|هتحموا|\bamn\b|مين (?:هيشوف|بيشوف|يشوف) (?:ال)?(?:داتا|بيانات)|meen y?shof`,
  'custom-games': String.raw`\bgames?\b|لعب[ةه]|ألعاب|العاب|le3ba|le3ab|al3ab`,
  'computer-vision': String.raw`computer vision|(?:رؤية|رؤيه) (?:بالكمبيوتر|حاسوبية)|image recognition|face recognition|التعرف على (?:ال)?(?:وجوه|وجه|صور)|deep ?fake|object detection`,
  'design-marketing': String.raw`\blogos?\b|${A}(?:ال)?(?:لوجو|لوغو|شعار)|\bbranding\b|هوية بصرية|\bmarketing\b|تسويق|ماركتنج|social media|سوشيال ميديا|graphic design|تصميم (?:جرافيك|لوجو|إعلانات|اعلانات)|\bads\b|${A}(?:إعلانات|اعلانات)${Z}`,
  hosting: String.raw`\bhost(?:ing)?\b|استضاف|\bcloud\b|كلاود|سحاب|\bservers?\b|سيرفر|on[- ]?prem`,
  'local-ai-models': String.raw`local (?:ai )?(?:models?|llms?)|on[- ]?prem\w* (?:ai|llms?|models?)|(?:موديل|نموذج) (?:ذكاء اصطناعي )?محلي|self[- ]hosted (?:ai|llm|model)`,
  'integration-without-api': String.raw`(?:no|without|doesn'?t have an?|مفيش|من غير|بدون|ملوش|مالوش|معندوش) (?:an? )?api`,
  'odoo-enterprise-features': String.raw`odoo enterprise|enterprise (?:edition|version)|(?:أودو|اودو) (?:إنتربرايز|انتربرايز)|odoo studio`,
  'large-games': String.raw`\baaa\b|open world|(?:لعب[ةه]|ألعاب|العاب) (?:ضخم[ةه]|عالمي[ةه]|عملاق[ةه])|massive(?:ly)? multiplayer|\bmmo`,
  'hardware-sales': String.raw`(?:\bsell|\bsupply|\bbuy|\bpurchase|${A}(?:بيع|تبيع|بتبيع|بتبيعوا|تبيعوا|نشتري|اشتري|أشتري|شراء|توريد|تورد|بتوردوا|توردوا)|\bb?teb3|\btbe3)[^.؟?]{0,30}(?:devices?|hardware|computers?|laptops?|\bpcs?\b|printers?|cameras?|routers?|fingerprint|biometric|\bpos\b|أجهز|اجهز|جهاز|ماكين|كمبيوتر|لابتوب|طابع|كاميرا|راوتر|كاشير|agheza|bassma)`,
  'it-field-services': String.raw`(?:install\w*|تركيب|tarkeeb)[^.؟?]{0,20}(?:networks?|شبك|cameras?|كاميرا|cctv|kameras)|\bcctv\b|كاميرات (?:ال)?مراقب[ةه]|(?:repair\w*|fix\w*|صيان[ةه]|تصليح|syanet)[^.؟?]{0,15}(?:hardware|devices?|computers?|printers?|أجهز|اجهز|كمبيوتر|طابع|agheza)|\bit support\b|دعم فني للأجهزة|help ?desk`,
  'cybersecurity-services': String.raw`pen(?:etration)?[- ]?test\w*|security audits?|vulnerability (?:assessment|scan)|اختبار(?:ات)? (?:ال)?اختراق|تدقيق أمني|أمن (?:ال)?معلومات|cyber ?security|سايبر|amn ma3lomat`,
  'payroll-outsourcing': String.raw`\b(?:process|calculate|run|handle)\s+(?:\S+\s+){0,2}?(?:payroll|salaries)\b|(?:تحسبوا|تحسبولنا|تحسبولي|te7sbo)[^.؟?]{0,15}(?:مرتبات|رواتب|mortabat)|(?:payroll|salaries|مرتبات|رواتب|mortabat)[^.؟?]{0,25}(?:for us|on our behalf|بدال|بالنيابة|نيابة عن|badal)|payroll outsourcing|outsourc\w* (?:our |the )?payroll`,
  'business-outsourcing': String.raw`bookkeeping|مسك (?:ال)?دفاتر|tax returns?|(?:ال)?(?:إقرار|اقرار)(?:ات)? (?:ال)?ضريب|e2rar|outsourc\w* (?:our |the )?(?:accounting|data entry|recruit\w*)|data entry services|(?:إدخال|ادخال) (?:ال)?بيانات (?:بدال|بالنيابة)|محاسب خارجي|recruitment agency`,
  'other-erp-platforms': String.raw`\bsap\b|${A}ساب${Z}|\boracle\b|أوراكل|اوراكل|(?:microsoft )?dynamics(?! crm)|داينامكس|دايناميكس`,
  'public-courses': String.raw`\bcourses?\b|كورس|دورات? تدريبي[ةه]|دبلوم|شهاد[ةه] معتمد[ةه]|korsat|bootcamps?`,
  'crm-platforms': String.raw`salesforce|سيلز ?فورس|hubspot|هب ?سبوت|zoho|زوهو|pipedrive`,
  'third-party-bi-tools': String.raw`power ?bi|باور ?(?:بي ?آي|بي اي|بي)|tableau|تابلو|looker|qlik`,
  'industrial-automation': String.raw`\bplcs?\b|scada|سكادا|industrial automation|(?:أتمتة|اتمتة) صناعي[ةه]|خطوط? (?:ال)?(?:إنتاج|انتاج) (?:أوتوماتيك|اوتوماتيك)`,
  'call-centre-staffing': String.raw`call ?cent(?:er|re)|كول ?سنتر|خدم[ةه] عملاء (?:بشري[ةه]|من موظفين)|(?:human|live) agents|موظفين (?:يردوا|للرد)`,
  'odoo-partnership': String.raw`(?:official|certified|gold|silver|ready) (?:odoo )?partner|odoo partner|partner (?:of|with) odoo|شريك (?:رسمي|معتمد)|شريك (?:أودو|اودو)|partner rasmy`,
};
for (const c of CAPABILITIES) c.aliases = new RegExp(ALIASES[c.id], 'i');

// what may and may never be said about an entry, by its status: the decision Mario follows before he writes and the
// guard checks after. ar / en: the deterministic answer used when a reply still breaks it after one rewrite.
export const STATUS_POLICY = {
  CONFIRMED_OFFERED: { approved: 'we offer it with our own team, within its restrictions', prohibited: 'a price, a date or a guarantee' },
  DEMONSTRATED: { approved: 'it was shown by a documented (academic) project', prohibited: 'that it is a service on offer or a delivered client project' },
  PARTNER_DELIVERED: { approved: 'it is arranged through a specialised partner company', prohibited: 'that our own team does it' },
  CONDITIONAL: { approved: 'it is possible only after a feasibility or technical assessment', prohibited: 'that it is promised or certain' },
  CONFIRMED_NOT_OFFERED: { approved: 'we do not provide it, and the verified alternative', prohibited: 'that we provide it' },
  UNKNOWN: { approved: 'the information available does not confirm it, and the team can review the requirement', prohibited: 'that we do it, and that we do not do it',
    ar: 'المعلومات المتاحة عندنا مش بتأكد إن الخدمة دي ضمن خدماتنا حاليًا. نقدر نراجع متطلباتك والفريق الفني يؤكد إمكانية تنفيذها. محتاج تعمل بيها إيه تحديدًا؟',
    en: 'Our current service information does not confirm that we offer this specific service. Our team can review the requirement and confirm feasibility. What would you need it to do?' },
};
const ORDER = ['UNKNOWN', 'CONFIRMED_NOT_OFFERED', 'PARTNER_DELIVERED', 'CONDITIONAL', 'DEMONSTRATED', 'CONFIRMED_OFFERED'];
// the entries a message is about, the most restrictive status first ("Salesforce CRM" is about crm-platforms before
// custom-crm); within a status the longer match is the more specific ("ربط جهاز البصمة" before "أودو")
export const capabilitiesIn = (text) => CAPABILITIES.map((c) => [c, (c.aliases.exec(text || '') || [''])[0].length]).filter(([, n]) => n)
  .sort(([a, n], [b, m]) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || m - n).map(([c]) => c);
// the instruction for this reply, decided before the model writes: only for entries that are not simply offered
export function capabilityRule(text) {
  const SAY = {
    UNKNOWN: (c) => `${c.name} is not confirmed either way: say the information available does not confirm that we offer it and that the team can review the requirement and confirm feasibility; never say we do it and never say we do not${c.alternatives ? `; you may mention ${c.alternatives}` : ''}`,
    CONFIRMED_NOT_OFFERED: (c) => `${c.name} is not offered: say plainly we do not provide it${c.alternatives ? ` and offer ${c.alternatives}` : ''}`,
    PARTNER_DELIVERED: (c) => `${c.name} comes through a specialised partner company, never our own team`,
    CONDITIONAL: (c) => `${c.name} is possible only after a feasibility and technical assessment, never promised (${c.restrictions})`,
    DEMONSTRATED: (c) => `${c.name} was shown only by an academic project: not a service on offer and not a client project`,
  };
  const list = capabilitiesIn(text).filter((c) => SAY[c.status]);
  return list.length ? `This message asks about: ${list.map((c) => SAY[c.status](c)).join('; ')}.` : '';
}
