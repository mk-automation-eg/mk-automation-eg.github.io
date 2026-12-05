// Who may open the admin page: Cloudflare Access signs in the owner, then this file checks the signed token on every
// request (signature, audience, issuer, expiry and an allow-list of emails). Without ACCESS_TEAM, ACCESS_AUD and
// ADMIN_EMAILS set, nobody gets in.
const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const decode = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));
let certs = { at: 0, keys: [] };

// fresh = an unknown kid (Access rotated its keys): refetch, but at most once a minute so forged kids cannot flood it
async function keysFor(team, now, fresh = false) {
  if (certs.keys.length && (fresh ? now - certs.at < 60000 : now - certs.at < 3600000)) return certs.keys;
  const r = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('certs ' + r.status);
  certs = { at: now, keys: (await r.json()).keys || [] };
  return certs.keys;
}

const list = (v) => (v || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
// 'admin' for the password session and ADMIN_EMAILS; 'sales' for SALES_EMAILS (requests and their follow-up only:
// no conversations, deletions or health); an email on both lists is an admin
export const roleOf = (env, who) => (who === 'owner' || list(env.ADMIN_EMAILS).includes(who) ? 'admin' : list(env.SALES_EMAILS).includes(who) ? 'sales' : '');

// returns the signed-in email, or '' when the request may not see admin data
export async function adminEmail(request, env, now = Date.now()) {
  const team = env.ACCESS_TEAM, aud = env.ACCESS_AUD;
  const allowed = [...list(env.ADMIN_EMAILS), ...list(env.SALES_EMAILS)];
  const token = request.headers.get('cf-access-jwt-assertion') || '';
  if (!team || !aud || !allowed.length || token.split('.').length !== 3) return '';
  try {
    const [h, p, sig] = token.split('.');
    const header = decode(h), claims = decode(p);
    if (header.alg !== 'RS256') return '';
    const jwk = (await keysFor(team, now)).find((k) => k.kid === header.kid) || (await keysFor(team, now, true)).find((k) => k.kid === header.kid);
    if (!jwk) return '';
    // not before / issued at, with 60 s of clock skew
    if ((claims.nbf && claims.nbf * 1000 > now + 60000) || (claims.iat && claims.iat * 1000 > now + 60000)) return '';
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
    const auds = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const email = String(claims.email || '').toLowerCase();
    if (!ok || !auds.includes(aud) || claims.iss !== `https://${team}.cloudflareaccess.com` || !(claims.exp * 1000 > now) || !allowed.includes(email)) return '';
    return email;
  } catch {
    return '';
  }
}
