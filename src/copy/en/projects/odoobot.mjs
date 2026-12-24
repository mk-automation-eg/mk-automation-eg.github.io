export default {
  id: 'odoobot',
  status: 'live',
  visual: 'chat',
  shot: 'odoobot',
  name: 'OdooBot: an AI assistant inside Odoo',
  industry: 'enterprise',
  indName: 'Any industry',
  sol: ['ai-agents', 'erp-odoo'],
  summary: 'Type a request in Odoo chat; it finds the real records, shows the total with tax, and saves only after you confirm.',
  challenge: 'Creating quotations and records in Odoo takes many clicks for simple requests.',
  approach: 'Every action goes through a confirmation step and runs with the user’s own permissions.',
  solution: 'Type a request in Odoo chat. The assistant finds the real customer and product, shows the total with tax, and saves only after you confirm.',
  features: ['Quotations and orders from chat', 'Matches real customers and products', 'Totals with tax computed by Odoo', 'Saves only after confirmation'],
  results: ['{{m.odoobotTests}} automated tests in CI'],
  tech: ['Odoo 16', 'LLaMA 3.3', 'Groq', 'Python'],
  prev: 'Simple requests took many clicks through Odoo screens.',
  integ: ['Odoo 16 chat', 'Language model via Groq'],
  arch: [
    [
      'Chat',
      ['Odoo 16 discuss'],
    ],
    [
      'Assistant',
      ['LLaMA 3.3 via Groq'],
    ],
    [
      'Checks',
      ['Real customer and product match', 'Confirmation step'],
    ],
    [
      'ERP',
      ['Records saved as the user'],
    ],
  ],
};
