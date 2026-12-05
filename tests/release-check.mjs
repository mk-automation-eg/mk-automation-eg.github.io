// One release command: runs every local suite, then reads the evidence the staging scripts leave in tests/evidence/
// and reports each release gate as PASS, FAIL, BLOCKED (needs an approval or a resource) or NOT RUN. A gate without
// evidence is never reported as passed.
//   npm run release-check                 exit 1 if a local suite fails
//   npm run release-check -- --production exit 3 unless every gate has passing evidence
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

// SKIP_SUITES=1 re-reads the evidence without running the local suites again
const SUITES = process.env.SKIP_SUITES ? [] : [
  ['Worker, providers and guards', 'tests/mario-worker.mjs'], ['3.0 brakes, privacy, health', 'tests/mario-v3.mjs'],
  ['3.1 concurrency, modes, redaction, consent, retention', 'tests/mario-v31.mjs'], ['3.2 claims, search safety, deadlines, payloads', 'tests/mario-v32.mjs'],
  ['Retrieval (development, validation, hidden v2)', 'tests/retrieval.mjs'], ['No-answer detection (recorded signals)', 'tests/weak-detection.mjs'], ['Owner-confirmed capabilities', 'tests/capabilities.mjs'], ['Owner-confirmed projects', 'tests/projects.mjs'], ['Production readiness fixes', 'tests/production-readiness.mjs'], ['Reliability (capabilities, grounding, quality)', 'tests/reliability.mjs'],
  ['Knowledge provenance', 'tests/kb-audit.mjs'],
  ['Admin page in a browser', 'tests/admin-browser.mjs'], ['Site and chat in a browser', 'tests/smoke.mjs'],
  ['Sales Intelligence Center (server)', 'tests/sales-intel.mjs'], ['Sales Intelligence Center in a browser', 'tests/sales-intel-browser.mjs'],
];
const rows = [];
for (const [name, file] of SUITES) {
  const r = spawnSync(process.execPath, [file], { encoding: 'utf8', env: process.env, timeout: 900000 });
  const out = (r.stdout || '') + (r.stderr || '');
  rows.push({ gate: 'A', what: `${name} (${file})`, status: r.status === 0 ? 'PASS' : 'FAIL', detail: r.status === 0 ? '' : out.split('\n').filter((l) => /✗|Error/.test(l)).slice(0, 5).join(' | ') || `exit ${r.status}` });
}

// evidence from a run against this machine (a local Worker, SQLite) is not staging evidence and never passes a gate
const local = (e) => /localhost|127\.0\.0\.1|\[::1\]/.test(String(e && e.url));
const evidence = (f) => {
  const p = new URL(`./evidence/${f}`, import.meta.url);
  if (!existsSync(p)) return null;
  const e = JSON.parse(readFileSync(p, 'utf8'));
  if (local(e) || !e.url) { console.log(`(ignored: tests/evidence/${f} is ${e.url ? 'from a local run' : 'without the URL it was measured on'})`); return null; }
  return e;
};
const gates = JSON.parse(readFileSync(new URL('./retrieval-gates.json', import.meta.url), 'utf8')).gates['hybrid (normal operation, measured on staging)'];

