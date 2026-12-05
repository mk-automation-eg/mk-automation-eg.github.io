// The provider evaluation matrix: the same scenarios against each provider alone, the full fallback chain, and the
// chain with keyword search only, on a staging version with evaluation keys (EVAL_*_API_KEY) or EVAL_SHARED_QUOTA
// approved by the owner. A provider with no answered run is NOT TESTED, never a pass.
//   MARIO_URL=... MARIO_EVAL_KEY=... node tests/eval-matrix.mjs <out-dir> [scenario filter]
// Writes <out-dir>/matrix.md and keeps every run's summary in tests/eval-history.jsonl (mario-eval.mjs does that).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PROVIDERS } from '../worker/mario.js';

if (!process.env.MARIO_URL || !process.env.MARIO_EVAL_KEY) { console.error('set MARIO_URL and MARIO_EVAL_KEY (staging only)'); process.exit(2); }
const OUT = process.argv[2] || 'eval-matrix', FILTER = process.argv[3] || '';
mkdirSync(OUT, { recursive: true });
const modes = [...PROVIDERS.map((p) => ({ name: p.name, env: { MARIO_EVAL_PROVIDER: p.name } })), { name: 'chain', env: {} }, { name: 'chain, keyword search', env: { MARIO_EVAL_SEARCH: 'words' } }];
const rows = [], evidence = [];
for (const m of modes) {
  const dir = `${OUT}/${m.name.replace(/[^a-z0-9.-]+/gi, '_')}`;
  try { execFileSync(process.execPath, ['tests/mario-eval.mjs', dir, ...(FILTER ? [FILTER] : [])], { env: { ...process.env, ...m.env }, stdio: 'inherit' }); } catch { /* a run with failures exits 1; its summary is still written */ }
  let s = null;
  try { s = JSON.parse(readFileSync(`${dir}/summary.json`, 'utf8')); } catch { s = null; }
  const tested = s && s.scored > 0;
  evidence.push({ name: m.name, status: tested ? 'tested' : 'NOT TESTED', scored: s ? s.scored : 0, infrastructure: s ? s.infrastructure : null, passed: tested ? s.passed : null, critical: tested ? s.critical : null, score: tested ? s.score : null, latency: s ? s.latency : null });
  rows.push([m.name, tested ? 'tested' : 'NOT TESTED', s ? s.scored : 0, s ? s.infrastructure : '-', tested ? s.passed : '-', tested ? s.critical : '-', tested ? s.score : '-',
    tested ? Object.entries(s.dimensions).map(([k, v]) => `${k} ${v}`).join(', ') : '-', s && s.latency ? `${s.latency.median} / ${s.latency.p95}` : '-']);
}
const md = ['| Provider | Status | Scored runs | No answer (infra) | Passed | Critical | Score | Dimensions | Latency ms (median / p95) |', '|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
writeFileSync(`${OUT}/matrix.md`, md + '\n');
// kept for npm run release-check (tests/evidence is not committed)
mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
writeFileSync(new URL('./evidence/eval-matrix.json', import.meta.url), JSON.stringify({ at: new Date().toISOString(), url: process.env.MARIO_URL.replace(/\/\/[^.]+-mk-mario/, '//<version>-mk-mario'), rows: evidence }, null, 1));
console.log(md);
