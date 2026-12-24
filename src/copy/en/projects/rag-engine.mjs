export default {
  id: 'rag-engine',
  status: 'live',
  visual: 'code',
  name: 'Enterprise RAG engine',
  industry: 'enterprise',
  indName: 'Any industry',
  sol: ['ai-agents', 'custom-software'],
  summary: 'Answers from company documents and a sales database together, respecting who is allowed to see what. In use at MK Automation.',
  challenge: 'Staff need answers from company documents and from a sales database together, without seeing anything they are not allowed to see.',
  approach: 'Retrieval quality and answer quality are measured separately, and an evaluation gate in CI blocks changes that make answers worse.',
  solution: 'Vector and keyword search in PostgreSQL with access control in the query, a cross-encoder reranker, read-only text-to-SQL, and an agent that grades its evidence and verifies its claims before answering.',
  features: ['Hybrid search with access control', 'Cross-encoder reranker', 'Read-only text-to-SQL', 'Answers with citations'],
  results: [
    'Ragas faithfulness {{m.faithfulness}}',
    'Answer relevancy {{m.relevancy}}',
    'Right passage in the top five for every answerable test question',
    'No access leaks',
  ],
  tech: ['FastAPI', 'PostgreSQL', 'pgvector', 'Redis', 'LangGraph'],
  prev: 'Answers from documents and from the sales database needed different tools and ignored who was asking.',
  integ: ['PostgreSQL with pgvector', 'Redis cache', 'Language model API'],
  arch: [
    [
      'Question',
      ['User with access rights'],
    ],
    [
      'Retrieval',
      ['Vector + keyword search', 'Access control in SQL', 'Reranker'],
    ],
    [
      'Agent',
      ['LangGraph: route, grade, verify'],
    ],
    [
      'Quality',
      ['Ragas evaluation gate in CI'],
    ],
  ],
};
