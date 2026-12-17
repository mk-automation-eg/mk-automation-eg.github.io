// Phone menu, the same on every page: the build puts this file in front of app.js and web.js.
(() => {
  const btn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  if (!btn || !nav || nav.dataset.ready) return;
  nav.dataset.ready = '1';
  const header = nav.closest('header'), isOpen = () => nav.classList.contains('open');
  const set = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    document.documentElement.classList.toggle('nav-open', open); // the page behind does not scroll
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => set(!isOpen()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } });
  // a tap on the dimmed page, or Tab past the header, closes it
  document.addEventListener('click', (e) => { if (isOpen() && !header.contains(e.target)) { e.preventDefault(); e.stopPropagation(); set(false); } }, true);
  header.addEventListener('focusout', (e) => { if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) set(false); });
  // a phone turned sideways past the phone layout must not stay locked
  matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) set(false); });
})();
