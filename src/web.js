// Websites page: phone menu, sample-site switcher (business and device) and the sample cart.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // phone menu
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  const frame = $('.ws-frame'), screen = $('.ws-screen'), panel = $('#wsPanel'), url = $('.ws-url');
  if (!frame) return;
  const width = { phone: 390, desktop: 1200 };

  // the sample site keeps its real width and is zoomed to fit the frame
  const fit = () => {
    const w = width[frame.dataset.dev];
    const z = Math.min(1, screen.clientWidth / w);
    screen.style.setProperty('--z', z.toFixed(4));
  };
  new ResizeObserver(fit).observe(screen);

  const setDev = (dev) => {
    frame.dataset.dev = dev;
    $$('.ws-dev button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dev === dev));
    screen.scrollTop = 0;
    fit();
  };
  $('.ws-dev').addEventListener('click', (e) => { const b = e.target.closest('button[data-dev]'); if (b) setDev(b.dataset.dev); });

  const tabs = $$('.ws-tab');
  const setBiz = (id, focus) => {
    tabs.forEach((t) => {
      const on = t.dataset.biz === id;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on) { panel.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); }
    });
    $$('.ws-site, .ws-inc', panel).forEach((el) => { el.hidden = el.dataset.biz !== id; });
    url.textContent = $(`.ws-site[data-biz="${id}"] .w-brand`, panel).textContent;
    screen.scrollTop = 0;
  };
  $('.ws-tabs').addEventListener('click', (e) => { const t = e.target.closest('.ws-tab'); if (t) setBiz(t.dataset.biz); });
  $('.ws-tabs').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const rtl = document.documentElement.dir === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, Home: -i, End: tabs.length - 1 - i }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    setBiz(tabs[(i + step + tabs.length) % tabs.length].dataset.biz, true);
  });

  // sample cart in the online shop example
  const firstAdd = $('.w-add', panel);
  const addText = firstAdd && firstAdd.textContent;
  const doneText = document.documentElement.lang === 'ar' ? 'تمت الإضافة ✓' : 'Added ✓';
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('.w-add');
    if (!b || b.classList.contains('on')) return;
    b.classList.add('on');
    b.textContent = doneText;
    const n = $('.ws-site:not([hidden]) .w-count', panel);
    if (n) { n.textContent = +n.textContent + 1; n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }
    setTimeout(() => { b.classList.remove('on'); b.textContent = addText; }, 1600);
  });

  setDev(innerWidth >= 900 ? 'desktop' : 'phone');
})();
