// Replays the hybrid search offline exactly as the staging Worker runs it: the meaning index read once from staging's
// D1 (kb_index, the int8 vectors of this knowledge-base version) and the questions' bge-m3 embeddings fetched once
// through the evaluation's embed requests (tests/collect-vectors.mjs). retrieve() then runs unchanged with a D1 and an
// AI binding that answer from those files, so a decision strategy is measured on hundreds of questions for 0 neurons.
// A question with no stored embedding throws: a replay never silently falls back to words alone.
import { readFileSync } from 'node:fs';
import KB from '../worker/kb.js';

export function replayEnv(indexFile, vectorsFile) {
  const index = JSON.parse(readFileSync(indexFile, 'utf8'));
  if (index.hash !== KB.hash) throw new Error(`the index is for knowledge base ${index.hash}, this one is ${KB.hash}`);
  const vectors = new Map(Object.entries(JSON.parse(readFileSync(vectorsFile, 'utf8')).vectors));
  const statement = (sql) => ({
    bind: () => statement(sql),
    run: async () => ({}),
    all: async () => ({ results: /FROM kb_index/.test(sql) ? index.rows : [] }),
  });
  return {
    DB: { prepare: statement, batch: async () => [] },
    AI: { run: async (_model, { text }) => ({ data: text.map((t) => { const v = vectors.get(t); if (!v) throw new Error(`no stored embedding for: ${t.slice(0, 60)}`); return v; }) }) },
  };
}
