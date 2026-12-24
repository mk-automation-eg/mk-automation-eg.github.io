export default {
  id: 'mgmt-agent',
  status: 'live',
  visual: 'chat',
  name: 'WhatsApp agent for management',
  industry: 'enterprise',
  indName: 'Enterprise',
  sol: ['ai-agents', 'business-intelligence'],
  summary: 'Managers ask about sales, stock and branch figures on WhatsApp and get the answer from the ERP, plus a morning summary and alerts.',
  challenge: 'Managers had to call or message staff to get basic figures from the ERP.',
  approach: 'The agent was connected to live ERP data, with answers checked against the system and actions confirmed before they run.',
  solution: 'A WhatsApp agent that answers questions about the ERP figures it is connected to, sends a morning summary and alerts when a number looks off. Alongside it, an assistant inside Odoo 16 that turns Arabic and English requests into checked ERP actions.',
  features: ['Answers from live ERP data', 'Morning summary on WhatsApp', 'Alerts when a figure looks off', 'Arabic and English'],
  results: ['Answers from live ERP data', 'Arabic and English'],
  tech: ['LLMs', 'WhatsApp', 'Odoo 16', 'LLaMA 3.3', 'Groq'],
  demo: 'mgr',
  prev: 'Managers called or messaged staff to get figures out of the ERP.',
  integ: ['WhatsApp', 'The company ERP', 'Odoo 16 chat'],
  arch: [
    [
      'Channel',
      ['WhatsApp', 'Odoo chat'],
    ],
    [
      'Agent',
      ['LLaMA 3.3 via Groq', 'Checks before actions'],
    ],
    [
      'Data',
      ['Live ERP figures'],
    ],
    [
      'Output',
      ['Answers', 'Morning summary', 'Alerts'],
    ],
  ],
};