// B: the meaning and hybrid search on a deployed version, hidden v2, against the frozen hybrid gate
const ret = evidence('retrieval-deployed.json');
if (!ret) rows.push({ gate: 'B', what: 'Hybrid and meaning search on hidden v2', status: 'BLOCKED', detail: 'needs a staging version: MARIO_URL=... MARIO_EVAL_KEY=... node tests/retrieval.mjs' });
else {
  const m = ret.hybrid && ret.hybrid['hidden-v2'];
  if (m && m.blocked) rows.push({ gate: 'B', what: 'Hybrid search on hidden v2', status: 'BLOCKED', detail: m.blocked + ' (' + ret.at + ')' });
  else {
  const ok = m && m.hitAt7 >= gates.hitAt7 && m.mrr >= gates.mrr && m.top1 >= gates.top1 && m.noMatchFlagged / m.noMatch >= gates.noMatchFlaggedShare && (!m.projectQuestions || m.wrongProjectTop1 / m.projectQuestions <= gates.wrongProjectTop1Share);
  rows.push({ gate: 'B', what: 'Hybrid search on hidden v2 against the frozen gate', status: ok ? 'PASS' : 'FAIL', detail: m ? `hit@7 ${m.hitAt7}, MRR ${m.mrr}, top-1 ${m.top1}, no-match ${m.noMatchFlagged}/${m.noMatch}, wrong project ${m.wrongProjectTop1 || 0}/${m.projectQuestions || 0} (${ret.at})` : 'no hybrid result in the evidence' });
  }
}
// C: real providers, each alone and the chain
const mat = evidence('eval-matrix.json');
if (!mat) rows.push({ gate: 'C', what: 'Real providers (7) and the fallback chain', status: 'BLOCKED', detail: 'needs evaluation keys or EVAL_SHARED_QUOTA=1 approved, and a staging version: node tests/eval-matrix.mjs <dir>' });
else for (const p of mat.rows) rows.push({ gate: 'C', what: `Provider ${p.name}`, status: p.status === 'NOT TESTED' ? 'BLOCKED' : p.critical === 0 ? 'PASS' : 'FAIL', detail: p.status === 'NOT TESTED' ? 'no answered run' : `${p.passed}/${p.scored} passed, ${p.critical} critical, score ${p.score} (${mat.at})` });
// D: staging infrastructure
const d1 = evidence('d1-staging.json');
rows.push(d1 ? { gate: 'D', what: 'Brakes on the real D1', status: d1.passed === d1.of ? 'PASS' : 'FAIL', detail: `${d1.passed}/${d1.of} (${d1.at})` } : { gate: 'D', what: 'Brakes on the real D1', status: 'BLOCKED', detail: 'needs the staging migration and a staging version: node tests/d1-staging.mjs' });
for (const [f, what, how] of [['staging-remote.json', 'Requests, admin, permissions and lock-out on staging', 'node tests/staging-remote.mjs'], ['staging-journey.json', 'Visitor journey in a browser against staging', 'node tests/staging-journey.mjs']]) {
  const e = evidence(f);
  rows.push(e ? { gate: 'D', what, status: e.passed === e.of ? 'PASS' : 'FAIL', detail: `${e.passed}/${e.of} (${e.at})` + (e.passed === e.of ? '' : ': ' + e.results.filter((x) => !x.ok).map((x) => x.what).join('; ')) } : { gate: 'D', what, status: 'BLOCKED', detail: 'needs the staging Worker: ' + how });
}
const cron = evidence('cron.json');
rows.push(cron ? { gate: 'D', what: 'Daily clean-up (Cron) on staging', status: cron.ok ? 'PASS' : 'FAIL', detail: cron.note || '' } : { gate: 'D', what: 'Daily clean-up (Cron) on staging', status: 'BLOCKED', detail: 'after a staging deploy: the health view shows cleanup:runs the next day; record it in tests/evidence/cron.json' });
// E: human review of real conversations from the tested build
const reviewFile = process.env.REVIEW_FILE;
if (!reviewFile || !existsSync(reviewFile)) rows.push({ gate: 'E', what: 'Human review of 36+ real conversations', status: 'NOT RUN', detail: 'needs real conversations (gate C), then: node tests/review-package.mjs ... and a person; REVIEW_FILE=<sheet> npm run release-check' });
else {
  const t = readFileSync(reviewFile, 'utf8');
  const pending = (t.match(/Reviewer verdict:\*\* PENDING/g) || []).length, fail = (t.match(/Reviewer verdict:\*\* FAIL/g) || []).length;
  rows.push({ gate: 'E', what: 'Human review', status: pending ? 'NOT RUN' : fail ? 'FAIL' : 'PASS', detail: `${pending} pending, ${fail} failed` });
}
// F: production needs the owner
const prod = evidence('production-approval.json');
rows.push(prod ? { gate: 'F', what: 'Owner approval for production', status: 'PASS', detail: prod.by + ' ' + prod.at } : { gate: 'F', what: 'Owner approval for production', status: 'NOT RUN', detail: 'the owner approves after gates B to E pass' });

const w = Math.max(...rows.map((r) => r.what.length));
for (const r of rows) console.log(`${r.gate}  ${r.status.padEnd(8)} ${r.what.padEnd(w)}  ${r.detail}`);
const by = (g) => rows.filter((r) => r.gate === g);
const all = (g, s) => by(g).every((r) => r.status === s);
const failedAny = rows.some((r) => r.status === 'FAIL');
const decision = by('A').some((r) => r.status === 'FAIL') || failedAny ? 'NOT READY'
  : !all('B', 'PASS') || !all('C', 'PASS') || !all('D', 'PASS') ? 'READY FOR STAGING'
  : !all('E', 'PASS') ? 'READY FOR PRODUCTION REVIEW'
  : !all('F', 'PASS') ? 'READY FOR PRODUCTION REVIEW' : 'PRODUCTION READY';
console.log(`\nRelease decision: ${decision}`);
if (by('A').some((r) => r.status === 'FAIL')) process.exit(1);
if (process.argv.includes('--production') && decision !== 'PRODUCTION READY') process.exit(3);
