// Visitor actions counted by GoatCounter. The build puts this file in front of app.js and web.js.
// Nothing is counted until the owner sets GOATCOUNTER in src/layout.mjs: without it no counting script loads
// and mkTrack does nothing. Events carry the event name and the page path only, never names, phone numbers,
// emails, companies or anything typed into a form.
function mkTrack(name, withPage) {
  const g = window.goatcounter;
  if (g && g.count) g.count({ path: withPage ? `${name}:${location.pathname}` : name, title: name, event: true });
}

// the other pages load app.js after web.js, for Mario: the listeners below are set once
if (!window.mkReady) {
window.mkReady = true;

document.addEventListener('click', (e) => {
  const a = e.target.closest('a, button');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (a.dataset.track) mkTrack(a.dataset.track, true);
  else if (href.startsWith('https://wa.me/') || a.dataset.act === 'wa') mkTrack('whatsapp-click', true);
  else if (href.startsWith('mailto:') || a.dataset.act === 'mail') mkTrack('email-click', true);
  // the main call to action: any button that leads to the contact page
  else if (a.classList.contains('s-btn') && /^(\/ar)?\/contact\/(\?|$)/.test(href)) mkTrack('cta-primary', true);
});

// the first time a visitor touches a form on this page
document.querySelectorAll('#pjForm').forEach((f) => f.addEventListener('focusin', () => mkTrack('form-start', true), { once: true }));

// a service page is viewed and a case study opened once the page has loaded (the counting script loads async)
(() => {
  const p = location.pathname;
  const ev = /^\/(ar\/)?solutions\/[^/]+\/$/.test(p) ? 'service-view' : /^\/(ar\/)?projects\/[^/]+\/$/.test(p) ? 'case-study-open' : '';
  if (!ev) return;
  if (document.readyState === 'complete') mkTrack(ev, true);
  else addEventListener('load', () => mkTrack(ev, true), { once: true });
})();

// a visitor who works a demo (presses a button inside it), counted once per demo per page view
(() => {
  const seen = new Set();
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#dstage button')) return;
    const tab = document.querySelector('#demos .tab[aria-selected="true"]');
    const k = tab ? tab.dataset.k : '';
    if (k && !seen.has(k)) { seen.add(k); mkTrack('demo-action:' + k); }
  });
})();

// field speed from real visitors: LCP, CLS and INP, each graded good, needs-work or poor by Google's thresholds,
// sent once when the page is hidden (the grade only, never a raw timing)
(() => {
  if (!('PerformanceObserver' in window)) return;
  const v = { lcp: 0, cls: 0, inp: 0 };
  const watch = (type, fn, extra) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra }); } catch {} };
  watch('largest-contentful-paint', (e) => { v.lcp = e.startTime; });
  watch('layout-shift', (e) => { if (!e.hadRecentInput) v.cls += e.value; });
  watch('event', (e) => { if (e.interactionId) v.inp = Math.max(v.inp, e.duration); }, { durationThreshold: 40 });
  const grade = (x, good, poor) => (x <= good ? 'good' : x <= poor ? 'needs-work' : 'poor');
  let sent = false;
  addEventListener('visibilitychange', () => {
    if (sent || document.visibilityState !== 'hidden') return;
    sent = true;
    if (v.lcp) mkTrack('vital:lcp:' + grade(v.lcp, 2500, 4000), true);
    mkTrack('vital:cls:' + grade(v.cls, 0.1, 0.25), true);
    if (v.inp) mkTrack('vital:inp:' + grade(v.inp, 200, 500), true);
  });
})();
}
