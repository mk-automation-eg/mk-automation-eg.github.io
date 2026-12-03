// Calibrates the "no good record" (weak) thresholds on staging from the development and validation sets only (never
// the hidden set): for each question, the best keyword score, its coverage and the best meaning similarity, then the
// meaning threshold that catches the most unrelated questions while flagging few answerable ones. About 90 question
// embeddings (about 3 neurons). Prints the table and the chosen value; writes nothing to the code.
//   MARIO_URL=<staging>/chat MARIO_EVAL_KEY=<key> node tests/calibrate-weak.mjs
import { readFileSync } from 'node:fs';

const URL_ = process.env.MARIO_URL, KEY = process.env.MARIO_EVAL_KEY;
if (!URL_ || !KEY || !/staging/.test(URL_)) { console.error('set MARIO_URL (a staging Worker) and MARIO_EVAL_KEY'); process.exit(2); }
const load = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const set = [...load('./retrieval-dev.json'), ...load('./retrieval-validation.json')];
const rows = [];
for (const { q, good } of set) {
  const r = await fetch(URL_, { method: 'POST', headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'x-mario-eval': KEY, 'x-mario-retrieve-only': '1' }, body: JSON.stringify({ messages: [{ role: 'user', content: q }] }) });
  const d = (await r.json()).debug;
  if (!d || !d.by.meaning || d.scores.meaning === null) { console.error('the meaning search did not answer: stopping'); process.exit(3); }
  rows.push({ answerable: good.length > 0, ...d.scores });
}
const ans = rows.filter((r) => r.answerable), no = rows.filter((r) => !r.answerable);
const fmt = (a) => a.map((r) => r.meaning).sort((x, y) => x - y).map((x) => x.toFixed(3)).join(' ');
console.log(`answerable (${ans.length}) meaning: ${fmt(ans)}`);
console.log(`unrelated (${no.length}) meaning: ${fmt(no)}`);
// rule: weak when the meaning similarity is under T, or when the words are weak and the meaning is under T + 0.05
const wordsWeak = (r) => r.words < 4 || (r.words < 10 && r.coverage < 0.45);
const weakAt = (r, t) => r.meaning < t || (wordsWeak(r) && r.meaning < t + 0.05);
let best = null;
for (let t = 0.3; t <= 0.7; t += 0.005) {
  const caught = no.filter((r) => weakAt(r, t)).length, falseWeak = ans.filter((r) => weakAt(r, t)).length;
  // at most 5% of answerable questions flagged; among those, catch the most unrelated ones, then the lower threshold
  if (falseWeak <= Math.floor(ans.length * 0.05) && (!best || caught > best.caught)) best = { t: +t.toFixed(3), caught, falseWeak };
}
console.log(`chosen: meaning threshold ${best.t}: catches ${best.caught}/${no.length} unrelated, flags ${best.falseWeak}/${ans.length} answerable`);
