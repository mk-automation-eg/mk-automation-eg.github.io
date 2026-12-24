// The one source for every company figure on the site. Copy files write {{m.key}} and the build fills in
// the value (an { en, ar } value is picked by page language). An unknown key fails the build.
// Change a number here, rebuild, and it changes everywhere. Each entry says exactly what it measures.
export default {
  projects: {
    value: '25',
    def: 'Completed projects delivered to clients, of every kind (ERP systems, websites, mobile apps, AI agents and integrations), by the MK Automation team under the founder’s lead. Replaces the earlier "25 ERP systems" and "25+ systems" figures.',
    source: 'Confirmed by the owner on 2026-12-03.',
  },
  tests: {
    value: '6,400',
    def: 'Automated tests across the two largest ERPs the founder delivered, combined (testsRetail + testsMfg). Not a per-project figure.',
    source: 'Portfolio and CV: 4,000+ and 2,400+ tests in the two Odoo 19 ERPs.',
  },
  testsAll: { value: '15,000', def: 'Automated tests across all the projects delivered under the founder’s lead, combined. It includes the two largest ERPs, which carry the tests figure (testsRetail + testsMfg).', source: 'Confirmed by the owner on 2026-12-01 (more than 15,000).' },
  testsRetail: { value: '4,000', def: 'Automated tests in the Odoo 19 HR and payroll system for the supermarket chain.', source: 'Portfolio.' },
  testsMfg: { value: '2,400', def: 'Automated tests in the Odoo 19 ERP for the manufacturer and distributor.', source: 'Portfolio.' },
  liveCases: { value: '11', def: 'Case studies on the site whose status is "Reached production": systems built for clients, and the ones MK Automation runs itself. The owner confirmed on 2026-12-17 that every one of them is in production.', source: 'Counted from site copy projects[].status.' },
  hrCompanies: { value: '5', def: 'Companies where our HR and payroll systems are in use.', source: 'Confirmed by the owner on 2026-12-24.' },
  demos: { value: '13', def: 'Interactive demos in the home page demo lab (one per tab in src/app/demos).', source: 'Counted from the site.' },
  odooVersions: { value: { en: '16-20', ar: '16-20' }, def: 'Odoo versions the team works with.', source: 'Founder experience: Odoo 16 (OdooBot), Odoo 19 (both large ERPs) and Odoo 20 (an accounting project), confirmed by the owner on 2026-12-01.' },
  odoobotTests: { value: '103', def: 'Distinct automated tests in the open-source OdooBot repository, all passing in the latest CI run: 59 logic + 44 Odoo (CI executes 122 because one Odoo test class is imported twice; parametrised logic cases count one each).', source: 'github.com/Marwankhater/AI_bot_for_odoo16 CI.' },
  faithfulness: { value: '0.96', def: 'Ragas faithfulness of the open-source RAG engine on its 24-case end-to-end evaluation.', source: 'enterprise-rag-engine README, evaluation run 46378980464.' },
  relevancy: { value: '0.91', def: 'Ragas answer relevancy of the open-source RAG engine on the same run.', source: 'enterprise-rag-engine README, evaluation run 46378980464.' },
};
