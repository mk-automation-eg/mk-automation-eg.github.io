// Cloudflare Worker behind Mario's AI replies. The website never holds an API key: the keys live here as Worker
// secrets (GROQ_API_KEY, OPENROUTER_API_KEY). Providers are tried in order; one that is out of quota, down or slow
// is skipped for a while and the next one answers. If none answers, the site falls back to Mario's built-in replies.
import { SYSTEM } from './persona.js';
import { addLead, admin } from './leads.js';

const OPENAI_STYLE = (url, model, keyName) => ({ kind: 'openai', url, model, keyName });
export const PROVIDERS = [
  // Gemini's OpenAI-style endpoint; "minimal" keeps its thinking near off so replies stay fast
  { name: 'gemini', ...OPENAI_STYLE('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', 'gemini-3.5-flash-lite', 'GEMINI_API_KEY'), extra: { reasoning_effort: 'minimal' } },
  { name: 'groq-70b', ...OPENAI_STYLE('https://api.groq.com/openai/v1/chat/completions', 'llama-3.3-70b-versatile', 'GROQ_API_KEY') },
  { name: 'groq-8b', ...OPENAI_STYLE('https://api.groq.com/openai/v1/chat/completions', 'llama-3.1-8b-instant', 'GROQ_API_KEY') },
  { name: 'workers-ai', kind: 'cloudflare', model: '@cf/meta/llama-3.1-8b-instruct' },
  { name: 'openrouter', ...OPENAI_STYLE('https://openrouter.ai/api/v1/chat/completions', 'meta-llama/llama-3.3-70b-instruct:free', 'OPENROUTER_API_KEY') },
];

const LIMITS = { messages: 12, chars: 800, perMinute: 8, perDay: 80, timeoutMs: 12000, replyChars: 1500, maxTokens: 450 };
export const cooldown = new Map(); // provider name -> time it may be tried again (per Worker instance; tests clear it)
const visits = new Map(); // visitor IP -> recent request times (per Worker instance, a light abuse brake)

const json = (body, status, origin) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', ...(origin ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}) },
});

function tooMany(ip, now) {
  const day = 86400000;
  const list = (visits.get(ip) || []).filter((t) => now - t < day);
  const lastMinute = list.filter((t) => now - t < 60000).length;
  if (lastMinute >= LIMITS.perMinute || list.length >= LIMITS.perDay) return true;
  list.push(now);
  visits.set(ip, list);
  return false;
}

// a conversation the site may send: only user and assistant turns, short, ending with the visitor
function cleanMessages(input) {
  if (!Array.isArray(input) || !input.length || input.length > LIMITS.messages) return null;
  const out = [];
  for (const m of input) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const content = m.content.trim();
    if (!content || content.length > LIMITS.chars) return null;
    out.push({ role: m.role, content });
  }
  return out[out.length - 1].role === 'user' ? out : null;
}

async function ask(p, env, messages) {
  // models drift to the page's language; the visitor's own last message decides
  const arabic = /[؀-ۿ]/.test(messages[messages.length - 1].content);
  const rule = `Reply in ${arabic ? 'Egyptian Arabic' : 'English (or the Latin-script language of this message), not Arabic'}, warm and human like a friendly professional salesperson; usually 2 or 3 short sentences, but if this message asks you to explain or how something works, explain it simply in 4 to 6 sentences with an everyday example; at most one question. Add a GO line only if this message asks to see or open something.`;
  // the reminder rides on the last message too: small models follow the end of the conversation more than the system text
  const last = messages[messages.length - 1];
  const all = [{ role: 'system', content: `${SYSTEM}\n\nTHIS REPLY: ${rule}` }, ...messages.slice(0, -1), { role: 'user', content: `${last.content}\n\n(${rule})` }];
  if (p.kind === 'cloudflare') {
    if (!env.AI) throw Object.assign(new Error('no AI binding'), { skip: true });
    const r = await env.AI.run(p.model, { messages: all, max_tokens: LIMITS.maxTokens });
    return r && r.response;
  }
  const key = env[p.keyName];
  if (!key) throw Object.assign(new Error('no key'), { skip: true });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), LIMITS.timeoutMs);
  try {
    const r = await fetch(p.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: p.model, messages: all, max_tokens: LIMITS.maxTokens, temperature: 0.5, ...p.extra }),
      signal: ctrl.signal,
    });
    if (!r.ok) throw Object.assign(new Error('status ' + r.status), { status: r.status, retryAfter: Number(r.headers.get('retry-after')) || 0 });
    const data = await r.json();
    return data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  } finally {
    clearTimeout(timer);
  }
}

