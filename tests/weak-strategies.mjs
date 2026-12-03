// Compares five "no good record" (weak) strategies offline on the signals tests/collect-signals.mjs saved from staging
// (tests/weak-signals-devval.json, committed: development and validation questions only): each strategy's thresholds are fitted on the development set only, then
// measured unchanged on the validation set. The hidden set is never read here. No neurons are spent.
//   node tests/weak-strategies.mjs
import { readFileSync } from 'node:fs';
import { signalsOf, isWeak } from '../worker/rag.js';

const { rows } = JSON.parse(readFileSync(new URL('./weak-signals-devval.json', import.meta.url), 'utf8'));
const data = rows.map((r) => ({ set: r.set, answerable: r.good.length > 0, q: r.q, ...signalsOf(r.scores) }));
const dev = data.filter((r) => r.set === 'development'), val = data.filter((r) => r.set === 'validation');

const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(4));
const M = range(0.40, 0.60, 0.005), WC = range(0, 20, 0.5);
const STRATEGIES = {
  // 1. the rule in production code since 3 December (meaning threshold, a little higher with weak words); not refitted
  threshold: { grid: [{}], weak: (s) => s.m < 0.475 || (s.wordsWeak && s.m < 0.525) },
  // 2. a clear winner: weak when the meaning similarity is low, or middling and barely above the second record
  margin: { grid: M.flatMap((a) => M.filter((b) => b > a).flatMap((b) => range(0, 0.05, 0.002).map((c) => ({ a, b, c })))), weak: (s, p) => s.m < p.a || (s.m < p.b && s.margin < p.c) },
  // 3. the two searches agree: weak when the meaning similarity is low, or middling and the two top 10s share few records
  agreement: { grid: M.flatMap((a) => M.filter((b) => b > a).flatMap((b) => range(0, 5, 1).map((c) => ({ a, b, c })))), weak: (s, p) => s.m < p.a || (s.m < p.b && s.overlap < p.c) },
  // 4. evidence quality: middling meaning with little word evidence (best keyword score x its coverage) is weak, and
  // strong word evidence keeps a low meaning similarity from being flagged
  combined: { grid: range(0.40, 0.50, 0.005).flatMap((a) => range(0.48, 0.60, 0.005).flatMap((b) => range(1, 12, 0.5).flatMap((c) => range(5, 20, 1).map((d) => ({ a, b, c, d }))))), weak: (s, p) => (s.m < p.b && s.wc < p.c) || (s.m < p.a && s.wc < p.d) },
  // 5. conservative abstention: weak only when both searches are weak at once
  conservative: { grid: range(0.40, 0.60, 0.001).flatMap((b) => WC.map((c) => ({ b, c }))), weak: (s, p) => s.m < p.b && s.wc < p.c },
};

const score = (set, f) => {
  const no = set.filter((r) => !r.answerable), ans = set.filter((r) => r.answerable);
  const caught = no.filter(f).length, falseWeak = ans.filter(f).length;
  return { caught, unrelated: no.length, falseWeak, answerable: ans.length, tp: caught, fn: no.length - caught, fp: falseWeak, tn: ans.length - falseWeak };
};
// fit: at most 1 answerable development question flagged (about 1 in 70 is the target); then the most unrelated
// caught, then the fewest flagged; among equal settings the one nearest the middle of them (least on an edge)
const fit = (st) => {
  let best = [], key = null;
  for (const p of st.grid) {
    const s = score(dev, (r) => st.weak(r, p));
    if (s.falseWeak > 1) continue;
    const k = s.caught * 100 - s.falseWeak;
    if (key === null || k > key) { key = k; best = [p]; } else if (k === key) best.push(p);
  }
  const names = Object.keys(best[0]);
  const mid = Object.fromEntries(names.map((n) => { const v = best.map((p) => p[n]).sort((x, y) => x - y); return [n, v[v.length >> 1]]; }));
  const span = Object.fromEntries(names.map((n) => [n, Math.max(...best.map((p) => p[n])) - Math.min(...best.map((p) => p[n])) || 1]));
  const dist = (p) => names.reduce((t, n) => t + Math.abs(p[n] - mid[n]) / span[n], 0);
  return best.sort((x, y) => dist(x) - dist(y))[0];
};

const out = {};
for (const [name, st] of Object.entries(STRATEGIES)) {
  const p = fit(st);
  out[name] = { params: p, development: score(dev, (r) => st.weak(r, p)), validation: score(val, (r) => st.weak(r, p)) };
}
const pct = (a, b) => `${a}/${b} (${Math.round((100 * a) / b)}%)`;
for (const [name, o] of Object.entries(out)) console.log(`${name.padEnd(12)} ${JSON.stringify(o.params).padEnd(44)} dev caught ${pct(o.development.caught, o.development.unrelated)} false ${pct(o.development.falseWeak, o.development.answerable)} | val caught ${pct(o.validation.caught, o.validation.unrelated)} false ${pct(o.validation.falseWeak, o.validation.answerable)}`);
// the strategy frozen in worker/rag.js, on both sets
const frozen = { development: score(dev, isWeak), validation: score(val, isWeak) };
console.log(`frozen (rag.js isWeak) dev caught ${pct(frozen.development.caught, frozen.development.unrelated)} false ${pct(frozen.development.falseWeak, frozen.development.answerable)} | val caught ${pct(frozen.validation.caught, frozen.validation.unrelated)} false ${pct(frozen.validation.falseWeak, frozen.validation.answerable)}`);
if (process.argv.includes('--json')) console.log(JSON.stringify({ strategies: out, frozen }));
