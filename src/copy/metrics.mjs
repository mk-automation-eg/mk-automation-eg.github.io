// The one source for every company figure on the site. Copy files write {{m.key}} and the build fills in
// the value (an { en, ar } value is picked by page language). An unknown key fails the build.
// Change a number here, rebuild, and it changes everywhere. Each entry says exactly what it measures.
export default {
  erps: {
    value: '25',
    def: 'ERP systems delivered by the founder, Marwan Khater, across all clients and sizes (company-wide ERPs and systems for smaller businesses).',
    source: 'Confirmed by the founder on 2026-11-30.',
  },
  tests: {
    value: '6,400',
    def: 'Automated tests across the two largest ERPs the founder delivered, combined (testsRetail + testsMfg). Not a per-project figure.',
    source: 'Portfolio and CV: 4,000+ and 2,400+ tests in the two Odoo 19 ERPs.',
  },
  testsAll: { value: '15,000', def: 'Automated tests across all the projects delivered under the founder’s lead, combined. It includes the two largest ERPs, which carry the tests figure (testsRetail + testsMfg).', source: 'Confirmed by the owner on 2026-12-01 (more than 15,000).' },
  testsRetail: { value: '4,000', def: 'Automated tests in the Odoo 19 ERP for the supermarket chain.', source: 'Portfolio.' },
  testsMfg: { value: '2,400', def: 'Automated tests in the Odoo 19 ERP for the manufacturer and distributor.', source: 'Portfolio.' },
  systems: {
    value: '25+',
    def: 'Systems delivered to clients under the founder’s lead: more than 25 in total, ERP systems and other business systems.',
    source: 'Confirmed by the owner on 2026-12-01.',
  },
  liveCases: { value: '6', def: 'Case studies on the site whose status is "Reached production" (client systems that went live at least once, confirmed by the owner). Open-source projects and prototypes are not counted.', source: 'Counted from site copy projects[].status.' },
  demos: { value: '13', def: 'Interactive demos in the home page demo lab (one per tab in src/app.js).', source: 'Counted from the site.' },
  odooVersions: { value: { en: '16-20', ar: '16-20' }, def: 'Odoo versions the team works with.', source: 'Founder experience: Odoo 16 (OdooBot), Odoo 19 (both large ERPs) and Odoo 20 (an accounting project), confirmed by the owner on 2026-12-01.' },
  odoobotTests: { value: '103', def: 'Distinct automated tests in the open-source OdooBot repository, all passing in the latest CI run: 59 logic + 44 Odoo (CI executes 122 because one Odoo test class is imported twice; parametrised logic cases count one each).', source: 'github.com/Marwankhater/AI_bot_for_odoo16 CI.' },
  faithfulness: { value: '0.96', def: 'Ragas faithfulness of the open-source RAG engine on its 24-case end-to-end evaluation.', source: 'enterprise-rag-engine README, evaluation run 46378980464.' },
  relevancy: { value: '0.91', def: 'Ragas answer relevancy of the open-source RAG engine on the same run.', source: 'enterprise-rag-engine README, evaluation run 46378980464.' },
};
