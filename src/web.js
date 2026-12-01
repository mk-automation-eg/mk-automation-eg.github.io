// Script for every page except home: phone menu, the project inquiry form, project filters,
// and on the websites page the sample-site switcher (business and device) and the sample cart.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // phone menu
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  // project inquiry form (contact page): checked here, then sent to Web3Forms
  const form = $('#pjForm');
  if (form) {
    const status = $('#pjStatus'), btn = $('button[type=submit]', form), btnText = $('span', btn), d = form.dataset;
    const need = new URLSearchParams(location.search).get('need');
    if (need && $(`#cNeed option[value="${CSS.escape(need)}"]`)) $('#cNeed').value = need;
    // what the visitor told Mario on the home page (sessionStorage, this visit only) starts the description
    try { const m = sessionStorage.getItem('mk-desc'); if (m && !$('#cDesc').value) { $('#cDesc').value = m; form.dataset.fromMario = '1'; } sessionStorage.removeItem('mk-desc'); } catch {}
    const say = (cls, text) => { status.className = 'fstatus ' + cls; status.textContent = text; status.hidden = false; status.focus(); };
    // the five required fields, then the optional email (checked only when filled in)
    const checks = [
      ['#cName', (v) => v.length >= 2],
      ['#cCompany', (v) => v.length >= 2],
      ['#cPhone', (v) => v.replace(/\D/g, '').length >= 8],
      ['#cNeed', (v) => v !== ''],
      ['#cDesc', (v) => v.length >= 10],
      ['#cEmail', (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)],
    ];
    const check = (sel, ok) => {
      const el = $(sel), err = $('#' + el.getAttribute('aria-describedby').split(' ').pop());
      const good = ok(el.value.trim());
      el.setAttribute('aria-invalid', !good);
      err.textContent = good ? '' : el.dataset.err;
      return good;
    };
    // errors appear on submit and clear while typing; checking on blur would move the Send button under the pointer
    checks.forEach(([sel, ok]) => ['input', 'change'].forEach((ev) => $(sel).addEventListener(ev, () => { if ($(sel).getAttribute('aria-invalid') === 'true') check(sel, ok); })));
    // when sending fails, the visitor can pass the same details on WhatsApp in one tap
    const waText = () => {
      const v = (id) => $(id).value.trim(), needOpt = $('#cNeed').selectedOptions[0];
      return [d.waIntro, [v('#cName'), v('#cCompany')].filter(Boolean).join(' · '), v('#cNeed') && needOpt ? needOpt.textContent : '', v('#cDesc')].filter(Boolean).join('\n');
    };
    const sayFail = () => {
      say('bad', d.fail);
      const a = document.createElement('a');
      a.className = 'fs-wa';
      a.href = `${d.wa}?text=${encodeURIComponent(waText())}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = d.waLabel;
      status.append(' ', a);
      mkTrack('form-error', true);
    };
    // a copy of each confirmed inquiry goes to the owner's lead list (worker/leads.js) when the Worker is set up;
    // the visitor's reply never waits for it
    const saveLead = (data) => {
      if (!d.lead) return;
      const lead = { source: d.fromMario ? 'mario' : 'form', name: data.name, company: data.company, phone: data.phone, email: data.email, need: data.solution, message: data.message,
        details: [data.industry, data.branches, data.current_system, data.timeline].filter(Boolean).join(' · '), page: location.pathname, lang: document.documentElement.lang };
      fetch(d.lead, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), keepalive: true }).catch(() => {});
    };
    let lastSent = 0;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = checks.filter(([sel, ok]) => !check(sel, ok));
      if (bad.length) { const first = $(bad[0][0]), more = first.closest('details'); if (more) more.open = true; first.focus(); return; }
      if (Date.now() - lastSent < 30000) { say('bad', d.wait); return; }
      // a filled hidden field or a send within 3 seconds of loading is a bot; it gets a normal-looking reply
      if (form.botcheck.value || performance.now() < 3000) { say('ok', d.ok); return; }
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      const label = btnText.textContent;
      btnText.textContent = d.sending;
      try {
        // JSON request to Web3Forms; empty optional fields are left out
        const data = Object.fromEntries([...new FormData(form)].filter(([, v]) => v !== ''));
        // a request that hangs fails after 20 seconds, so the WhatsApp fallback always appears
        const signal = window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined;
        const r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal });
        const j = await r.json().catch(() => ({}));
        // only a confirmed success from Web3Forms counts as sent
        if (!r.ok || !(j.success === true || j.success === 'true')) throw new Error(j.message || r.status);
        lastSent = Date.now();
        saveLead(data);
        form.reset();
        say('ok', d.ok);
        mkTrack('form-submit', true);
      } catch {
        sayFail();
      } finally {
        btn.removeAttribute('aria-busy');
        btn.disabled = false;
        btnText.textContent = label;
      }
    });
  }

  // project filters (projects page); without JavaScript every project simply stays visible
  const list = $('#pjList');
  if (list) {
    const box = $('#pjFilters'), cards = $$('.pj', list), count = $('#pjCount'), none = $('#pjNone');
    const fmt = document.documentElement.lang === 'ar' ? (n) => `${n} من ${cards.length}` : (n) => `${n} of ${cards.length}`;
    const apply = () => {
      const ind = $('#fInd').value, sol = $('#fSol').value, tech = $('#fTech').value;
      let n = 0;
      cards.forEach((c) => {
        const show = (!ind || c.dataset.ind.split(' ').includes(ind)) && (!sol || c.dataset.sol.split(' ').includes(sol)) && (!tech || c.dataset.tech.split('|').includes(tech));
        c.hidden = !show;
        n += show;
      });
      // hide a category heading when none of its projects match
      $$('.pj-cat', list).forEach((c) => { c.hidden = !$$('.pj', c).some((x) => !x.hidden); });
      count.textContent = fmt(n);
      none.hidden = n > 0;
    };
    box.hidden = false;
    box.addEventListener('change', apply);
    apply();
  }

  // AI + ERP demo: scripted conversations with sample data, played one step at a time
  const box = $('.cd-box');
  if (box) {
    const tabs = $$('.cd-tab');
    const setup = (cd) => {
      const msgs = $$('.cd-m', cd), steps = $$('.cd-steps li', cd), next = $('.cd-next', cd);
      let i = 0;
      const show = () => {
        msgs.forEach((m, j) => m.classList.toggle('in', j < i));
        const reached = i ? +msgs[i - 1].dataset.step : -1;
        steps.forEach((s, j) => { s.classList.toggle('done', j <= reached); s.classList.toggle('now', j === reached); });
        const waiting = i && msgs[i - 1].dataset.act === 'confirm';
        next.hidden = i >= msgs.length || waiting;
        next.textContent = i ? box.dataset.next : box.dataset.play;
        if (i === msgs.length) mkTrack('demo-complete:' + cd.dataset.demoId);
      };
      next.addEventListener('click', () => { if (!i) mkTrack('demo-open:' + cd.dataset.demoId); i++; show(); });
      $$('.cd-ok', cd).forEach((b) => b.addEventListener('click', () => { b.disabled = true; i++; show(); }));
      $('.cd-reset', cd).addEventListener('click', () => { i = 0; $$('.cd-ok', cd).forEach((b) => { b.disabled = false; }); show(); next.focus(); });
      show();
    };
    $$('.cd', box).forEach(setup);
    tabs.forEach((b) => b.addEventListener('click', () => {
      tabs.forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('.cd', box).forEach((cd) => cd.classList.toggle('on', cd.id === b.dataset.cd));
    }));
  }

  // ERP readiness self-assessment: scored in the browser, nothing is sent
  const rd = $('#rdForm');
  if (rd) {
    const out = $('#rdOut'), d = rd.dataset;
    const levels = JSON.parse(d.levels), texts = JSON.parse(d.texts), areas = JSON.parse(d.areas), nexts = JSON.parse(d.next);
    rd.addEventListener('submit', (e) => {
      e.preventDefault();
      const score = {};
      $$('.rd-q', rd).forEach((q, i) => {
        const v = +((rd.querySelector('input[name="q' + i + '"]:checked') || {}).value || 0);
        (score[q.dataset.area] = score[q.dataset.area] || []).push(v);
      });
      const level = (vals) => { const avg = vals.reduce((a, b) => a + b, 0) / (vals.length * 2); return avg < 0.4 ? 0 : avg < 0.75 ? 1 : 2; };
      const res = Object.keys(areas).map((k) => [k, level(score[k] || [0])]);
      $('#rdAreas').innerHTML = '';
      $('#rdNext').innerHTML = '';
      res.forEach(([k, l]) => {
        const li = document.createElement('li');
        li.className = 'lv' + l;
        li.innerHTML = '<b></b><span class="lv"></span><p></p>';
        li.querySelector('b').textContent = areas[k];
        li.querySelector('.lv').textContent = levels[l];
        li.querySelector('p').textContent = texts[l];
        $('#rdAreas').append(li);
      });
      const weak = res.filter(([, l]) => l < 2).sort((a, b) => a[1] - b[1]);
      if (!weak.length) { const p = document.createElement('li'); p.textContent = d.allgood; $('#rdNext').append(p); }
      weak.forEach(([k]) => {
        const [link, name, text] = nexts[k];
        const li = document.createElement('li');
        li.innerHTML = '<a><span><b></b><small></small></span></a>';
        li.querySelector('a').href = link;
        li.querySelector('b').textContent = name;
        li.querySelector('small').textContent = text;
        $('#rdNext').append(li);
      });
      rd.hidden = true;
      out.hidden = false;
      out.focus();
      mkTrack('readiness-complete', true);
    });
    $('#rdAgain').addEventListener('click', () => { out.hidden = true; rd.hidden = false; rd.reset(); $('legend', rd).scrollIntoView({ block: 'start' }); });
  }

  // automation savings calculator: plain arithmetic on the visitor's own inputs
  const roi = $('#roiForm');
  if (roi) {
    // Western digits in both languages, like the rest of the site
    const lang = document.documentElement.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
    const num = (n) => Math.round(n).toLocaleString(lang);
    const val = (k) => Math.max(0, parseFloat(roi.elements[k].value) || 0);
    const calc = () => {
      const monthly = (val('emp') * val('tasks') * val('min') * val('days')) / 60;
      const annual = monthly * 12, cost = annual * val('cost');
      $('#roiM').textContent = num(monthly);
      $('#roiY').textContent = num(annual);
      $('#roiC').textContent = num(cost);
      $$('.roi-t tbody tr').forEach((tr) => { const p = +tr.dataset.p / 100; $('.h', tr).textContent = num(annual * p); $('.c', tr).textContent = num(cost * p); });
    };
    roi.addEventListener('input', calc);
    roi.addEventListener('submit', (e) => { e.preventDefault(); calc(); mkTrack('roi-calculated', true); });
    calc();
  }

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
