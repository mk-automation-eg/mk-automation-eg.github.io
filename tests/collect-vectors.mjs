// Fetches bge-m3 embeddings once from a staging Worker (signed evaluation requests, 20 texts a request) for the
// development sets, the validation set, the diagnostic set (the inspected 3.1 hidden set) and the capability catalog,
// never a hidden set: tests/replay.mjs then replays the search offline. Texts already stored are skipped, so a second
// run costs nothing. About 0.023 neurons a question.
//   MARIO_URL=<staging>/chat MARIO_EVAL_KEY=<key> node tests/collect-vectors.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { CAPABILITIES } from '../worker/capabilities.js';

const URL_ = process.env.MARIO_URL, KEY = process.env.MARIO_EVAL_KEY;
if (!URL_ || !KEY || !/staging/.test(URL_)) { console.error('set MARIO_URL (a staging Worker) and MARIO_EVAL_KEY'); process.exit(2); }
const load = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const OUT = new URL('./evidence/vectors.json', import.meta.url);
const store = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { model: '', vectors: {} };
// the text exactly as the Worker embeds it (rag.js: the question, cut at 1500 characters)
const texts = [...new Set([
  ...['./retrieval-dev.json', './retrieval-validation.json', './retrieval-hidden.json', './retrieval-dev2.json'].flatMap((f) => load(f).map((x) => x.q)),
  ...CAPABILITIES.map((c) => c.description),
].map((t) => t.slice(0, 1500)))].filter((t) => !store.vectors[t]);
console.log(`${texts.length} texts to embed`);
for (let i = 0; i < texts.length; i += 20) {
  const batch = texts.slice(i, i + 20);
  const r = await fetch(URL_, { method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'x-mario-eval': KEY, 'x-mario-embed': '1' }, body: JSON.stringify({ texts: batch }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !Array.isArray(j.vectors) || j.vectors.length !== batch.length) { console.error(`staging answered ${r.status} ${JSON.stringify(j).slice(0, 200)}: stopping, ${i} stored`); break; }
  store.model = j.model;
  batch.forEach((t, k) => { store.vectors[t] = j.vectors[k]; });
  mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ ...store, at: new Date().toISOString() }));
}
console.log(`stored ${Object.keys(store.vectors).length} embeddings (${store.model})`);
