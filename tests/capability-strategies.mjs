// Compares no-answer strategies offline on the replayed hybrid search (tests/replay.mjs: staging's index and stored
// bge-m3 embeddings, 0 neurons). Calibration: the development set, the diagnostic set (the inspected 3.1 hidden set)
// and the even items of dev2; selection: the validation set and the odd items of dev2. Never a hidden set.
//   INDEX=<kb-index.json> node tests/capability-strategies.mjs [--json]
import { readFileSync } from 'node:fs';
import { retrieve, signalsOf } from '../worker/rag.js';
import { CAPABILITIES } from '../worker/capabilities.js';
import { replayEnv } from './replay.mjs';

const VEC = new URL('./evidence/vectors.json', import.meta.url);
const env = replayEnv(process.env.INDEX, VEC);
const store = JSON.parse(readFileSync(VEC, 'utf8')).vectors;
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const caps = CAPABILITIES.map((c) => ({ ...c, v: unit(store[c.description]) }));
const load = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const dev2 = load('./retrieval-dev2.json');
const SETS = {
  calibration: [...load('./retrieval-dev.json'), ...load('./retrieval-hidden.json'), ...dev2.filter((_, i) => i % 2 === 0)],
  selection: [...load('./retrieval-validation.json'), ...dev2.filter((_, i) => i % 2 === 1)],
};
// signals per question: the search's own (meaning, word evidence) and the capability catalog's (best known
// capability: offered, demonstrated, conditional or stated as not offered; best unknown one)
const KNOWN = new Set(['CONFIRMED_OFFERED', 'DEMONSTRATED', 'CONDITIONAL', 'CONFIRMED_NOT_OFFERED']);
async function features(x) {
  const r = await retrieve(env, null, x.q, '', { signals: true });
  if (!r.by.meaning) throw new Error(`meaning search did not answer: ${x.q.slice(0, 50)}`);
  const s = signalsOf(r.scores), q = unit(store[x.q.slice(0, 1500)]);
  const sims = caps.map((c) => [c, dot(q, c.v)]).sort((a, b) => b[1] - a[1]);
  const best = (pred) => Math.max(...sims.filter(([c]) => pred(c)).map(([, v]) => v));
  return { ...s, ids: r.records.map((y) => y.id), known: best((c) => KNOWN.has(c.status)), unknown: best((c) => c.status === 'UNKNOWN'), top: sims[0][0] };
}
const rows = {};
for (const [name, set] of Object.entries(SETS)) rows[name] = await Promise.all(set.map(async (x) => ({ ...x, answerable: x.good.length > 0, cls: x.class || x.kind || '', ...(await features(x)) })));

