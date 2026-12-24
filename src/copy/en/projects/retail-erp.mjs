export default {
  id: 'retail-erp',
  status: 'live',
  visual: 'erp',
  shot: 'attendance',
  name: 'HR and payroll system for a supermarket chain',
  industry: 'retail',
  indName: 'Retail',
  sol: [
    'erp-odoo',
    'business-automation',
    'system-integration'
  ],
  summary: 'Fingerprint attendance, weekly rosters, overtime, leave and payroll for every branch of a growing chain, in one system.',
  challenge: 'A growing chain needed attendance, rosters, leave, payroll and hiring for every branch in one place, with each branch seeing only its own people.',
  approach: 'Requirements gathered with the client’s team, the system delivered as custom Odoo modules, and automated tests running in CI on every change through to go-live.',
  solution: 'An HR system on Odoo 19 Community: a small program in each branch reads the fingerprint devices, payroll is built on attendance and rosters, and each branch has its own access.',
  features: [
    'Fingerprint attendance from every branch',
    'Weekly rosters and overtime',
    'Leave and approvals',
    'Payroll with advances and deductions',
    'Travel allowance',
    'Hiring, with a jobs site',
    'Access per branch, so each one sees only its own people'
  ],
  results: ['16 custom modules', 'More than {{m.testsRetail}} automated tests'],
  tech: [
    'Odoo 19 Community',
    'Python',
    'PostgreSQL',
    'OCA payroll',
    'Docker',
    'GitHub Actions'
  ],
  demo: 'retail',
  prev: 'Attendance, rosters and payroll were handled branch by branch, outside one shared system.',
  integ: [
    'Fingerprint devices in each branch',
    'Jobs site'
  ],
  arch: [
    [
      'Branches',
      [
        'Fingerprint devices',
        'Weekly rosters'
      ]
    ],
    [
      'Integration',
      [
        'A program in each branch',
        'Jobs site'
      ]
    ],
    [
      'ERP',
      [
        'Odoo 19, 16 custom modules',
        'PostgreSQL'
      ]
    ],
    [
      'Quality',
      [
        '{{m.testsRetail}}+ automated tests',
        'CI on GitHub Actions',
        'Docker'
      ]
    ]
  ],
  metaTitle: 'HR and Payroll for a Supermarket Chain on Odoo 19',
};
