// The brakes on the real Cloudflare D1, on a staging version (never production): requests sent at the same moment
// must not pass a limit, on whatever instance they land. Uses signed brake probes, so no AI model is called and no
// AI quota is spent; each probe writes 3-4 counter rows in D1.
//   MARIO_URL=https://<version>-mk-mario.<account>.workers.dev/chat MARIO_EVAL_KEY=<key> node tests/d1-staging.mjs
// Needs the 0003 migration on the database the version uses, a RATE_SALT secret and the owner's approval to run.
const URL_ = process.env.MARIO_URL, KEY = process.env.MARIO_EVAL_KEY;
if (!URL_ || !KEY) { console.error('set MARIO_URL and MARIO_EVAL_KEY (staging only)'); process.exit(2); }
const run = Date.now().toString(36);
const probe = (visitor, conv) => fetch(URL_, {
  method: 'POST',
  headers: { origin: 'https://mk-automation-eg.github.io', 'content-type': 'application/json', 'x-mario-eval': KEY, 'x-mario-brakes-probe': `${run}-${visitor}` },
  body: JSON.stringify({ conv }),
}).then(async (r) => ({ status: r.status, ...(await r.json().catch(() => ({}))) })).catch((e) => ({ status: 0, error: e.message }));

const results = [];
const report = (what, ok, detail) => { results.push({ what, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${what}: ${detail}`); };

// 1. ten at once from one visitor: exactly 8 pass the per-minute brake
let r = await Promise.all(Array.from({ length: 10 }, () => probe('one')));
report('10 simultaneous from one visitor', r.filter((x) => x.stop === '').length === 8, r.map((x) => x.stop || 'ok').join(','));
// 2. a hundred visitors at once: none refused by a visitor brake
r = await Promise.all(Array.from({ length: 100 }, (_, i) => probe('many-' + i)));
report('100 simultaneous visitors', r.every((x) => x.stop === '' || x.stop === 'ai-budget'), `${r.filter((x) => x.stop === '').length} passed, D1 median ${median(r.map((x) => x.d1ms))} ms`);
// 3. one conversation: the 41st message of the day is refused
const conv = Array.from({ length: 16 }, () => 'abcdef0123456789'[Math.floor(Math.random() * 16)]).join('');
r = [];
for (let i = 0; i < 5; i++) r.push(...(await Promise.all(Array.from({ length: 9 }, (_, j) => probe(`conv-${i}-${j}`, conv)))));
report('45 messages in one conversation', r.filter((x) => x.stop === 'conversation').length === 5, `${r.filter((x) => x.stop === '').length} passed`);
report('no probe failed on D1', r.every((x) => x.mode === 'NORMAL'), [...new Set(r.map((x) => x.mode))].join(','));
const summary = { at: new Date().toISOString(), url: URL_.replace(/\/\/[^.]+-mk-mario/, '//<version>-mk-mario'), passed: results.filter((x) => x.ok).length, of: results.length, results };
console.log(JSON.stringify(summary));
// kept for npm run release-check (tests/evidence is not committed)
(await import('node:fs')).mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
(await import('node:fs')).writeFileSync(new URL('./evidence/d1-staging.json', import.meta.url), JSON.stringify(summary, null, 1));
process.exit(results.every((x) => x.ok) ? 0 : 1);
function median(a) { const s = a.filter((x) => typeof x === 'number').sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; }