const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(4));
const STRATEGIES = {
  // the rule frozen on 3 December (35bb559): both searches weak
  conservative: { grid: [{}], weak: (r) => r.m < 0.527 && r.wc < 5 },
  // no known capability fits the question well, and the words are weak
  'known-capability': { grid: range(0.40, 0.62, 0.005).flatMap((k) => range(1, 15, 1).map((e) => ({ k, e }))), weak: (r, p) => r.known < p.k && r.wc < p.e },
  // an unknown capability fits better than every known one (by d), unless the words are strong
  'unknown-capability': { grid: range(-0.02, 0.08, 0.005).flatMap((d) => range(1, 20, 1).map((e) => ({ d, e }))), weak: (r, p) => r.unknown - r.known > p.d && r.wc < p.e },
  // the frozen rule, or an unknown capability fits better (words not strong)
  'conservative+unknown': { grid: range(-0.02, 0.08, 0.005).flatMap((d) => range(1, 20, 1).map((e) => ({ d, e }))), weak: (r, p) => (r.m < 0.527 && r.wc < 5) || (r.unknown - r.known > p.d && r.wc < p.e) },
  // the frozen rule, or no known capability fits well (words not strong)
  'conservative+known': { grid: range(0.40, 0.62, 0.005).flatMap((k) => range(1, 15, 1).map((e) => ({ k, e }))), weak: (r, p) => (r.m < 0.527 && r.wc < 5) || (r.known < p.k && r.wc < p.e) },
};
const measure = (set, f) => {
  const no = set.filter((r) => !r.answerable), ans = set.filter((r) => r.answerable), part = ans.filter((r) => /partial|two-problems/.test(r.cls));
  const tp = no.filter(f).length, fp = ans.filter(f).length;
  return { tp, fn: no.length - tp, fp, tn: ans.length - fp, unanswerable: no.length, answerable: ans.length, recall: +(tp / no.length).toFixed(3), precision: tp + fp ? +(tp / (tp + fp)).toFixed(3) : null, falseAbstention: +(fp / ans.length).toFixed(3), partialFlagged: `${part.filter(f).length}/${part.length}` };
};
// fit on calibration: false abstention at most 1.5% of the answerable questions, then the most no-answer caught, then
// the fewest flagged; among equal settings the one nearest the middle of them
const fit = (st) => {
  const cap = Math.floor(rows.calibration.filter((r) => r.answerable).length * 0.015);
  let best = [], key = null;
  for (const p of st.grid) {
    const m = measure(rows.calibration, (r) => st.weak(r, p));
    if (m.fp > cap) continue;
    const k = m.tp * 1000 - m.fp;
    if (key === null || k > key) { key = k; best = [p]; } else if (k === key) best.push(p);
  }
  if (!best.length) return null;
  const names = Object.keys(best[0]);
  const mid = Object.fromEntries(names.map((n) => { const v = best.map((p) => p[n]).sort((x, y) => x - y); return [n, v[v.length >> 1]]; }));
  const span = Object.fromEntries(names.map((n) => [n, Math.max(...best.map((p) => p[n])) - Math.min(...best.map((p) => p[n])) || 1]));
  return best.sort((x, y) => names.reduce((t, n) => t + Math.abs(x[n] - mid[n]) / span[n], 0) - names.reduce((t, n) => t + Math.abs(y[n] - mid[n]) / span[n], 0))[0];
};
const out = {};
for (const [name, st] of Object.entries(STRATEGIES)) {
  const p = fit(st);
  if (!p) { out[name] = { params: null }; continue; }
  out[name] = { params: p, calibration: measure(rows.calibration, (r) => st.weak(r, p)), selection: measure(rows.selection, (r) => st.weak(r, p)) };
}
for (const [n, o] of Object.entries(out)) {
  if (!o.params) { console.log(`${n}: no setting within the false-abstention limit`); continue; }
  const f = (m) => `no-answer ${m.tp}/${m.unanswerable} (P ${m.precision}) false ${m.fp}/${m.answerable} partial ${m.partialFlagged}`;
  console.log(`${n.padEnd(22)} ${JSON.stringify(o.params).padEnd(22)} cal ${f(o.calibration)} | sel ${f(o.selection)}`);
}
// the hybrid ranking itself must not move: hit@7, MRR, top-1 on the answerable questions of both sets
for (const [name, set] of Object.entries(rows)) {
  const a = set.filter((r) => r.answerable), ok = (r, id) => r.good.some((g) => id.startsWith(g));
  const first = a.map((r) => r.ids.findIndex((id) => ok(r, id)));
  console.log(`${name}: ${set.length} questions, hybrid hit@7 ${(first.filter((f) => f >= 0).length / a.length).toFixed(3)}, MRR ${(first.reduce((s, f) => s + (f >= 0 ? 1 / (f + 1) : 0), 0) / a.length).toFixed(3)}, top-1 ${(first.filter((f) => f === 0).length / a.length).toFixed(3)}`);
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ out, rows: Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.map(({ q, answerable, cls, m, wc, known, unknown, top }) => ({ q, answerable, cls, m, wc, known: +known.toFixed(3), unknown: +unknown.toFixed(3), top: top.id }))])) }));
