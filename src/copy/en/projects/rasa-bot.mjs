export default {
  id: 'rasa-bot',
  status: 'live',
  visual: 'chat',
  shot: 'booking',
  industry: 'hospitality',
  sol: ['ai-agents'],
  tech: ['Rasa 3.6', 'Python', 'SQLite'],
  name: 'Restaurant reservation assistant',
  indName: 'Hospitality',
  summary: 'An Arabic and English chat assistant that checks which tables are free and books one.',
  challenge: 'Let guests check for a free table and book it by chat, in Arabic or English, with accuracy that is measured.',
  approach: 'Intent and entity models trained on Arabic and English examples, held-out data kept aside for honest accuracy, and end-to-end conversations tested in CI.',
  solution: 'A Rasa 3 assistant that checks availability and books a table, with its own small database of slots.',
  features: ['Arabic and English', 'Availability check', 'Table booking', 'End-to-end conversation tests'],
  results: ['92 automated tests', 'Held-out intent accuracy 0.918', '5 of 5 end-to-end conversations pass'],
  prev: 'A table booked by call or message waits for someone free to answer.',
  integ: ['SQLite slot database'],
  arch: [
    [
      'Chat',
      ['Arabic or English message'],
    ],
    [
      'Rasa 3.6',
      ['Intent and entity models', 'Dialogue policies'],
    ],
    [
      'Actions',
      ['Availability check', 'Booking'],
    ],
    [
      'Data',
      ['SQLite'],
    ],
  ],
};