export async function reply(env, messages, now = Date.now()) {
  for (const p of PROVIDERS) {
    if ((cooldown.get(p.name) || 0) > now) continue;
    try {
      const text = await ask(p, env, messages);
      if (typeof text === 'string' && text.trim()) return { text: text.trim().slice(0, LIMITS.replyChars), provider: p.name };
      cooldown.set(p.name, now + 30000);
    } catch (e) {
      if (e.skip) continue;
      // out of quota: wait as long as the provider asks (up to an hour); refused or wrong plan: an hour; anything else: 30 seconds
      const wait = e.status === 429 ? Math.min(3600, e.retryAfter || 60) * 1000 : e.status === 401 || e.status === 403 ? 3600000 : 30000;
      cooldown.set(p.name, now + wait);
      console.log(`mario: ${p.name} failed (${e.status || e.name}), next provider`);
    }
  }
  return null;
}

// ---- voice: the visitor speaks, Whisper writes it down, Mario answers in text
export const STT = [
  { name: 'groq-whisper-v3', kind: 'groq', model: 'whisper-large-v3' },
  { name: 'groq-whisper-turbo', kind: 'groq', model: 'whisper-large-v3-turbo' },
  { name: 'workers-ai-whisper', kind: 'cloudflare', model: '@cf/openai/whisper-large-v3-turbo' },
];
const AUDIO = { maxBytes: 2 * 1024 * 1024, types: { webm: 'webm', mp4: 'mp4', mpeg: 'mp3', ogg: 'ogg', wav: 'wav', 'x-m4a': 'm4a', aac: 'm4a' } };
// words Whisper should spell right, in the language spoken (Groq allows a prompt of up to 224 tokens). Whisper copies
// the prompt's style: a formal Arabic prompt made it rewrite Egyptian speech as formal Arabic and drop words
// (production voice turns, 4 December 2026), so the Arabic one is written as an Egyptian visitor speaks, English words included
const HINTS = {
  ar: 'إزيك يا ماريو، أنا عايز سيستم ERP على أودو Odoo للشركة بتاعتي. عندنا مخزن وفروع ومبيعات وماركتنج، ومحتاجين أبلكيشن وQR ولويالتي للعملاء، والفواتير الإلكترونية والمرتبات والبصمة وواتساب. هو بكام وهياخد قد إيه؟',
  en: 'A conversation with MK Automation about ERP, Odoo, inventory, branches, payroll, accounting, WhatsApp, AI agents and e-invoicing.',
};
// what Whisper sometimes "hears" in silence or noise; such a result means nothing was understood
const PHANTOMS = [/ترجمة نانسي قنقر/, /اشتركوا في القناة/, /شكرا للمشاهدة/, /^(شكرا|thank you|thanks for watching)[.!\s]*$/i, /^[\s.!؟?…]*$/];

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

async function hear(p, env, audio, ext, lang) {
  if (p.kind === 'cloudflare') {
    if (!env.AI) throw Object.assign(new Error('no AI binding'), { skip: true });
    const r = await env.AI.run(p.model, { audio: toBase64(audio), language: lang, initial_prompt: HINTS[lang], vad_filter: true });
    return r && r.text;
  }
  const key = env.GROQ_API_KEY;
  if (!key) throw Object.assign(new Error('no key'), { skip: true });
  const form = new FormData();
  form.append('file', new Blob([audio], { type: 'audio/' + ext }), 'voice.' + ext);
  form.append('model', p.model);
  form.append('language', lang);
  form.append('prompt', HINTS[lang]);
  form.append('response_format', 'json');
  form.append('temperature', '0');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), LIMITS.timeoutMs);
  try {
    const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: `Bearer ${key}` }, body: form, signal: ctrl.signal });
    if (!r.ok) throw Object.assign(new Error('status ' + r.status), { status: r.status, retryAfter: Number(r.headers.get('retry-after')) || 0 });
    const data = await r.json();
    return data && data.text;
  } finally {
    clearTimeout(timer);
  }
}

