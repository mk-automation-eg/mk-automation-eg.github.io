export default {
  id: 'order-agents',
  status: 'live',
  visual: 'chat',
  shot: 'order',
  name: 'Ordering, booking and voice agents',
  industry: 'hospitality',
  indName: 'Hospitality',
  sol: ['ai-agents', 'system-integration'],
  summary: 'WhatsApp agents that take orders and bookings and write them into the client’s system, and a voice agent that talks with customers.',
  challenge: 'Busy businesses were losing orders and bookings in chats and could not answer every customer by phone.',
  approach: 'Each WhatsApp agent was connected to the client’s own system, so orders and bookings are written directly where the team works.',
  solution: 'WhatsApp agents that take orders and bookings and write them into the client’s system, including one that takes a restaurant’s customer orders, and a voice agent that communicates with customers by voice.',
  features: ['Orders in Arabic on WhatsApp', 'Bookings into free slots', 'A voice agent that talks with customers', 'Written into the client’s system'],
  results: ['All reached production'],
  tech: ['LLMs', 'Voice AI', 'WhatsApp', 'ERP integration'],
  demo: 'rest',
  prev: 'Orders and bookings arrived by chat and were written down by hand, and customer calls waited for staff.',
  integ: ['WhatsApp', 'Phone line', 'The client’s own system'],
  arch: [
    [
      'Channel',
      ['WhatsApp', 'Phone calls'],
    ],
    [
      'Agent',
      ['Language model', 'Voice AI'],
    ],
    [
      'System',
      ['Client’s ordering or booking system'],
    ],
    [
      'Output',
      ['Confirmed orders and bookings'],
    ],
  ],
};
