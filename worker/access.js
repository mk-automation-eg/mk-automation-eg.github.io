// Who may open the admin page: Cloudflare Access signs in the owner, then this file checks the signed token on every
// request (signature, audience, issuer, expiry and an allow-list of emails). Without ACCESS_TEAM, ACCESS_AUD and
// ADMIN_EMAILS set, nobody gets in.
const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const decode = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));
let certs = { at: 0, keys: [] };

async function keysFor(team, now) {
  if (now - certs.at < 3600000 && certs.keys.length) return certs.keys;
  const r = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('certs ' + r.status);
  certs = { at: now, keys: (await r.json()).keys || [] };
  return certs.keys;
}

// returns the signed-in email, or '' when the request may not see admin data
export async function adminEmail(request, env, now = Date.now()) {
  const team = env.ACCESS_TEAM, aud = env.ACCESS_AUD;
  const allowed = (env.ADMIN_EMAILS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const token = request.headers.get('cf-access-jwt-assertion') || '';
  if (!team || !aud || !allowed.length || token.split('.').length !== 3) return '';
  try {
    const [h, p, sig] = token.split('.');
    const header = decode(h), claims = decode(p);
    if (header.alg !== 'RS256') return '';
    const jwk = (await keysFor(team, now)).find((k) => k.kid === header.kid);
    if (!jwk) return '';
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
