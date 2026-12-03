// Collects the raw no-answer signals once from a staging Worker for the development and validation sets only (never
// the hidden set): per question the hybrid result, the best keyword score and its coverage, and the top 10 of the
// keyword and meaning rankings with their scores. The strategies are then compared offline (tests/weak-strategies.mjs)
// without spending neurons.
// About 90 question embeddings (about 3 neurons).
//   MARIO_URL=<staging>/chat MARIO_EVAL_KEY=<key> node tests/collect-signals.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const URL_ = process.env.MARIO_URL, KEY = process.env.MARIO_EVAL_KEY;
if (!URL_ || !KEY || !/staging/.test(URL_)) { console.error('set MARIO_URL (a staging Worker) and MARIO_EVAL_KEY'); process.exit(2); }
const load = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const rows = [];
for (const [set, file] of [['development', './retrieval-dev.json'], ['validation', './retrieval-validation.json']]) {
  for (const { q, good, project } of load(file)) {
    const r = await fetch(URL_, { method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'x-mario-eval': KEY, 'x-mario-retrieve-only': '1', 'x-mario-search': 'hybrid' }, body: JSON.stringify({ v: 2, messages: [{ role: 'user', content: q }] }) });
    const d = (await r.json().catch(() => ({}))).debug;
    if (!d || !d.by.meaning || !d.scores.top) { console.error(`the meaning search did not answer (${r.status}): stopping`); process.exit(3); }
    rows.push({ set, q, good, project, sources: d.sources, weak: d.weak, scores: d.scores });
  }
}
// one question a line; committed, so tests/weak-detection.mjs replays the decision without staging
writeFileSync(new URL('./weak-signals-devval.json', import.meta.url), `{"at":"${new Date().toISOString()}","rows":[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]}\n`);
console.log(`collected ${rows.length} questions (${rows.filter((r) => !r.good.length).length} unrelated)`);