export async function transcribe(env, audio, ext, lang, now = Date.now()) {
  for (const p of STT) {
    if ((cooldown.get(p.name) || 0) > now) continue;
    try {
      const text = ((await hear(p, env, audio, ext, lang)) || '').trim();
      // an empty or phantom result is an answer too: the recording held no clear speech, so don't ask the next model
      // Whisper may also give back part of its own prompt when it hears nothing clear (long parts only: a visitor
      // may really say "هو بكام")
      const echo = text.length > 40 && HINTS[lang].includes(text.replace(/[.،,!؟?]+$/, ''));
      return echo || PHANTOMS.some((re) => re.test(text)) ? '' : text.slice(0, LIMITS.chars);
    } catch (e) {
      if (e.skip) continue;
      const wait = e.status === 429 ? Math.min(3600, e.retryAfter || 60) * 1000 : e.status === 401 || e.status === 403 ? 3600000 : 30000;
      cooldown.set(p.name, now + wait);
      console.log(`mario voice: ${p.name} failed (${e.status || e.name}), next model`);
    }
  }
  return null;
}

// the owner reads Mario's conversations on the admin page; each question and answer is one row, kept 90 days
export async function saveTurn(env, body, question, answer, now = Date.now()) {
  if (!env.DB || typeof body.conv !== 'string' || !/^[a-f0-9-]{16,40}$/.test(body.conv)) return;
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO chat_turns (conv, at, lang, page, voice, question, answer) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(body.conv, new Date(now).toISOString(), body.lang === 'en' ? 'en' : 'ar', typeof body.page === 'string' ? body.page.slice(0, 200) : null, body.voice ? 1 : 0, question, answer),
      env.DB.prepare('DELETE FROM chat_turns WHERE at < ?').bind(new Date(now - 90 * 864e5).toISOString()),
    ]);
  } catch {
    console.log('mario: conversation not saved');
  }
}

export default {
  async fetch(request, env, ctx) {
    // the owner's admin page lives on the same Worker, behind Cloudflare Access (see access.js)
    const path = new URL(request.url).pathname;
    if (path === '/admin' || path.startsWith('/admin/')) return admin(request, env, new URL(request.url));
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((x) => x.trim()).filter(Boolean);
    const origin = request.headers.get('origin') || '';
    const ok = allowed.includes(origin) ? origin : '';
    if (request.method === 'OPTIONS') {
      if (!ok) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: { 'access-control-allow-origin': ok, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'Origin' } });
    }
    if (!ok) return json({ error: 'origin' }, 403, '');
    if (request.method !== 'POST') return json({ error: 'method' }, 405, ok);
    if (tooMany(request.headers.get('cf-connecting-ip') || 'unknown', Date.now())) return json({ error: 'busy' }, 429, ok);
    const url = new URL(request.url);
    if (url.pathname.endsWith('/lead')) return addLead(request, env, { 'access-control-allow-origin': ok, vary: 'Origin' });
    if (url.pathname.endsWith('/transcribe')) {
      const type = (request.headers.get('content-type') || '').split(';')[0].trim();
      const ext = type.startsWith('audio/') ? AUDIO.types[type.slice(6)] : '';
      if (!ext) return json({ error: 'audio type' }, 415, ok);
      const audio = await request.arrayBuffer();
      if (!audio.byteLength || audio.byteLength > AUDIO.maxBytes) return json({ error: 'audio size' }, 413, ok);
      const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ar';
      const text = await transcribe(env, audio, ext, lang);
      if (text === null) return json({ error: 'unavailable' }, 503, ok);
      return json({ text }, 200, ok);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400, ok); }
    const messages = cleanMessages(body && body.messages);
    if (!messages) return json({ error: 'bad request' }, 400, ok);
    const r = await reply(env, messages);
    if (!r) return json({ error: 'unavailable' }, 503, ok);
    console.log(`mario: answered by ${r.provider}`);
    const saving = saveTurn(env, body, messages[messages.length - 1].content, r.text);
    if (ctx && ctx.waitUntil) ctx.waitUntil(saving); else await saving;
    // pages from before Mario could act (no "v": 2) would show the GO and LEAD lines as text, so they are removed for them
    const text = body.v === 2 ? r.text : r.text.replace(/(^|[ \t])(GO|LEAD):.*$/gim, '$1').trim();
    return json({ reply: text }, 200, ok);
  },
};
