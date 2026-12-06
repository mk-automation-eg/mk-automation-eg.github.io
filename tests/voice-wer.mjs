// Word error rate of each transcription provider Mario uses (worker/mario.js STT), on the owner's own test clips.
//
//   node tests/voice-wer.mjs <folder>        clips (name.webm / .m4a / .mp3 / .ogg / .wav) each with name.txt, the
//                                            exact words said; Egyptian Arabic and English clips can share the folder
//   node tests/voice-wer.mjs --self-test     checks the WER arithmetic only, no network
//
// Keys come from the environment and are never printed: GROQ_API_KEY for the two Groq Whisper models, and
// CF_ACCOUNT_ID with CF_API_TOKEN (Workers AI read access) for Workers AI's Whisper. A provider without its key is
// skipped. Like the Worker, no language is forced and the same spelling hints are sent. The clips are sent only to
// the providers being measured; nothing is saved but the printed table.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';

// Arabic spelling variants that are the same word to a reader: hamza forms, taa marbuta, alef maqsura, diacritics
export const normalize = (t) => String(t).toLowerCase()
  .replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
// word-level edit distance over the reference length
export function wer(ref, hyp) {
  const r = normalize(ref), h = normalize(hyp);
  if (!r.length) return h.length ? 1 : 0;
  let prev = Array.from({ length: h.length + 1 }, (_, j) => j);
  for (let i = 1; i <= r.length; i++) {
    const cur = [i];
    for (let j = 1; j <= h.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[h.length] / r.length;
}

if (process.argv[2] === '--self-test') {
  const ok = wer('عايز سيستم للمخزن', 'عايز سيستم للمخزن') === 0 && wer('عايز سيستم للمخزن', 'عايز سستم للمخزن') === 1 / 3
    && wer('أنا عايز أودو', 'انا عايز اودو') === 0 && wer('hello there', '') === 1 && wer('a b c d', 'a x c') === 0.5;
  console.log(ok ? '✓ voice WER arithmetic' : '✗ voice WER arithmetic');
  process.exit(ok ? 0 : 1);
}

const dir = process.argv[2];
if (!dir || !existsSync(dir)) { console.error('usage: node tests/voice-wer.mjs <folder with clips and .txt references> | --self-test'); process.exit(2); }
const TYPES = { '.webm': 'audio/webm', '.m4a': 'audio/mp4', '.mp4': 'audio/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const HINT = { ar: 'ماريو، إم كي أوتوميشن، أودو Odoo، ERP، واتساب WhatsApp.', en: 'Mario, MK Automation, Odoo, ERP, WhatsApp.' };
const { GROQ_API_KEY, CF_ACCOUNT_ID, CF_API_TOKEN } = process.env;

async function groq(model, bytes, type, name, lang) {
  const form = new FormData();
  form.append('file', new Blob([bytes], { type }), name);
  form.append('model', model);
  form.append('prompt', HINT[lang]);
  form.append('response_format', 'json');
  form.append('temperature', '0');
  const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: `Bearer ${GROQ_API_KEY}` }, body: form });
  if (!r.ok) throw new Error('status ' + r.status);
  return (await r.json()).text || '';
}
async function workersAi(bytes, lang) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/openai/whisper-large-v3-turbo`, {
    method: 'POST', headers: { authorization: `Bearer ${CF_API_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ audio: Buffer.from(bytes).toString('base64'), initial_prompt: HINT[lang], vad_filter: true }),
  });
  if (!r.ok) throw new Error('status ' + r.status);
  return ((await r.json()).result || {}).text || '';
}
const PROVIDERS = [
  ['groq-whisper-v3', GROQ_API_KEY && ((b, t, n, l) => groq('whisper-large-v3', b, t, n, l))],
  ['groq-whisper-turbo', GROQ_API_KEY && ((b, t, n, l) => groq('whisper-large-v3-turbo', b, t, n, l))],
  ['workers-ai-whisper', CF_ACCOUNT_ID && CF_API_TOKEN && ((b, t, n, l) => workersAi(b, l))],
].filter(([, f]) => f);
if (!PROVIDERS.length) { console.error('no provider key in the environment (GROQ_API_KEY, or CF_ACCOUNT_ID and CF_API_TOKEN)'); process.exit(2); }

const clips = readdirSync(dir).filter((f) => TYPES[extname(f).toLowerCase()] && existsSync(join(dir, basename(f, extname(f)) + '.txt')));
if (!clips.length) { console.error('no clip with a matching .txt reference in ' + dir); process.exit(2); }
const totals = {};
for (const f of clips) {
  const ref = readFileSync(join(dir, basename(f, extname(f)) + '.txt'), 'utf8').trim();
  const lang = /[؀-ۿ]/.test(ref) ? 'ar' : 'en';
  const bytes = readFileSync(join(dir, f));
  const row = [f.padEnd(28), lang];
  for (const [name, run] of PROVIDERS) {
    let w = 1;
    try { w = wer(ref, await run(bytes, TYPES[extname(f).toLowerCase()], f, lang)); } catch (e) { row.push(`${name}: failed (${e.message})`); }
    const t = (totals[name] = totals[name] || { ar: [], en: [] });
    t[lang].push(w);
    row.push(`${name} ${(w * 100).toFixed(0)}%`);
  }
  console.log(row.join('  '));
}
const mean = (a) => (a.length ? (100 * a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + '%' : '—');
console.log('\nmean WER (lower is better)');
for (const [name, t] of Object.entries(totals).sort((a, b) => [...a[1].ar, ...a[1].en].reduce((x, y) => x + y, 0) - [...b[1].ar, ...b[1].en].reduce((x, y) => x + y, 0)))
  console.log(`  ${name.padEnd(20)} Arabic ${mean(t.ar)} (${t.ar.length})  English ${mean(t.en)} (${t.en.length})`);
