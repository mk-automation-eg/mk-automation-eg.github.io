// Visits report for the admin page. The Worker reads GoatCounter's API with a read-only key (secret
// GOATCOUNTER_TOKEN) and sends the page a short summary, so the key never reaches the browser.
// GoatCounter allows 4 requests a second, so one report is 4 requests and is kept for 5 minutes.
const cache = new Map(); // days -> { at, data } (per Worker instance)

const hourIso = (t) => new Date(Math.floor(t / 3600000) * 3600000).toISOString().replace('.000', '');

export async function visits(env, days, now = Date.now()) {
  if (!env.GOATCOUNTER_TOKEN || !env.GOATCOUNTER_SITE) return { off: true };
  const hit = cache.get(days);
  if (hit && now - hit.at < 300000) return hit.data;
  const base = `https://${env.GOATCOUNTER_SITE}.goatcounter.com/api/v0/stats/`;
  const range = `start=${hourIso(now - days * 864e5)}&end=${hourIso(now + 3600000)}`;
  const get = async (path) => {
    const r = await fetch(base + path + (path.includes('?') ? '&' : '?') + range, { headers: { authorization: `Bearer ${env.GOATCOUNTER_TOKEN}`, 'content-type': 'application/json' } });
    if (!r.ok) throw Object.assign(new Error('goatcounter ' + r.status), { status: r.status });
    return r.json();
  };
  const [total, hits, refs, places] = await Promise.all([get('total'), get('hits?limit=100'), get('toprefs?limit=8'), get('locations?limit=8')]);
  const rows = (hits.hits || []);
  // events are counted as "<name>" or "<name>:<page>"; the report adds them up per name
  const actions = {};
  for (const h of rows.filter((x) => x.event)) {
    const name = String(h.path).split(':')[0];
    actions[name] = (actions[name] || 0) + (h.count || 0);
  }
  const list = (x) => (x.stats || []).map((s) => ({ name: s.name || '', n: s.count || 0 }));
  const data = {
    days,
    visits: Math.max(0, (total.total || 0) - (total.total_events || 0)),
    daily: (total.stats || []).map((s) => ({ day: s.day, n: s.daily || 0 })),
    pages: rows.filter((x) => !x.event).slice(0, 10).map((x) => ({ path: x.path, title: x.title || '', n: x.count || 0 })),
    actions,
    refs: list(refs),
    places: list(places),
  };
  cache.set(days, { at: now, data });
  return data;
}
