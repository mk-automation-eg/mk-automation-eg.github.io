export default {
  id: 'smb-erp',
  status: 'live',
  visual: 'erp',
  name: 'ERP systems for smaller businesses',
  industry: 'hospitality',
  indName: 'Retail, hospitality and education',
  ind: ['retail', 'hospitality', 'education'],
  sol: ['erp-odoo', 'custom-software'],
  summary: 'A cinema, a library and retail shops moved from paper and spreadsheets to a system built for each.',
  challenge: 'A cinema, a library and retail shops each ran their daily work on paper and spreadsheets.',
  approach: 'Each business started with a requirements meeting, and its system was configured and extended for its own daily work.',
  solution: 'A system for each one covering sales, stock, bookings and accounting, from the first requirements meeting to go-live.',
  features: ['Sales and stock', 'Bookings', 'Accounting', 'Set up for each business'],
  results: ['Each one reached production'],
  tech: ['Odoo', 'Python', 'PostgreSQL'],
  prev: 'Daily work ran on paper and spreadsheets.',
  integ: [],
  arch: [
    [
      'Business',
      ['Cinema', 'Library', 'Retail shops'],
    ],
    [
      'ERP',
      ['Odoo', 'PostgreSQL'],
    ],
    [
      'Modules',
      ['Sales', 'Stock', 'Bookings', 'Accounting'],
    ],
  ],
};
