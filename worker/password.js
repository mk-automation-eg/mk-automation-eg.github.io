// Sign-in with a password, for accounts without Cloudflare Access. The password is the Worker secret ADMIN_PASSWORD
// (at least 16 characters, or nobody gets in). A correct one gives a signed cookie for 12 hours; changing the password
// signs everyone out. Five wrong tries from one address lock it for 15 minutes, counted in D1 so every Worker
// instance sees them.
import { ipKey } from './limits.js';
const HOURS = 12, TRIES = 5, LOCK_MS = 15 * 60000;
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
// spaces or a line break at either end (easy to paste by accident into the terminal or the form) do not count
const secret = (env) => (typeof env.ADMIN_PASSWORD === 'string' ? env.ADMIN_PASSWORD.trim() : '');
const usable = (env) => secret(env).length >= 16;
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
// compares two strings of the same length without stopping at the first difference
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function sign(env, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode('mk-admin-session:' + secret(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}

// 'owner' when the request carries a valid, unexpired session cookie, otherwise ''
export async function passwordUser(request, env, now = Date.now()) {
  if (!usable(env)) return '';
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)mk_admin=(\d{13})\.([a-f0-9]{64})(?:;|$)/);
  if (!m || Number(m[1]) <= now) return '';
  return same(await sign(env, m[1]), m[2]) ? 'owner' : '';
}

const page = (msg, status) => new Response(`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>دخول لوحة إم كي أوتوميشن</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: radial-gradient(900px 400px at 80% -10%, #10294a 0%, transparent 60%), #060d18; color: #eaf2fb; font: 15px/1.6 "Segoe UI", Tahoma, system-ui, sans-serif; padding: 16px; }
  form { width: min(380px, 100%); background: #0d1828; border: 1px solid #1f3350; border-radius: 18px; padding: 24px; }
  .logo { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; font-weight: 800; color: #04111f; background: linear-gradient(135deg, #33bdf2, #2f7cf6); margin-bottom: 12px; }
  h1 { font-size: 19px; margin: 0 0 4px; }
  p { color: #93a9c2; margin: 0 0 18px; font-size: 13.5px; }
  label { display: block; font-size: 13.5px; margin-bottom: 6px; }
  input { width: 100%; box-sizing: border-box; font: inherit; color: #eaf2fb; background: #112038; border: 1px solid #1f3350; border-radius: 10px; padding: 10px 12px; min-height: 44px; direction: ltr; }
  button { width: 100%; margin-top: 14px; font: inherit; font-weight: 700; color: #04111f; background: linear-gradient(135deg, #33bdf2, #2f7cf6); border: 0; border-radius: 10px; min-height: 44px; cursor: pointer; }
  .err { color: #ff8f8f; margin: 12px 0 0; }
  :focus-visible { outline: 2px solid #33bdf2; outline-offset: 2px; }
</style></head>
<body><form method="post" action="/admin/login">
  <div class="logo" aria-hidden="true">MK</div>
  <h1>لوحة إم كي أوتوميشن</h1>
  <p>الطلبات ومحادثات ماريو والزيارات.</p>
  <label for="pw">الباسورد</label>
  <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
  <button type="submit">دخول</button>
  ${msg ? `<p class="err" role="alert">${msg}</p>` : ''}
</form></body></html>`, {
  status,
  headers: {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'x-frame-options': 'DENY',
    'referrer-policy': 'same-origin',
  },
});

export const loginPage = (env) => (usable(env) ? page('', 200) : page('الدخول بالباسورد مش متفعّل على السيرفر.', 403));

// every try is written before the password is compared, and counted in the same transaction: parallel tries each see
// the ones before them, so a burst of guesses cannot slip past the limit (security review, 4 December 2026)
async function attempt(env, ip, now) {
  if (!env.DB) return 0;
  const res = await env.DB.batch([
    env.DB.prepare('INSERT INTO login_fails (ip, at) VALUES (?, ?)').bind(ip, now),
    env.DB.prepare('DELETE FROM login_fails WHERE at < ?').bind(now - LOCK_MS),
    env.DB.prepare('SELECT COUNT(*) AS n FROM login_fails WHERE ip = ? AND at > ?').bind(ip, now - LOCK_MS),
  ]);
  return ((((res || [])[2] || {}).results || [])[0] || {}).n || 0;
}

export async function login(request, env, url, now = Date.now()) {
  if (!usable(env)) return page('الدخول بالباسورد مش متفعّل على السيرفر.', 403);
  if (request.headers.get('origin') !== url.origin) return page('الطلب ده مش من صفحة الدخول.', 403);
  const ip = ipKey(request.headers.get('cf-connecting-ip') || 'unknown');
  if ((await attempt(env, ip, now)) > TRIES) return page('محاولات غلط كتير. جرّب تاني بعد ربع ساعة.', 429);
  let password = '';
  try { password = String((await request.formData()).get('password') || '').trim(); } catch { /* empty form */ }
  if (!same(await sha(password), await sha(secret(env)))) return page('الباسورد غلط.', 401);
  if (env.DB) await env.DB.prepare('DELETE FROM login_fails WHERE ip = ?').bind(ip).run();
  const exp = String(now + HOURS * 3600000);
  return new Response(null, {
    status: 303,
    headers: { location: '/admin', 'cache-control': 'no-store', 'set-cookie': `mk_admin=${exp}.${await sign(env, exp)}; Path=/admin; Max-Age=${HOURS * 3600}; HttpOnly; Secure; SameSite=Strict` },
  });
}

export const logout = () => new Response(null, { status: 303, headers: { location: '/admin/login', 'cache-control': 'no-store', 'set-cookie': 'mk_admin=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict' } });
