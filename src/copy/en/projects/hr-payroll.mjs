export default {
  id: 'hr-payroll',
  status: 'live',
  visual: 'erp',
  shot: 'payroll',
  shots: [
    [
      'law',
      'The Labour Law limits and the insurance shares, on a screen HR can change when the law does'
    ],
    [
      'attendance',
      'Attendance for every employee: lateness, forgotten punches, absence and permissions'
    ],
    [
      'payslips',
      'Every payslip of the month in one list: gross, insurance, tax and net'
    ],
    [
      'payslip',
      'One payslip, with the days and deductions behind the net figure'
    ]
  ],
  name: 'Complete HR and payroll system for a group of companies',
  metaTitle: 'HR and Payroll System, Egyptian Labour Law',
  industry: 'enterprise',
  indName: 'Group of companies',
  ind: ['enterprise', 'services'],
  sol: ['erp-odoo', 'business-automation', 'custom-software'],
  summary: 'Payroll worked out on the rules of Egyptian Labour Law 14 of 2025, from the same system that holds attendance, leave, advances and penalties.',
  challenge: 'Payroll depends on attendance, leave, permissions, advances and penalties. Kept apart, they have to be collected and checked by hand every month.',
  approach: 'Each rule was agreed with the HR team, then built and covered by an automated test: the financial month, grace minutes, permission balance, penalty limits and approvals.',
  solution: 'A head-office HR system on Odoo 20 Community: employee files, fingerprint attendance, leave and permissions, approvals along the manager chain, payroll, end-of-service settlement, and a bilingual careers site with a hiring pipeline. There is no Odoo Enterprise licence per user.',
  features: [
    'The month’s payslips for every site, created in one step',
    'Attendance, approved leave, permissions and advance instalments read straight from their records',
    'Social insurance and salary tax worked out on each payslip',
    'Checks before confirming: missing data, penalty limits, advance share of the wage',
    'No payslips for a site whose attendance month is still open',
    'Two signatures on the month’s total, and nobody approves their own request',
    'Salary sheet, insurance and tax files to export',
    'End-of-service settlement',
    'Employees read their own payslips',
  ],
  results: ['In production since November 2026', 'More than 2,200 automated test functions'],
  tech: ['Odoo 20 Community', 'Python', 'PostgreSQL', 'OCA payroll'],
  prev: 'Attendance, leave, advances and penalties each fed the salary sheet separately.',
  integ: ['Fingerprint devices, through an agent on site', 'Careers website'],
  arch: [
    ['Inputs', ['Fingerprint attendance', 'Leave and permissions', 'Advances and penalties']],
    ['Rules', ['Financial month', 'Manager approvals', 'Month close per site']],
    ['Payroll', ['Payslips', 'Insurance and salary tax', 'Checks before confirming']],
    ['Output', ['Salary sheet', 'Insurance and tax files', 'Employee payslips']],
  ],
  hero: [
    'attendance',
    'payslip'
  ],
  demo: 'hr',
  parts: [
    [
      'How does payroll follow Egyptian labour law?',
      'The rules are part of the payroll itself. The limits and shares sit on one settings screen, to be reviewed with the company’s lawyer and changed when the law changes.',
      [
        [
          'Penalties',
          'At most five days’ wage in a month, under Article 143 of Labour Law 14 of 2025. Anything above the limit is not deducted.'
        ],
        [
          'Advances',
          'When an advance is repaid in instalments, each one is checked against 10% of the wage, under Article 113.'
        ],
        [
          'Sick leave',
          '75% of the wage for the first 90 days, then 85%, as Social Insurance Law 148 of 2019 sets.'
        ],
        [
          'Social insurance',
          'The employee’s share and the company’s, between the lowest and highest insurance wage, for insured employees.'
        ],
        [
          'Salary tax',
          'Yearly brackets and the personal exemption of Income Tax Law 91 of 2005 as amended in 2024, with a tax file to export.'
        ],
        [
          'End of service',
          'A settlement for the final month: unused leave, what is left of an advance, and what is owed both ways.'
        ]
      ]
    ],
    [
      'What else does the HR system do?',
      'Payroll reads its figures from these records, so nothing is typed twice.',
      [
        [
          'Employee files',
          'Contracts, job, documents, wage changes and moves between sites.'
        ],
        [
          'Attendance',
          'Fingerprint punches turned into days: on time, late, on permission, absent or a forgotten punch.'
        ],
        [
          'Leave and permissions',
          'Balances, official holidays, and requests each employee makes from their own account.'
        ],
        [
          'Violations',
          'The employee is told, has time to reply, and the decision keeps its reason.'
        ],
        [
          'Approvals',
          'They follow the manager chain, and nobody approves their own request.'
        ],
        [
          'Hiring',
          'A careers site in Arabic and English, with stages for each applicant.'
        ]
      ]
    ]
  ],
};
