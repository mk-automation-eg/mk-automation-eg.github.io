// Cloudflare Worker behind Mario's AI replies. The website never holds an API key: the keys live here as Worker
// secrets (GROQ_API_KEY, OPENROUTER_API_KEY). Providers are tried in order; one that is out of quota, down or slow
// is skipped for a while and the next one answers. If none answers, the site falls back to Mario's built-in replies.
import { SYSTEM } from './persona.js';

const OPENAI_STYLE = (url, model, keyName) => ({ kind: 'openai', url, model, keyName });
export const PROVIDERS = [
  { name: 'groq-70b', ...OPENAI_STYLE('https://api.groq.com/openai/v1/chat/completions', 'llama-3.3-70b-versatile', 'GROQ_API_KEY') },
  { name: 'groq-8b', ...OPENAI_STYLE('https://api.groq.com/openai/v1/chat/completions', 'llama-3.1-8b-instant', 'GROQ_API_KEY') },
  { name: 'workers-ai', kind: 'cloudflare', model: '@cf/meta/llama-3.1-8b-instruct' },
  { name: 'openrouter', ...OPENAI_STYLE('https://openrouter.ai/api/v1/chat/completions', 'meta-llama/llama-3.3-70b-instruct:free', 'OPENROUTER_API_KEY') },
];

const LIMITS = { messages: 12, chars: 800, perMinute: 8, perDay: 80, timeoutMs: 12000, replyChars: 1500, maxTokens: 450 };
const cooldown = new Map(); // provider name -> time it may be tried again (per Worker instance)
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
  const all = [{ role: 'system', content: SYSTEM }, ...messages];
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
      body: JSON.stringify({ model: p.model, messages: all, max_tokens: LIMITS.maxTokens, temperature: 0.5 }),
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

export default {
  async fetch(request, env) {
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
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400, ok); }
    const messages = cleanMessages(body && body.messages);
    if (!messages) return json({ error: 'bad request' }, 400, ok);
    const r = await reply(env, messages);
    if (!r) return json({ error: 'unavailable' }, 503, ok);
    console.log(`mario: answered by ${r.provider}`);
    return json({ reply: r.text }, 200, ok);
  },
};
