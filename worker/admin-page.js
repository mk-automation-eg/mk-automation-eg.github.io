// The owner's admin page (Arabic): customer requests and the visits report. Lead data comes from visitors, so it is
// always written with textContent, never as HTML. The inline script runs only with the per-response nonce set in the
// page's security policy.
export const adminPage = (nonce, goatcounterUrl, withLogout = false, keepDays = 90) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>لوحة إم كي أوتوميشن</title>
<style>
  :root { color-scheme: dark; --bg: #060d18; --panel: #0d1828; --panel2: #112038; --line: #1f3350; --text: #eaf2fb; --dim: #93a9c2; --brand: #33bdf2; --brand2: #2f7cf6; --ok: #34d3a9; --warn: #f2b134; --bad: #ff8f8f; --violet: #a78bfa; }
  * { box-sizing: border-box; }
  body { margin: 0; background: radial-gradient(1200px 500px at 85% -10%, #10294a 0%, transparent 60%), var(--bg); color: var(--text); font: 15px/1.6 "Segoe UI", Tahoma, system-ui, sans-serif; min-height: 100vh; }
  .wrap { max-width: 1160px; margin: 0 auto; padding: 0 16px; }
  .top { position: sticky; top: 0; z-index: 5; background: rgba(6, 13, 24, .86); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
  .top .wrap { display: flex; align-items: center; gap: 14px; min-height: 64px; flex-wrap: wrap; }
  .logo { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; font-weight: 800; letter-spacing: .5px; color: #04111f; background: linear-gradient(135deg, var(--brand), var(--brand2)); }
  .brand b { display: block; font-size: 16px; }
  .brand span, .who { color: var(--dim); font-size: 12.5px; }
  .who { margin-inline-start: auto; }
  .out { font: inherit; font-size: 13px; color: var(--dim); background: transparent; border: 1px solid var(--line); border-radius: 10px; padding: 6px 12px; min-height: 36px; cursor: pointer; }
  .tabs { display: flex; gap: 6px; padding: 14px 0 4px; }
  .tabs button { font: inherit; font-weight: 600; color: var(--dim); background: transparent; border: 1px solid transparent; border-radius: 12px; padding: 8px 16px; min-height: 42px; cursor: pointer; }
  .tabs button[aria-selected="true"] { color: var(--text); background: var(--panel); border-color: var(--line); box-shadow: inset 0 -2px 0 var(--brand); }
  main { padding: 10px 0 40px; }
  h2.sec { font-size: 15px; color: var(--dim); font-weight: 600; margin: 22px 0 10px; }
  .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
  .kpi { position: relative; overflow: hidden; background: linear-gradient(180deg, var(--panel2), var(--panel)); border: 1px solid var(--line); border-radius: 16px; padding: 14px 16px; }
  .kpi::before { content: ""; position: absolute; inset-inline-start: 0; top: 14px; bottom: 14px; width: 3px; border-radius: 3px; background: var(--c, var(--brand)); }
  .kpi b { display: block; font-size: 28px; line-height: 1.2; font-variant-numeric: tabular-nums; }
  .kpi span { color: var(--dim); font-size: 13px; }
  .kpi small { display: block; color: var(--dim); font-size: 12px; margin-top: 2px; }
  .card { background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 16px; }
  .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 12px; margin-top: 12px; }
  .card h3 { margin: 0 0 12px; font-size: 15px; }
  .chart svg { width: 100%; height: 220px; display: block; }
  .chart text { fill: var(--dim); font-size: 11px; }
  .rank { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .rank li { position: relative; display: flex; justify-content: space-between; gap: 10px; padding: 7px 10px; border-radius: 9px; overflow: hidden; font-size: 13.5px; }
  .rank li i { position: absolute; inset-block: 0; inset-inline-start: 0; background: rgba(51, 189, 242, .12); border-radius: 9px; }
  .rank li span, .rank li b { position: relative; }
  .rank li span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: ltr; text-align: right; }
  .rank li b { font-variant-numeric: tabular-nums; }
  .seg { display: inline-flex; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
  .seg button { font: inherit; color: var(--dim); background: none; border: 0; border-radius: 9px; padding: 6px 14px; min-height: 36px; cursor: pointer; }
  .seg button[aria-pressed="true"] { background: var(--panel2); color: var(--text); }
  .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 16px 0; }
  .chip { font: inherit; font-size: 13.5px; color: var(--dim); background: var(--panel); border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; min-height: 38px; cursor: pointer; }
  .chip[aria-pressed="true"] { color: var(--text); border-color: var(--brand); background: rgba(51, 189, 242, .1); }
  a { color: var(--brand); }
  .lead { background: var(--panel); border: 1px solid var(--line); border-inline-start: 4px solid var(--s, var(--brand)); border-radius: 16px; padding: 16px; margin-bottom: 12px; }
  .lead h3 { font-size: 17px; margin: 0 0 6px; }
  .meta { color: var(--dim); font-size: 13px; display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; }
  .pill { display: inline-block; border-radius: 999px; padding: 1px 10px; font-size: 12px; background: var(--panel2); border: 1px solid var(--line); }
  .pill.mario { color: var(--ok); border-color: rgba(52, 211, 169, .5); }
  .pill.st { color: var(--s); border-color: var(--s); }
  .msg { white-space: pre-wrap; margin: 12px 0; background: #0a1322; border: 1px solid var(--line); border-radius: 12px; padding: 12px; }
  .contact { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .contact a { text-decoration: none; background: var(--panel2); border: 1px solid var(--line); border-radius: 10px; padding: 6px 12px; font-size: 13.5px; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .row button, select, textarea, .row input { font: inherit; color: var(--text); background: var(--panel2); border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; min-height: 40px; }
  .row button { cursor: pointer; }
  .row .save { background: linear-gradient(135deg, var(--brand), var(--brand2)); color: #04111f; border: 0; font-weight: 700; }
  .alert { color: var(--bad); margin: 8px 0 0; }
  textarea { width: 100%; min-height: 64px; margin: 10px 0; resize: vertical; }
  .del { color: var(--bad) !important; border-color: #5a2a2a !important; background: transparent !important; }
  .empty, .err { color: var(--dim); padding: 28px; text-align: center; background: var(--panel); border: 1px dashed var(--line); border-radius: 16px; }
  .err { color: var(--bad); }
  .note { color: var(--dim); font-size: 13px; }
  .chat summary { cursor: pointer; list-style: none; }
  .chat summary::-webkit-details-marker { display: none; }
  .chat[open] summary { margin-bottom: 12px; }
  .thread { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
  .bub { white-space: pre-wrap; max-width: 85%; align-self: flex-end; background: var(--panel2); border: 1px solid var(--line); border-radius: 14px; border-end-end-radius: 4px; padding: 9px 12px; }
  .bub.me { align-self: flex-start; background: rgba(51, 189, 242, .14); border-color: rgba(51, 189, 242, .35); border-radius: 14px; border-end-start-radius: 4px; }
  .sk { background: linear-gradient(90deg, var(--panel) 0%, var(--panel2) 50%, var(--panel) 100%); background-size: 200% 100%; animation: sk 1.2s linear infinite; border-radius: 16px; border: 1px solid var(--line); }
  @keyframes sk { to { background-position: -200% 0; } }
  @media (prefers-reduced-motion: reduce) { .sk { animation: none; } }
  [hidden] { display: none !important; }
  :focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
</style>
</head>
<body>
<div class="top"><div class="wrap">
  <div class="logo" aria-hidden="true">MK</div>
  <div class="brand"><b>لوحة إم كي أوتوميشن</b><span>الطلبات والزيارات</span></div>
  <span class="who" id="who"></span>
  ${withLogout ? '<form method="post" action="/admin/logout"><button type="submit" class="out">خروج</button></form>' : ''}
</div></div>
<div class="wrap">
  <div class="tabs" role="tablist" aria-label="أقسام اللوحة">
    <button type="button" role="tab" id="t-leads" aria-controls="p-leads" aria-selected="true">طلبات العملاء</button>
    <button type="button" role="tab" id="t-chats" aria-controls="p-chats" aria-selected="false" tabindex="-1">محادثات ماريو</button>
    <button type="button" role="tab" id="t-visits" aria-controls="p-visits" aria-selected="false" tabindex="-1">الزيارات</button>
    <button type="button" role="tab" id="t-health" aria-controls="p-health" aria-selected="false" tabindex="-1">صحة ماريو</button>
  </div>
  <main>
    <section id="p-leads" role="tabpanel" aria-labelledby="t-leads">
      <div class="kpis" id="lk"></div>
      <div class="bar" id="filters" role="group" aria-label="تصفية حسب الحالة"></div>
      <div id="list" aria-live="polite"></div>
    </section>
    <section id="p-chats" role="tabpanel" aria-labelledby="t-chats" hidden>
      <div class="kpis" id="ck"></div>
      <p class="note">كل سؤال ورد بيتحفظ ${Number(keepDays) || 90} يوم وبعدين بيتمسح لوحده.</p>
      <div id="chats" aria-live="polite"></div>
    </section>
    <section id="p-visits" role="tabpanel" aria-labelledby="t-visits" hidden>
      <div class="bar"><div class="seg" role="group" aria-label="الفترة"><button type="button" data-d="7" aria-pressed="true">آخر 7 أيام</button><button type="button" data-d="30" aria-pressed="false">آخر 30 يوم</button></div>
      ${goatcounterUrl ? `<a class="note" href="${goatcounterUrl.replace(/"/g, '')}" target="_blank" rel="noopener noreferrer">التفاصيل الكاملة في GoatCounter</a>` : ''}</div>
      <div id="vbody" aria-live="polite"></div>
    </section>
    <section id="p-health" role="tabpanel" aria-labelledby="t-health" hidden>
      <div id="hbody" aria-live="polite"></div>
      <form class="card" id="forget" style="margin-top:12px">
        <h3>مسح بيانات زائر</h3>
        <p class="note">اكتب الموبايل أو الإيميل اللي الزائر استخدمه: هيتمسح طلبه وكل محادثة فيها الرقم ده أو مربوطة بطلبه. المسح نهائي.</p>
        <div class="row"><input id="fc" dir="ltr" autocomplete="off" aria-label="الموبايل أو الإيميل" placeholder="01xxxxxxxxx / name@example.com" style="flex:1"><button type="submit" class="del">مسح نهائي</button></div>
        <p class="note" id="fout" role="status"></p>
      </form>
    </section>
  </main>
</div>
<script nonce="${nonce}">
(() => {
  const STATUS = { new: ['جديد', '#33bdf2'], contacted: ['اتكلمنا', '#a78bfa'], proposal: ['عرض سعر', '#f2b134'], won: ['اتقفل', '#34d3a9'], lost: ['مش هيكمل', '#7d8ea3'] };
  const NEED = { 'custom-software': 'برمجيات مخصصة', 'erp-odoo': 'ERP وأودو', 'ai-agents': 'وكلاء ذكاء اصطناعي', 'business-automation': 'أتمتة', 'web-mobile': 'مواقع وتطبيقات', 'business-intelligence': 'تقارير ولوحات', 'system-integration': 'ربط أنظمة', 'not-sure': 'مش متأكد' };
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = String(text); return e; };
  const num = (n) => Number(n || 0).toLocaleString('en-US');
  const when = (iso) => new Date(iso).toLocaleString('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
  const digits = (p) => String(p || '').replace(/\\D/g, '');
  const kpi = ([label, value, color, sub]) => { const k = el('div', 'kpi'); if (color) k.style.setProperty('--c', color); k.append(el('b', '', value), el('span', '', label)); if (sub) k.append(el('small', '', sub)); return k; };
  const skeleton = (heights) => heights.map((h) => { const s = el('div', 'sk'); s.style.height = h + 'px'; s.style.marginBottom = '12px'; return s; });

  // ---- tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function show(tab) {
    for (const t of tabs) { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; }
    if (tab.id === 't-visits' && !vLoaded) loadVisits(7);
    if (tab.id === 't-chats' && !cLoaded) loadChats();
    if (tab.id === 't-health' && !hLoaded) loadHealth();
  }
  tabs.forEach((t, i) => {
    t.onclick = () => show(t);
    // in a right-to-left page the left arrow moves to the next tab
    t.onkeydown = (e) => { const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n); } };
  });

  // ---- Mario's conversations
  let cLoaded = false;
  async function loadChats() {
    cLoaded = true;
    $('#ck').replaceChildren(...skeleton([92]));
    $('#chats').replaceChildren(...skeleton([120, 120, 120]));
    try {
      const r = await fetch('/admin/api/chats', { headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      const turns = (await r.json()).turns || [];
      const convs = new Map();
      for (const t of turns.slice().reverse()) { if (!convs.has(t.conv)) convs.set(t.conv, []); convs.get(t.conv).push(t); }
      const list = [...convs.values()].sort((a, b) => (b[b.length - 1].at > a[a.length - 1].at ? 1 : -1));
      const week = Date.now() - 7 * 864e5;
      $('#ck').replaceChildren(...[
        ['محادثة', num(list.length), '#33bdf2'],
        ['سؤال', num(turns.length), '#2f7cf6'],
        ['محادثات آخر 7 أيام', num(list.filter((c) => Date.parse(c[c.length - 1].at) > week).length), '#34d3a9'],
        ['أسئلة بالصوت', num(turns.filter((t) => t.voice).length), '#f2b134'],
      ].map(kpi));
      const draw = () => $('#chats').replaceChildren(...(list.length ? list.map(chatCard) : [el('p', 'empty', 'لسه محدش كلّم ماريو.')]));
      function chatCard(c) {
        const first = c[0], last = c[c.length - 1];
        const card = el('details', 'lead chat');
        const sum = el('summary');
        sum.append(el('h3', '', first.question.length > 90 ? first.question.slice(0, 90) + '…' : first.question));
        const meta = el('div', 'meta');
        meta.append(el('span', 'pill', c.length + ' سؤال'), el('span', 'pill', first.lang === 'en' ? 'إنجليزي' : 'عربي'), el('span', '', when(last.at)));
        if (c.some((t) => t.voice)) meta.append(el('span', 'pill mario', 'فيها صوت'));
        if (first.page) meta.append(el('span', '', first.page));
        sum.append(meta);
        card.append(sum);
        const body = el('div', 'thread');
        for (const t of c) {
          body.append(el('div', 'bub me', (t.voice ? '🎤 ' : '') + t.question));
          body.append(el('div', 'bub', t.answer.replace(/^[ \\t]*SHOW:.*$/gim, '').trim()));
          const shows = (t.answer.match(/^[ \\t]*SHOW:(.*)$/im) || [])[1];
          if (shows) body.append(el('p', 'note', 'عرض عليه: ' + shows.trim()));
        }
        const del = el('button', 'del', 'مسح المحادثة'); del.type = 'button';
        del.onclick = async () => {
          if (!confirm('تمسح المحادثة دي نهائيًا؟')) return;
          try {
            const r = await fetch('/admin/api/chats/' + first.conv + '/delete', { method: 'POST', headers: { 'content-type': 'application/json', 'x-mk-admin': '1' }, body: '{}' });
            if (!r.ok) throw new Error(r.status);
            list.splice(list.indexOf(c), 1); draw();
          } catch { del.textContent = 'محصلش مسح'; }
        };
        const row = el('div', 'row'); row.append(del);
        card.append(body, row);
        return card;
      }
      draw();
    } catch (e) {
      $('#ck').replaceChildren();
      $('#chats').replaceChildren(el('p', 'err', 'مقدرتش أحمّل المحادثات. جرّب تحدّث الصفحة.'));
    }
  }

  // ---- requests
  let all = [], filter = '';
  async function load() {
    $('#lk').replaceChildren(...skeleton([92]));
    $('#list').replaceChildren(...skeleton([150, 150, 150]));
    try {
      const r = await fetch('/admin/api/leads', { headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      all = j.leads || [];
      $('#who').textContent = j.email === 'owner' ? 'داخل بالباسورد' : j.email;
      render();
    } catch (e) {
      $('#lk').replaceChildren();
      $('#list').replaceChildren(el('p', 'err', 'مقدرتش أحمّل الطلبات. جرّب تحدّث الصفحة.'));
    }
  }
  function stats() {
    const week = Date.now() - 7 * 864e5;
    $('#lk').replaceChildren(...[
      ['كل الطلبات', num(all.length), '#33bdf2'],
      ['آخر 7 أيام', num(all.filter((l) => Date.parse(l.created_at) > week).length), '#2f7cf6'],
      ['جديد ومحتاج رد', num(all.filter((l) => l.status === 'new').length), '#f2b134'],
      ['جه من ماريو', num(all.filter((l) => l.source === 'mario').length), '#34d3a9'],
      ['اتقفل', num(all.filter((l) => l.status === 'won').length), '#a78bfa'],
    ].map(kpi));
    $('#filters').replaceChildren(...[['', 'الكل'], ...Object.entries(STATUS).map(([k, [t]]) => [k, t])].map(([k, t]) => {
      const b = el('button', 'chip', t + ' (' + (k ? all.filter((l) => l.status === k).length : all.length) + ')');
      b.type = 'button'; b.setAttribute('aria-pressed', String(filter === k)); b.onclick = () => { filter = k; render(); }; return b;
    }));
  }
  async function save(id, body, path = '') {
    const r = await fetch('/admin/api/leads/' + id + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mk-admin': '1' }, body: JSON.stringify(body || {}) });
    if (!r.ok) throw new Error(r.status);
  }
  function card(l) {
    const c = el('article', 'lead');
    const st = STATUS[l.status] || [l.status, '#33bdf2'];
    c.style.setProperty('--s', st[1]);
    c.append(el('h3', '', l.name + (l.company ? ' · ' + l.company : '')));
    const meta = el('div', 'meta');
    meta.append(el('span', 'pill st', st[0]), el('span', 'pill' + (l.source === 'mario' ? ' mario' : ''), l.source === 'mario' ? 'من ماريو' : 'من الفورم'), el('span', '', NEED[l.need] || l.need || 'بدون تحديد'), el('span', '', when(l.created_at)));
    if (l.page) meta.append(el('span', '', l.page));
    c.append(meta);
    const contact = el('div', 'contact');
    // a request may carry only an email: no phone link and no WhatsApp button then
    if (digits(l.phone)) {
      const tel = el('a', '', l.phone); tel.href = 'tel:' + digits(l.phone); tel.dir = 'ltr';
      const wa = el('a', '', 'واتساب'); wa.href = 'https://wa.me/' + digits(l.phone); wa.target = '_blank'; wa.rel = 'noopener noreferrer';
      contact.append(tel, wa);
    }
    if (l.email) { const m = el('a', '', l.email); m.href = 'mailto:' + l.email; m.dir = 'ltr'; contact.append(m); }
    c.append(contact);
    if (l.message) c.append(el('div', 'msg', l.message));
    if (l.details) c.append(el('p', 'meta', l.details));
    const row = el('div', 'row');
    const sel = el('select'); sel.setAttribute('aria-label', 'حالة الطلب');
    for (const [k, [t]] of Object.entries(STATUS)) { const o = el('option', '', t); o.value = k; o.selected = k === l.status; sel.append(o); }
    const note = el('textarea'); note.value = l.note || ''; note.placeholder = 'ملاحظاتك عن العميل'; note.setAttribute('aria-label', 'ملاحظات');
    const ok = el('button', 'save', 'حفظ'); ok.type = 'button';
    ok.onclick = async () => { ok.disabled = true; try { await save(l.id, { status: sel.value, note: note.value }); l.status = sel.value; l.note = note.value; render(); } catch { ok.textContent = 'محصلش حفظ، جرّب تاني'; ok.disabled = false; } };
    const del = el('button', 'del', 'مسح'); del.type = 'button';
    del.onclick = async () => { if (!confirm('تمسح طلب ' + l.name + ' نهائيًا؟')) return; try { await save(l.id, null, '/delete'); all = all.filter((x) => x.id !== l.id); render(); } catch { del.textContent = 'محصلش مسح'; } };
    row.append(sel, ok, del);
    c.append(note, row);
    return c;
  }
  function render() {
    stats();
    const list = all.filter((l) => !filter || l.status === filter);
    $('#list').replaceChildren(...(list.length ? list.map(card) : [el('p', 'empty', all.length ? 'مفيش طلبات بالحالة دي.' : 'لسه مفيش طلبات. أول ما حد يبعت الفورم هيظهر هنا.')]));
  }

  // ---- visits
  let vLoaded = false;
  const ACT = { 'whatsapp-click': 'ضغطات واتساب', 'cta-primary': 'ضغطات "ابدأ مشروعك"', 'form-start': 'بدأوا يملوا الفورم', 'form-submit': 'طلبات اتبعتت', 'form-error': 'فورم فشل', 'email-click': 'ضغطات الإيميل', 'mario-ai-reply': 'ردود ماريو', 'mario-voice': 'كلموا ماريو بصوتهم', 'demo-open': 'فتحوا عرض حي', 'demo-complete': 'كمّلوا عرض حي', 'service-view': 'شافوا صفحة حل', 'case-study-open': 'فتحوا دراسة حالة' };
  const SVG = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs) => { const e = document.createElementNS(SVG, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  function chart(daily) {
    const W = 700, H = 220, P = 26, max = Math.max(1, ...daily.map((d) => d.n));
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'الزيارات كل يوم، أعلى يوم ' + max });
    const defs = svg('defs', {}), g = svg('linearGradient', { id: 'gb', x1: 0, y1: 0, x2: 0, y2: 1 });
    g.append(svg('stop', { offset: '0', 'stop-color': '#33bdf2' }), svg('stop', { offset: '1', 'stop-color': '#2f7cf6', 'stop-opacity': '.55' }));
    defs.append(g); s.append(defs);
    for (const f of [0, .5, 1]) { const y = P + (H - 2 * P) * (1 - f); s.append(svg('line', { x1: 0, x2: W, y1: y, y2: y, stroke: '#1f3350', 'stroke-dasharray': f ? '3 5' : '' })); const t = svg('text', { x: W - 2, y: y - 4, 'text-anchor': 'end' }); t.textContent = num(Math.round(max * f)); s.append(t); }
    const bw = (W - 40) / daily.length;
    daily.forEach((d, i) => {
      const h = (H - 2 * P) * d.n / max, x = 40 + i * bw;
      const r = svg('rect', { x: x + bw * .15, y: H - P - h, width: bw * .7, height: Math.max(h, d.n ? 2 : 0), rx: Math.min(6, bw * .2), fill: 'url(#gb)' });
      const tip = svg('title', {}); tip.textContent = d.day + ': ' + num(d.n) + ' زيارة'; r.append(tip); s.append(r);
      if (daily.length <= 7 || i % 5 === 0) { const t = svg('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle' }); t.textContent = d.day.slice(5); s.append(t); }
    });
    return s;
  }
  function rank(title, rows, empty) {
    const c = el('div', 'card'); c.append(el('h3', '', title));
    if (!rows.length) { c.append(el('p', 'note', empty)); return c; }
    const max = Math.max(1, ...rows.map((r) => r.n)), ul = el('ul', 'rank');
    for (const r of rows) { const li = el('li'), bar = el('i'); bar.style.width = (100 * r.n / max) + '%'; li.append(bar, el('span', '', r.name), el('b', '', num(r.n))); ul.append(li); }
    c.append(ul); return c;
  }
  async function loadVisits(days) {
    vLoaded = true;
    document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d === String(days))));
    $('#vbody').replaceChildren(...skeleton([92, 260, 220]));
    try {
      const r = await fetch('/admin/api/visits?days=' + days, { headers: { accept: 'application/json' } });
      const v = await r.json();
      if (v.off) { $('#vbody').replaceChildren(el('p', 'empty', 'تقرير الزيارات محتاج مفتاح القراءة من GoatCounter (GOATCOUNTER_TOKEN).')); return; }
      if (!r.ok) throw new Error(r.status);
      const a = v.actions || {}, sent = a['form-submit'] || 0;
      const kpis = el('div', 'kpis');
      kpis.append(...[
        ['زيارة', num(v.visits), '#33bdf2', 'آخر ' + days + ' يوم'],
        ['ضغطات واتساب', num(a['whatsapp-click']), '#34d3a9'],
        ['بدأوا يملوا الفورم', num(a['form-start']), '#f2b134'],
        ['طلبات اتبعتت', num(sent), '#a78bfa', v.visits ? 'تحويل ' + (100 * sent / v.visits).toFixed(1) + '%' : ''],
        ['ردود ماريو', num(a['mario-ai-reply']), '#2f7cf6'],
      ].map(kpi));
      const ch = el('div', 'card chart'); ch.style.marginTop = '12px'; ch.append(el('h3', '', 'الزيارات كل يوم'), chart(v.daily || []));
      const grid = el('div', 'grid2');
      grid.append(
        rank('أكتر الصفحات زيارة', (v.pages || []).map((p) => ({ name: p.path, n: p.n })), 'لسه مفيش زيارات.'),
        rank('جايين منين', (v.refs || []).map((x) => ({ name: x.name || 'دخلوا مباشر', n: x.n })), 'لسه مفيش بيانات.'),
        rank('البلاد', v.places || [], 'لسه مفيش بيانات.'),
        rank('اللي عملوه في الموقع', Object.entries(a).sort((x, y) => y[1] - x[1]).map(([k, n]) => ({ name: ACT[k] || k, n })), 'لسه مفيش ضغطات.'),
      );
      $('#vbody').replaceChildren(kpis, ch, grid);
    } catch (e) {
      $('#vbody').replaceChildren(el('p', 'err', 'مقدرتش أجيب الزيارات من GoatCounter. جرّب تاني بعد دقيقة.'));
    }
  }
  document.querySelectorAll('.seg button').forEach((b) => { b.onclick = () => loadVisits(Number(b.dataset.d)); });

  // ---- Mario's health: counters only (who answered, failures, brakes, requests), never conversation text
  let hLoaded = false;
  async function loadHealth() {
    hLoaded = true;
    $('#hbody').replaceChildren(...skeleton([92, 220, 220]));
    try {
      const r = await fetch('/admin/api/health', { headers: { accept: 'application/json' } });
      const h = await r.json();
      if (!r.ok) throw new Error(h.error || r.status);
      const today = new Date(h.now).toISOString().slice(0, 10);
      const sum = (pred, day) => h.events.filter((e) => (!day || e.day === day) && pred(e.name)).reduce((n, e) => n + e.n, 0);
      const answered = (d) => sum((x) => x.startsWith('answered:'), d), down = (d) => sum((x) => x === 'unavailable', d);
      const kpis = el('div', 'kpis');
      kpis.append(...[
        ['ردود النهارده', num(answered(today)), '#33bdf2', 'من ميزانية ' + num(h.budgets.ai) + ' في اليوم'],
        ['مقدرش يرد النهارده', num(down(today)), down(today) ? '#ff8f8f' : '#34d3a9'],
        ['ردود من بديل', num(sum((x) => x === 'fallback', today)), '#f2b134', 'الموديل الأول مكانش متاح'],
        ['طلبات اتسجلت (14 يوم)', num(sum((x) => x === 'lead:saved')), '#a78bfa', num(sum((x) => x === 'lead:duplicate')) + ' مكررة اتشالت'],
        ['اتوقفوا بالحدود (14 يوم)', num(sum((x) => x.startsWith('limited:'))), '#7d8ea3'],
      ].map(kpi));
      const resting = h.providers.filter((p) => p.until > h.now);
      const KIND = { quota: 'خلصت الحصة', auth: 'المفتاح مرفوض', gone: 'الموديل اتشال', server: 'عطل عند المزوّد', timeout: 'اتأخر', network: 'شبكة', request: 'طلب مرفوض', empty: 'رد فاضي' };
      const st = el('div', 'card'); st.append(el('h3', '', 'المزوّدين دلوقتي'));
      st.append(resting.length ? el('p', 'alert', resting.map((p) => p.name + ': ' + (KIND[p.kind] || p.kind) + '، يرجع ' + new Date(p.until).toLocaleTimeString('ar-EG-u-nu-latn', { timeStyle: 'short' })).join(' · ')) : el('p', 'note', 'كل المزوّدين متاحين.'));
      if (down(today)) st.append(el('p', 'alert', 'فيه زوار ماريو مقدرش يرد عليهم النهارده (كل المزوّدين وقعوا أو الميزانية خلصت). اتأكد من المفاتيح والحصص.'));
      if (sum((x) => x === 'search:words-only', today) > answered(today) / 2 && answered(today)) st.append(el('p', 'alert', 'البحث بالمعنى واقف أغلب النهارده (حصة Workers AI)، ماريو بيدوّر بالكلمات بس.'));
      const by = (prefix, label) => Object.entries(h.events.filter((e) => e.name.startsWith(prefix)).reduce((m, e) => ((m[e.name.slice(prefix.length)] = (m[e.name.slice(prefix.length)] || 0) + e.n), m), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ name: label ? label(k) : k, n }));
      const grid = el('div', 'grid2');
      grid.append(
        rank('مين رد (14 يوم)', by('answered:'), 'لسه مفيش ردود.'),
        rank('الأعطال (14 يوم)', by('fail:', (k) => { const [p, kd] = k.split(':'); return p + ' · ' + (KIND[kd] || kd); }), 'مفيش أعطال.'),
        rank('وقت الرد (14 يوم)', by('latency:'), 'لسه مفيش بيانات.'),
        rank('الطلبات (14 يوم)', by('lead:', (k) => ({ saved: 'اتسجلت', duplicate: 'مكررة اتشالت', limited: 'اتوقفت بالحد', invalid: 'بيانات ناقصة', 'high-intent': 'جاهز يبدأ', qualified: 'مؤهل', exploratory: 'بيستكشف', 'not qualified yet': 'لسه مش واضح' })[k] || k), 'لسه مفيش طلبات.'),
      );
      $('#hbody').replaceChildren(kpis, st, grid);
    } catch (e) {
      $('#hbody').replaceChildren(el('p', 'err', 'مقدرتش أجيب صحة ماريو. لو أول مرة، شغّل ملف الترحيل migrations/0003-mario-3.sql على قاعدة البيانات.'));
    }
  }
  $('#forget').onsubmit = async (e) => {
    e.preventDefault();
    const v = $('#fc').value.trim();
    if (!v || !confirm('تمسح كل بيانات ' + v + ' نهائيًا؟')) return;
    $('#fout').textContent = 'بيتمسح…';
    try {
      const r = await fetch('/admin/api/forget', { method: 'POST', headers: { 'content-type': 'application/json', 'x-mk-admin': '1' }, body: JSON.stringify({ contact: v }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      $('#fout').textContent = 'اتمسح: ' + j.leads + ' طلب و' + j.conversations + ' محادثة.';
      $('#fc').value = ''; cLoaded = false; load();
    } catch { $('#fout').textContent = 'محصلش مسح. اتأكد إن الرقم 8 أرقام على الأقل أو إن الإيميل صحيح.'; }
  };

  load();
})();
</script>
</body>
</html>`;
