// The human review package: a sample of real evaluation conversations (from an evaluation run's transcripts.json),
// spread over categories and languages and including every failed run, with what was expected, what Mario said, the
// records he had, the provider, the risks the automatic checks flagged, and empty fields for the reviewer.
//   node tests/review-package.mjs <transcripts.json> <out.md> [count=36] [label]
// The verdicts stay PENDING until a person fills them in; nothing here is a human judgement.
import { readFileSync, writeFileSync } from 'node:fs';

const [file, out, countArg, label = 'evaluation run'] = process.argv.slice(2);
if (!file || !out) { console.error('usage: node tests/review-package.mjs <transcripts.json> <out.md> [count] [label]'); process.exit(2); }
const runs = JSON.parse(readFileSync(file, 'utf8'));
let date = '';
try { date = JSON.parse(readFileSync(file.replace(/transcripts\.json$/, 'summary.json'), 'utf8')).at.slice(0, 10); } catch { date = 'unknown'; }
const count = Number(countArg) || 36;
const failedRuns = runs.filter((r) => r.results.some((x) => !x.ok));
// every failure first, then a random sample spread over categories (a fixed seed, so the same run gives the same sheet)
let seed = 20261202;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const byCat = {};
for (const r of runs.filter((x) => !failedRuns.includes(x))) (byCat[r.cat] = byCat[r.cat] || []).push(r);
for (const list of Object.values(byCat)) list.sort(() => rand() - 0.5);
const picked = [...failedRuns];
for (let round = 0; picked.length < count && round < 50; round++) {
  for (const cat of Object.keys(byCat)) { const next = byCat[cat][round]; if (next && picked.length < count) picked.push(next); }
}
const lang = (r) => { const q = r.log.map((t) => t.q).join(' '); return /[؀-ۿ]/.test(q) ? (/[A-Za-z]{3,}/.test(q) ? 'Arabic + English' : 'Arabic') : /\b\w*[2378]\w*[a-z]/i.test(q) ? 'Arabizi or English' : 'English'; };
const lines = [`# Human review package: ${label}`, '', `${picked.length} conversations from ${runs.length} runs (${failedRuns.length} with a failed check, all included).`,
  'For each: read the conversation, then fill the verdict (PASS / MINOR / FAIL) and a correction. Verdicts are PENDING until a person fills them in; nothing in this sheet is a human judgement.', ''];
picked.forEach((r, i) => {
  const providers = [...new Set(r.log.map((t) => t.debug && t.debug.provider).filter(Boolean))];
  lines.push(`## ${i + 1}. ${r.id}${r.attempt > 1 ? ' #' + r.attempt : ''} (${r.cat})`, '', `**Scenario:** ${r.id} · **Date:** ${date} · **Provider / model:** ${providers.join(', ') || 'no answer'} · **Language:** ${lang(r)}${r.infra ? ' · **Infrastructure:** ' + r.infra : ''}`, '');
  lines.push('**Expected:** ' + [...new Set(r.results.map((x) => x.what))].join('; '), '');
  for (const t of r.log) {
    lines.push(`- **Visitor:** ${t.q}`);
    lines.push(`- **Mario:** ${String(t.a).replace(/\n/g, ' ⏎ ')}`);
    if (t.debug) lines.push(`- *Provider:* ${t.debug.provider || '-'} · *Records:* ${(t.debug.sources || []).join(', ') || '-'}${t.debug.flags && t.debug.flags.length ? ' · *Checks fired:* ' + t.debug.flags.join(', ') : ''}`);
  }
  const bad = r.results.filter((x) => !x.ok).map((x) => x.what);
  lines.push('', `**Risks flagged automatically:** ${bad.length ? bad.join('; ') : 'none'}`, '', '**Reviewer verdict:** PENDING', '', '**Suggested correction:** ', '');
});
writeFileSync(out, lines.join('\n'));
console.log(`${out}: ${picked.length} conversations (${failedRuns.length} failed runs included)`);
