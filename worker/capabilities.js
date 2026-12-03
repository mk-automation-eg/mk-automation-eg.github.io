// What MK Automation offers, from the knowledge base and Mario's instructions only (3 December 2026). Every entry
// names its evidence: knowledge-record ids (worker/kb.js) or a line of persona.js / guard.js. Nothing here is inferred
// from a project title. A service the evidence does not mention is UNKNOWN, never "not offered": only the owner can
// say the company does not do something, and the entries marked owner: true are the exact questions for him.
//   CONFIRMED_OFFERED   a service the site states it provides
//   DEMONSTRATED        shown by a documented project (what the project records say, no more)
//   CONDITIONAL         possible after a technical assessment, or a choice made with the client; never promised
//   CONFIRMED_NOT_OFFERED  the evidence states the company does not do it
//   UNKNOWN             no evidence either way; Mario says the information does not confirm it
// `text` is what the meaning search compares a question with (English and Arabic in one line, as bge-m3 reads both).
export const CAPABILITIES = [
  // services the site states (the /solutions/ pages, /websites/, /pricing/)
  { id: 'custom-software', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.custom-software.0', 'site.solutions.custom-software.1'], text: 'Custom business software, internal tools, workflow systems, customer portals and backends built for a company. برمجة سيستم مخصوص للشركة' },
  { id: 'erp-odoo', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.erp-odoo.0', 'site.solutions.erp-odoo.9', 'site.home.11'], text: 'Odoo ERP implementation on Odoo Community: sales, inventory, purchasing, accounting, HR, payroll, multi-branch, data migration, training and go-live. تطبيق نظام اودو ERP للحسابات والمخازن والمرتبات والفروع' },
  { id: 'erp-custom-modules', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.erp-odoo.10', 'site.solutions.erp-odoo.28'], text: 'Custom Odoo modules and customisation of an existing Odoo system. تعديل وبرمجة موديولات اودو' },
  { id: 'ai-agents', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.ai-agents.0', 'site.solutions.ai-agents.8', 'site.solutions.ai-agents.9', 'site.solutions.ai-agents.11'], text: 'AI agents and chatbots: WhatsApp agents, voice and phone agents, support automation, answers from company documents (RAG). بوت واتساب وذكاء اصطناعي يرد على العملاء' },
  { id: 'ai-agents-for-erp', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.ai-agents-for-erp.0', 'site.solutions.ai-agents-for-erp.14'], text: 'AI assistants connected to the ERP that answer from live data and create records after the user confirms. مساعد ذكاء اصطناعي جوه الـ ERP' },
  { id: 'business-automation', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.business-automation.0', 'site.solutions.business-automation.8'], text: 'Business process automation: approval workflows, automatic reports, reminders and alerts on WhatsApp and email. أتمتة الموافقات والتقارير والتنبيهات' },
  { id: 'web-mobile', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.web-mobile.0', 'site.websites.0', 'site.websites.22'], text: 'Company websites, web apps, dashboards and Android and iPhone mobile apps in Arabic and English, set up on Google Search and Maps. تصميم مواقع وتطبيقات موبايل للشركات' },
  { id: 'business-intelligence', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.business-intelligence.0', 'site.solutions.business-intelligence.8'], text: 'Business intelligence: dashboards, KPIs, data pipelines and reports from the company data. داشبورد وتقارير ومؤشرات أداء' },
  { id: 'system-integration', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.system-integration.0', 'site.solutions.system-integration.11', 'site.solutions.erp-odoo.17'], text: 'System integration and APIs: connecting ERP, POS, attendance devices, payments, WhatsApp and other systems. ربط الأنظمة ببعض وربط الكاشير وأجهزة البصمة' },
  { id: 'consulting', status: 'CONFIRMED_OFFERED', evidence: ['site.solutions.custom-software.23', 'site.solutions.custom-software.24', 'site.solutions.erp-odoo.25'], text: 'Business analysis, requirements, fit-gap study and solution architecture before building. تحليل احتياجات ودراسة قبل التنفيذ' },
  { id: 'support', status: 'CONFIRMED_OFFERED', evidence: ['site.pricing.13', 'site.websites.21'], text: 'Support and maintenance after go-live, optional and priced separately. دعم فني وصيانة بعد التشغيل' },
  // documented projects (what they show; the projects themselves are in the knowledge base and persona.js CASES)
  { id: 'project-delivered', status: 'DEMONSTRATED', evidence: ['retail-erp', 'mfg-erp', 'hq-hr', 'web-apps', 'mgmt-agent', 'order-agents', 'smb-erp', 'odoobot', 'rag-engine', 'rasa-bot'], text: 'Delivered projects: supermarket chain ERP, manufacturing ERP, HR for a headquarters, Egyptian tax accounting, WhatsApp management agent, ordering and booking agents, small business systems, OdooBot, RAG engine, Rasa bot. مشاريع اتسلمت قبل كده' },
  { id: 'computer-vision-academic', status: 'DEMONSTRATED', evidence: ['computer-vision.video-face-screening'], text: 'Computer vision: deepfake video screening, an academic project, not a delivered service. رؤية بالكمبيوتر مشروع أكاديمي' },
  // possible after an assessment, never promised
  { id: 'hosting', status: 'CONDITIONAL', evidence: ['persona.js: hosting rule', 'guard.js: hosting', 'site.pricing.13'], text: 'Hosting, servers and cloud: where the system runs is decided with the client after the technical review; hosting is paid to the provider the client chooses. استضافة وسيرفرات وكلاود' },
  { id: 'local-ai-models', status: 'CONDITIONAL', evidence: ['ai.hosted-vs-local-models', 'guard.js: privacy'], text: 'Running AI language models locally on the company servers instead of a hosted provider, depending on hardware and needs. تشغيل موديل ذكاء اصطناعي على سيرفر الشركة' },
  { id: 'integration-without-api', status: 'CONDITIONAL', evidence: ['site.solutions.system-integration.1'], text: 'Integrating a system that has no API, through database or file access where safe; some vendors restrict integration. ربط سيستم ملوش API' },
  { id: 'odoo-enterprise-features', status: 'CONDITIONAL', evidence: ['site.home.11', 'site.solutions.erp-odoo.32', 'site.insights.odoo-community-vs-enterprise.3'], text: 'Features that exist only in Odoo Enterprise (full accounting, payroll app, Studio, mobile apps): budget for Enterprise or plan community or custom modules. مميزات اودو انتربرايز' },
  // the evidence says the company does not do these
  { id: 'train-on-client-data', status: 'CONFIRMED_NOT_OFFERED', evidence: ['site.solutions.ai-agents.32'], text: 'Training AI models on the client company data. تدريب موديل ذكاء اصطناعي على بيانات العميل' },
  // no evidence either way: the owner decides (owner: true). Neighbouring requests visitors make; listed so Mario does
  // not stretch an unrelated record to fit, not as a statement that the company refuses them
  { id: 'hardware', status: 'UNKNOWN', owner: true, evidence: [], text: 'Selling or supplying hardware: computers, laptops, servers, printers, POS terminals, fingerprint devices, cameras. بيع أجهزة كمبيوتر ولابتوب وطابعات وكاشير' },
  { id: 'it-infrastructure', status: 'UNKNOWN', owner: true, evidence: [], text: 'IT infrastructure and support: networks, cabling, Wi-Fi, CCTV installation, fixing computers, IT helpdesk. شبكات وكاميرات مراقبة وصيانة كمبيوتر' },
  { id: 'cybersecurity', status: 'UNKNOWN', owner: true, evidence: [], text: 'Cybersecurity services: penetration testing, security audits, antivirus, firewall management, hacking investigation. اختبار اختراق وأمن معلومات' },
  { id: 'design-marketing', status: 'UNKNOWN', owner: true, evidence: [], text: 'Graphic design, logos, branding, social media management, paid ads and digital marketing campaigns. تصميم لوجو وتسويق وإعلانات سوشيال ميديا' },
  { id: 'games', status: 'UNKNOWN', owner: true, evidence: [], text: 'Video game and mobile game development. برمجة ألعاب موبايل' },
  { id: 'other-erp', status: 'UNKNOWN', owner: true, evidence: [], text: 'Implementing ERP systems other than Odoo: SAP, Oracle, Microsoft Dynamics. تطبيق SAP أو اوراكل' },
  { id: 'outsourced-operations', status: 'UNKNOWN', owner: true, evidence: [], text: 'Doing the client’s operations as a service: bookkeeping and tax filing, payroll processing, data entry, recruitment and staffing. مسك دفاتر وتقديم إقرارات وإدخال بيانات وتوظيف' },
  { id: 'courses', status: 'UNKNOWN', owner: true, evidence: [], text: 'Courses and training for individuals: learning programming, Odoo or AI. كورسات تعليم برمجة' },
];
