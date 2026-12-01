// Visitor actions counted by GoatCounter. The build puts this file in front of app.js and web.js, and every
// page loads exactly one of them, so each action has one listener.
// Nothing is counted until the owner sets GOATCOUNTER in src/layout.mjs: without it no counting script loads
// and mkTrack does nothing. Events carry the event name and the page path only, never names, phone numbers,
// emails, companies or anything typed into a form.
function mkTrack(name, withPage) {
  const g = window.goatcounter;
  if (g && g.count) g.count({ path: withPage ? `${name}:${location.pathname}` : name, title: name, event: true });
}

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
document.querySelectorAll('#pjForm, #askForm').forEach((f) => f.addEventListener('focusin', () => mkTrack('form-start', true), { once: true }));

// a service page is viewed and a case study opened once the page has loaded (the counting script loads async)
(() => {
  const p = location.pathname;
  const ev = /^\/(ar\/)?solutions\/[^/]+\/$/.test(p) ? 'service-view' : /^\/(ar\/)?projects\/[^/]+\/$/.test(p) ? 'case-study-open' : '';
  if (!ev) return;
  if (document.readyState === 'complete') mkTrack(ev, true);
  else addEventListener('load', () => mkTrack(ev, true), { once: true });
})();
