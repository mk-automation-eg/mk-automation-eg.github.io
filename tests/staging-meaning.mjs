// The meaning (bge-m3) and hybrid search measured once on staging, guarded because Workers AI's daily neurons are
// shared with production. Step 1: one records-only request starts the index build (about 300 neurons, once: rag.js
// allows two builds a day). Step 2: wait up to 3 minutes for the meaning search to answer; the waiting requests cost
// nothing while the index is not ready. If it never answers, stop: no retry, no measurement (read the Worker log).
// Step 3: tests/retrieval.mjs on the deployed version (about 440 question embeddings, about 10 neurons).
//   MARIO_URL=https://mk-mario-staging.<account>.workers.dev/chat MARIO_EVAL_KEY=<key> node tests/staging-meaning.mjs
import { spawnSync } from 'node:child_process';

const URL_ = process.env.MARIO_URL, KEY = process.env.MARIO_EVAL_KEY;
if (!URL_ || !KEY || !/staging/.test(URL_)) { console.error('set MARIO_URL (a staging Worker) and MARIO_EVAL_KEY'); process.exit(2); }
const POLLS = Number(process.env.POLLS || 18), EVERY = Number(process.env.EVERY_MS || 10000);
const ask = async () => {
  const r = await fetch(URL_, { method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'x-mario-eval': KEY, 'x-mario-retrieve-only': '1' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'المخزون بين الفروع مش مظبوط' }] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.debug) throw new Error(`staging answered ${r.status}`);
  return j.debug;
};

let d = await ask();
for (let i = 0; !d.by.meaning && i < POLLS; i++) {
  await new Promise((r) => setTimeout(r, EVERY));
  d = await ask();
  console.log(`${new Date().toISOString().slice(11, 19)} meaning search ${d.by.meaning ? 'answers' : 'not ready'}`);
}
if (!d.by.meaning) {
  console.error('the meaning index was not built: stopping without a measurement (no retry). Check `npx wrangler tail --env staging`, then turn the AI binding off.');
  process.exit(3);
}
console.log('meaning search answers: measuring keyword, meaning and hybrid on every set');
const r = spawnSync(process.execPath, ['tests/retrieval.mjs'], { stdio: 'inherit', env: process.env });
process.exit(r.status);
