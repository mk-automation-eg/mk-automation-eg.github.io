// The owner's admin page (Arabic): customer requests and the visits report. Lead data comes from visitors, so it is
// always written with textContent, never as HTML. The inline script runs only with the per-response nonce set in the
// page's security policy.
// role 'sales' sees the requests and the Sales Intelligence Center only (the server refuses the rest as well); intel adds
// its tab when SALES_INTEL is on
export const adminPage = (nonce, goatcounterUrl, withLogout = false, keepDays = 90, { role = 'admin', intel = false } = {}) => `<!doctype html>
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
  .tabs { display: flex; gap: 6px; padding: 14px 0 4px; overflow-x: auto; scrollbar-width: thin; }
  .tabs button { white-space: nowrap; flex: none; font: inherit; font-weight: 600; color: var(--dim); background: transparent; border: 1px solid transparent; border-radius: 12px; padding: 8px 16px; min-height: 42px; cursor: pointer; }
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
  .tbl { overflow-x: auto; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); }
  .tbl table { width: 100%; border-collapse: collapse; font-size: 13.5px; min-width: 760px; }
  .tbl th, .tbl td { padding: 10px 12px; text-align: start; border-bottom: 1px solid var(--line); vertical-align: top; }
  .tbl th { color: var(--dim); font-weight: 600; background: var(--panel2); }
  .tbl tr:last-child td { border-bottom: 0; }
  @media (max-width: 560px) {
    #hdecisions .tbl { overflow-x: visible; border: 0; background: transparent; }
    #hdecisions table { min-width: 0; display: block; }
    #hdecisions thead { display: none; }
    #hdecisions tbody { display: block; }
    #hdecisions tr { display: block; border: 1px solid var(--line); border-radius: 14px; background: var(--panel); margin-bottom: 10px; padding: 4px 12px; }
    #hdecisions td { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 0; }
    #hdecisions td::before { content: attr(data-label); color: var(--dim); font-weight: 600; flex-shrink: 0; }
  }
  .linkbtn { font: inherit; font-weight: 600; color: var(--brand); background: none; border: 0; padding: 0; min-height: 32px; cursor: pointer; text-align: start; }
  .pill.p { color: var(--p); border-color: var(--p); }
  .late { color: var(--bad); }
  .fgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; align-items: end; }
  .fgrid label, .fact label { display: grid; gap: 4px; font-size: 12.5px; color: var(--dim); }
  .fgrid input, .fgrid select, .fact input, .drawer select, .drawer input, .drawer textarea { font: inherit; color: var(--text); background: var(--panel2); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; min-height: 40px; width: 100%; }
  .fgrid button, .drawer .save, .pager button { font: inherit; font-weight: 700; border-radius: 10px; min-height: 40px; padding: 8px 14px; cursor: pointer; border: 1px solid var(--line); color: var(--text); background: var(--panel2); }
  .fgrid .save, .drawer .save { background: linear-gradient(135deg, var(--brand), var(--brand2)); color: #04111f; border: 0; }
  .pager button:disabled { opacity: .45; cursor: default; }
  .kpi.na b { font-size: 18px; color: var(--dim); }
  .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 10px; margin-bottom: 10px; }
  .src { font-size: 11.5px; color: var(--dim); }
  .src.team { color: var(--warn); }
  .why { list-style: none; margin: 8px 0; padding: 0; display: grid; gap: 4px; font-size: 13.5px; }
  .why .ok::before { content: "✓ "; color: var(--ok); }
  .why .no::before { content: "✗ "; }
  .why .no { color: var(--dim); }
  .log { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 6px; font-size: 13px; }
  .log li { background: var(--panel2); border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
  .pager { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 12px; }
  dialog.drawer { margin: 0; margin-inline-start: auto; height: 100dvh; max-height: 100dvh; width: min(640px, 100%); max-width: 100%; border: 0; border-inline-start: 1px solid var(--line); background: var(--bg); color: var(--text); padding: 0; }
  dialog.drawer::backdrop { background: rgba(0, 0, 0, .6); }
  .dhead { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: var(--panel); border-bottom: 1px solid var(--line); }
  .dhead h2 { font-size: 17px; margin: 0; flex: 1; overflow-wrap: anywhere; }
  .dbody { padding: 16px; display: grid; gap: 12px; }
  .dbody .card { overflow-wrap: anywhere; }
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
    ${intel ? '<button type="button" role="tab" id="t-intel" aria-controls="p-intel" aria-selected="false" tabindex="-1">ذكاء المبيعات</button>' : ''}
    ${role === 'admin' ? `<button type="button" role="tab" id="t-chats" aria-controls="p-chats" aria-selected="false" tabindex="-1">محادثات ماريو</button>
    <button type="button" role="tab" id="t-visits" aria-controls="p-visits" aria-selected="false" tabindex="-1">الزيارات</button>
    <button type="button" role="tab" id="t-health" aria-controls="p-health" aria-selected="false" tabindex="-1">صحة ماريو</button>` : ''}
  </div>
  <main>
    <section id="p-leads" role="tabpanel" aria-labelledby="t-leads">
      <div class="kpis" id="lk"></div>
      <div class="card" id="funnel" style="margin-top:12px"></div>
      <div class="bar" id="filters" role="group" aria-label="تصفية حسب الحالة"></div>
      <div id="list" aria-live="polite"></div>
    </section>
    ${intel ? `<section id="p-intel" role="tabpanel" aria-labelledby="t-intel" hidden>
      <form class="card" id="if" aria-label="فلاتر ذكاء المبيعات">
        <div class="fgrid">
          <label>من<input type="date" name="from" id="ifrom"></label>
          <label>لحد<input type="date" name="to" id="ito"></label>
          <label>الخدمة<select name="service" id="isvc"><option value="">كل الخدمات</option></select></label>
          <label>اللغة<select name="lang"><option value="">الكل</option><option value="ar">عربي</option><option value="en">إنجليزي</option></select></label>
          <label>المرحلة<select name="stage" id="istage"><option value="">كل المراحل</option></select></label>
          <label>الأولوية<select name="priority" id="iprio"><option value="">الكل</option></select></label>
          <label>المجال<input name="industry" maxlength="60" autocomplete="off" placeholder="مثلًا: مصنع"></label>
          <button type="submit" class="save">طبّق</button>
          <button type="reset">مسح الفلاتر</button>
        </div>
      </form>
      <p class="note" id="inote" role="status"></p>
      <div class="kpis" id="ik" aria-live="polite"></div>
      <div class="grid2" id="igrid"></div>
      <h2 class="sec">الفرص</h2>
      <div class="bar"><input id="iq" type="search" maxlength="80" autocomplete="off" aria-label="دوّر في الفرص" placeholder="دوّر بالاسم أو الشركة أو الكلام" style="flex:1;min-width:200px;font:inherit;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 12px;min-height:40px">
        <label class="note"><input type="checkbox" id="iover"> المتأخر بس</label></div>
      <div id="itable" aria-live="polite"></div>
      <div class="pager" id="ipager"></div>
    </section>
    <dialog class="drawer" id="drawer" aria-labelledby="dtitle"><div class="dhead"><h2 id="dtitle"></h2><button type="button" class="out" id="dclose">إغلاق</button></div><div class="dbody" id="dbody"></div></dialog>` : ''}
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
      <div class="card" id="dels" style="margin-top:12px"></div>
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
  const ROLE = '${role === 'sales' ? 'sales' : 'admin'}';
  const STATUS = { new: ['جديد', '#33bdf2'], contacted: ['اتكلمنا', '#a78bfa'], proposal: ['عرض سعر', '#f2b134'], won: ['اتقفل', '#34d3a9'], lost: ['مش هيكمل', '#7d8ea3'] };
  const NEED = { 'custom-software': 'برمجيات مخصصة', 'erp-odoo': 'ERP وأودو', 'ai-agents': 'وكلاء ذكاء اصطناعي', 'business-automation': 'أتمتة', 'web-mobile': 'مواقع وتطبيقات', 'business-intelligence': 'تقارير ولوحات', 'system-integration': 'ربط أنظمة', 'not-sure': 'مش متأكد' };
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = String(text); return e; };
  const num = (n) => Number(n || 0).toLocaleString('en-US');
  const when = (iso) => new Date(iso).toLocaleString('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
  const digits = (p) => String(p || '').replace(/\\D/g, '');
  const kpi = ([label, value, color, sub]) => { const k = el('div', 'kpi'); if (color) k.style.setProperty('--c', color); const v = el('b', '', value); if (/^[<>]?\\d/.test(String(value))) v.dir = 'ltr'; k.append(v, el('span', '', label)); if (sub) k.append(el('small', '', sub)); return k; };
  const skeleton = (heights) => heights.map((h) => { const s = el('div', 'sk'); s.style.height = h + 'px'; s.style.marginBottom = '12px'; return s; });

  // ---- tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function show(tab) {
    for (const t of tabs) { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; }
    if (tab.id === 't-visits' && !vLoaded) loadVisits(7);
    if (tab.id === 't-chats' && !cLoaded) loadChats();
    if (tab.id === 't-health' && !hLoaded) loadHealth();
    if (tab.id === 't-intel' && !iLoaded) loadIntel();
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
      prog = Object.fromEntries((j.progress || []).map((p) => [p.lead_id, p]));
      hist = j.history || [];
      $('#who').textContent = j.email === 'owner' ? 'داخل بالباسورد' : j.email;
      render();
    } catch (e) {
      $('#lk').replaceChildren();
      $('#list').replaceChildren(el('p', 'err', 'مقدرتش أحمّل الطلبات. جرّب تحدّث الصفحة.'));
    }
  }
  // ---- sales follow-up: stage, owner, next action, lost reason (leads.js setProgress); the funnel is counted from it
  let prog = {}, hist = [];
  const STAGE = { new: 'جديد', attempted: 'حاولنا نتواصل', contacted: 'اتكلمنا', qualified: 'مؤهل', meeting: 'اجتماع متحدد', proposal: 'عرض سعر', won: 'اتقفل', lost: 'مش هيكمل', 'not-fit': 'مش مناسب' };
  const LOST = { price: 'السعر', timing: 'التوقيت', 'no-response': 'مردش', competitor: 'راح لمنافس', 'not-a-fit': 'مش مناسب لينا', 'no-budget': 'مفيش ميزانية', other: 'سبب تاني' };
  const LEGACY = { new: 'new', attempted: 'new', contacted: 'contacted', qualified: 'contacted', meeting: 'contacted', proposal: 'proposal', won: 'won', lost: 'lost', 'not-fit': 'lost' };
  const ORDER = ['new', 'attempted', 'contacted', 'qualified', 'meeting', 'proposal', 'won'];
  const stageOf = (l) => (prog[l.id] && prog[l.id].stage) || ({ new: 'new', contacted: 'contacted', proposal: 'proposal', won: 'won', lost: 'lost' })[l.status] || 'new';
  // the furthest stage a request reached, from its history (a lost request that had a meeting still counts as a meeting)
  const reached = (l) => Math.max(ORDER.indexOf(stageOf(l)), ...hist.filter((h) => h.lead_id === l.id).map((h) => ORDER.indexOf(h.stage)));
  const field = (l, k) => ((new RegExp('^' + k + ':[ \\t]*(.+)$', 'mi').exec(l.message || '') || [])[1] || '').trim();
  function funnel() {
    const box = $('#funnel'); box.replaceChildren(el('h3', '', 'مسار المبيعات'));
    const n = all.length;
    if (!n) { box.append(el('p', 'note', 'لسه مفيش طلبات.')); return; }
    const at = (stage) => all.filter((l) => reached(l) >= ORDER.indexOf(stage)).length;
    const rate = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '—');
    const closed = all.filter((l) => ['won', 'lost', 'not-fit'].includes(stageOf(l))).length;
    const rows = [
      ['اتواصلنا معاهم', at('contacted'), rate(at('contacted'), n) + ' من كل الطلبات'],
      ['مؤهلين', at('qualified'), rate(at('qualified'), n) + ' من كل الطلبات'],
      ['وصلوا لاجتماع', at('meeting'), rate(at('meeting'), at('qualified')) + ' من المؤهلين'],
      ['عرض سعر', at('proposal'), rate(at('proposal'), at('meeting')) + ' من الاجتماعات'],
      ['اتقفلوا', at('won'), rate(at('won'), closed) + ' من اللي خلصوا'],
    ];
    const ul = el('ul', 'rank');
    for (const [label, count, sub] of rows) { const li = el('li'), bar = el('i'); bar.style.width = (100 * count / n) + '%'; li.append(bar, el('span', '', label + ' · ' + sub), el('b', '', num(count))); ul.append(li); }
    box.append(ul);
    const late = all.filter((l) => prog[l.id] && prog[l.id].next_at && prog[l.id].next_at < new Date().toISOString().slice(0, 10) && !['won', 'lost', 'not-fit'].includes(stageOf(l))).length;
    if (late) box.append(el('p', 'alert', late + ' طلب ميعاد خطوته الجاية فات.'));
    const lostWhy = {}; for (const l of all) { const p = prog[l.id]; if (p && p.lost_reason) lostWhy[p.lost_reason] = (lostWhy[p.lost_reason] || 0) + 1; }
    const byNeed = {}; for (const l of all) { const k = NEED[l.need] || 'بدون تحديد'; byNeed[k] = byNeed[k] || [0, 0]; byNeed[k][0]++; if (stageOf(l) === 'won') byNeed[k][1]++; }
    const byInd = {}; for (const l of all.filter((x) => x.source === 'mario')) { const k = field(l, 'Industry') || 'مش مذكور'; byInd[k] = (byInd[k] || 0) + 1; }
    const grid = el('div', 'grid2'); grid.style.marginTop = '12px';
    grid.append(
      rank('حسب نوع الحل (طلبات · اتقفل)', Object.entries(byNeed).map(([k, [a, w]]) => ({ name: k + ' · ' + w + ' اتقفل', n: a })), '—'),
      rank('حسب المجال (من ماريو)', Object.entries(byInd).map(([k, v]) => ({ name: k, n: v })), 'لسه مفيش.'),
      rank('ليه مكملوش', Object.entries(lostWhy).map(([k, v]) => ({ name: LOST[k] || k, n: v })), 'مفيش.'),
    );
    box.append(grid);
    if (n < 20) box.append(el('p', 'note', 'البيانات لسه قليلة (أقل من 20 طلب): النسب دي مش أساس للمقارنة ولا للأهداف لسه.'));
  }
  function stats() {
    funnel();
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
    const p = prog[l.id] || {};
    const sel = el('select'); sel.setAttribute('aria-label', 'مرحلة الطلب');
    for (const [k, t] of Object.entries(STAGE)) { const o = el('option', '', t); o.value = k; o.selected = k === stageOf(l); sel.append(o); }
    const who = el('input'); who.value = p.assigned || ''; who.placeholder = 'مين ماسكه'; who.setAttribute('aria-label', 'مين ماسك الطلب');
    const next = el('input'); next.value = p.next_action || ''; next.placeholder = 'الخطوة الجاية'; next.setAttribute('aria-label', 'الخطوة الجاية');
    const nextAt = el('input'); nextAt.type = 'date'; nextAt.value = p.next_at || ''; nextAt.setAttribute('aria-label', 'ميعاد الخطوة الجاية');
    const why = el('select'); why.setAttribute('aria-label', 'ليه مكملش');
    for (const [k, t] of Object.entries(LOST)) { const o = el('option', '', t); o.value = k; o.selected = k === p.lost_reason; why.append(o); }
    const showWhy = () => { why.hidden = !['lost', 'not-fit'].includes(sel.value); };
    sel.onchange = showWhy; showWhy();
    const follow = el('div', 'row'); follow.append(who, next, nextAt, why);
    const note = el('textarea'); note.value = l.note || ''; note.placeholder = 'ملاحظاتك عن العميل'; note.setAttribute('aria-label', 'ملاحظات');
    const ok = el('button', 'save', 'حفظ'); ok.type = 'button';
    ok.onclick = async () => {
      ok.disabled = true;
      try {
        await save(l.id, { status: LEGACY[sel.value], note: note.value });
        l.status = LEGACY[sel.value]; l.note = note.value;
        try {
          await save(l.id, { stage: sel.value, assigned: who.value, next_action: next.value, next_at: nextAt.value, lost_reason: why.value }, '/progress');
          prog[l.id] = { lead_id: l.id, stage: sel.value, assigned: who.value, next_action: next.value, next_at: nextAt.value, lost_reason: ['lost', 'not-fit'].includes(sel.value) ? why.value : null };
          hist.push({ lead_id: l.id, at: new Date().toISOString(), stage: sel.value });
        } catch { /* the follow-up tables come with the 3.1 migration; the status and note are saved */ }
        render();
      } catch { ok.textContent = 'محصلش حفظ، جرّب تاني'; ok.disabled = false; }
    };
    const del = el('button', 'del', 'مسح'); del.type = 'button';
    del.onclick = async () => { if (!confirm('تمسح طلب ' + l.name + ' نهائيًا؟')) return; try { await save(l.id, null, '/delete'); all = all.filter((x) => x.id !== l.id); render(); } catch { del.textContent = 'محصلش مسح'; } };
    row.append(sel, ok);
    if (ROLE === 'admin') row.append(del);
    c.append(note, row, follow);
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
  let hLoaded = false, hGotOnce = false, hLast = null;
  async function loadHealth() {
    hLoaded = true;
    if (!hGotOnce) { $('#hbody').replaceChildren(...skeleton([92, 220, 160, 160, 220, 220, 260])); $('#dels').replaceChildren(...skeleton([60])); }
    try {
      const r = await fetch('/admin/api/health', { headers: { accept: 'application/json' } });
      const h = await r.json();
      if (!r.ok) throw new Error(h.error || r.status);
      const today = new Date(h.now).toISOString().slice(0, 10);
      const sum = (pred, day) => h.events.filter((e) => (!day || e.day === day) && pred(e.name)).reduce((n, e) => n + e.n, 0);
      const answered = (d) => sum((x) => x.startsWith('ok:'), d), down = (d) => sum((x) => x === 'unavailable', d);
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
      const PROBLEM = { 'rate-salt-missing': 'السر RATE_SALT مش موجود أو أقصر من 32 حرف', 'db-missing': 'قاعدة البيانات D1 مش مربوطة' };
      if (h.routing) {
        const off = h.routing.filter((x) => !x.on).map((x) => x.name), trains = h.routing.filter((x) => x.on && x.trains !== false).map((x) => x.name);
        st.append(el('p', 'note', 'الخصوصية: ' + (h.noTraining ? 'المزوّدين اللي ممكن يدرّبوا على البيانات مقفولين. ' : '') + (off.length ? 'مقفول: ' + off.join('، ') + '. ' : '') + (trains.length ? 'شغالين وشروطهم المجانية بتسمح بالتدريب أو مش واضحة: ' + trains.join('، ') + '.' : 'كل الشغالين شروطهم مابتسمحش بالتدريب.')));
      }
      if (h.problems && h.problems.length) st.append(el('p', 'alert', 'الإعدادات ناقصة، فماريو موقف الردود الذكية: ' + h.problems.map((x) => PROBLEM[x] || x).join('، ') + '.'));
      if (sum((x) => x === 'd1:recovered', today)) st.append(el('p', 'alert', 'قاعدة البيانات وقعت النهارده ' + num(sum((x) => x === 'd1:recovered', today)) + ' مرة ورجعت؛ ' + num(sum((x) => x === 'd1:refused-while-down', today)) + ' سؤال اتقاله "مش متاح" وقتها.'));
      const fb = sum((x) => x === 'fallback', today);
      if (answered(today) >= 10 && fb > answered(today) / 2) st.append(el('p', 'alert', 'أكتر من نص ردود النهارده جت من موديل بديل: الموديل الأول غالبًا خلصت حصته أو فيه عطل.'));
      if (sum((x) => x === 'lead:error', today)) st.append(el('p', 'alert', 'فيه طلبات مااتحفظتش في القائمة النهارده (اتبعتت بالإيميل بس لو Web3Forms نجح).'));
      if (answered(today) > h.budgets.ai * 0.8) st.append(el('p', 'alert', 'ردود النهارده قربت من الميزانية اليومية (' + num(h.budgets.ai) + ').'));
      if (sum((x) => x.startsWith('limited:'), today) > 50) st.append(el('p', 'alert', 'عدد غير عادي من الطلبات اتوقف بالحدود النهارده: ممكن يكون حد بيحاول يستغل الشات.'));
      // percentiles from the latency bands: the upper edge of the band that holds that share of answers
      const BANDS = ['<1s', '<2s', '<3s', '<5s', '<8s', '<12s', '<20s', '>20s'];
      const lat = BANDS.map((b) => sum((x) => x === 'lat:' + b));
      const totalLat = lat.reduce((a, b) => a + b, 0);
      const pct = (q) => { let acc = 0; for (let i = 0; i < BANDS.length; i++) { acc += lat[i]; if (acc >= q * totalLat) return BANDS[i]; } return '—'; };
      const d1 = h.events.filter((e) => e.name === 'd1').reduce((m, e) => ({ n: m.n + e.n, ms: m.ms + e.ms }), { n: 0, ms: 0 });
      const perf = el('div', 'kpis'); perf.style.marginTop = '12px';
      perf.append(...[
        ['P50 وقت الرد', totalLat ? pct(0.5) : '—', '#33bdf2', '14 يوم'], ['P95', totalLat ? pct(0.95) : '—', '#f2b134'], ['P99', totalLat ? pct(0.99) : '—', '#ff8f8f'],
        ['متوسط وقت D1', d1.n ? Math.round(d1.ms / d1.n) + ' ms' : '—', '#34d3a9', 'للحدود في كل طلب'],
      ].map(kpi));
      const tok = {}; for (const e of h.events.filter((x) => x.name.startsWith('ok:'))) { const [, prov, est] = e.name.split(':'); const t = (tok[prov] = tok[prov] || { n: 0, tin: 0, tout: 0, est: false }); t.n += e.n; t.tin += e.tin; t.tout += e.tout; t.est = t.est || est === 'est'; }
      const tokens = rank('التوكنز حسب المزوّد (14 يوم، داخل/خارج)', Object.entries(tok).map(([k, t]) => ({ name: k + ' · ' + num(t.tin) + ' / ' + num(t.tout) + (t.est ? ' (تقديري)' : ''), n: t.n })), 'لسه مفيش.');
      const caps = Object.entries(h.providerBudgets || {}).map(([k, cap]) => ({ name: k + ' · الحد ' + num(cap) + ' في اليوم، اتقفل ' + num(sum((x) => x === 'cap:' + k, today)) + ' مرة النهارده', n: sum((x) => x === 'ok:' + k || x === 'ok:' + k + ':est', today) }));
      const by = (prefix, label) => Object.entries(h.events.filter((e) => e.name.startsWith(prefix)).reduce((m, e) => ((m[e.name.slice(prefix.length)] = (m[e.name.slice(prefix.length)] || 0) + e.n), m), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ name: label ? label(k) : k, n }));
      const grid = el('div', 'grid2');
      grid.append(
        rank('مين رد (14 يوم)', by('ok:', (k) => k.replace(/:est$/, '')), 'لسه مفيش ردود.'),
        rank('الأعطال (14 يوم)', by('fail:', (k) => { const [p, kd] = k.split(':'); return p + ' · ' + (KIND[kd] || kd); }), 'مفيش أعطال.'),
        tokens,
        rank('حدود المزوّدين اليومية (ردود النهارده)', caps, '—'),
        rank('الطلبات (14 يوم)', by('lead:', (k) => ({ saved: 'اتسجلت', duplicate: 'مكررة اتشالت', limited: 'اتوقفت بالحد', invalid: 'بيانات ناقصة', 'high-intent': 'جاهز يبدأ', qualified: 'مؤهل', exploratory: 'بيستكشف', 'not qualified yet': 'لسه مش واضح' })[k] || k), 'لسه مفيش طلبات.'),
      );
      hGotOnce = true; hLast = Date.now();
      const stamp = el('p', 'note'); stamp.id = 'hStamp'; stamp.textContent = 'آخر تحديث: ' + new Date(hLast).toLocaleTimeString('ar-EG-u-nu-latn', { timeStyle: 'medium' });
      $('#hbody').replaceChildren(stamp, kpis, st, voiceCard(h, sum, today), fixedCard(sum, today), perf, grid, checksCard(h), quotaCard(h, sum, today), decisionsCard(h));
      loadDeletions();
    } catch (e) {
      // a failed refresh keeps whatever last rendered correctly, with a warning on top, instead of a misleading blank page
      if (hGotOnce) { const old = $('#hStamp'); if (old) old.replaceWith(el('p', 'alert', 'آخر تحديث فشل، البيانات اللي فاضلة من قبل كده (' + new Date(hLast).toLocaleTimeString('ar-EG-u-nu-latn', { timeStyle: 'medium' }) + ').')); }
      else $('#hbody').replaceChildren(el('p', 'err', 'مقدرتش أجيب صحة ماريو. لو أول مرة، شغّل ملف الترحيل migrations/0003-mario-3.sql على قاعدة البيانات.'));
    }
  }
  // ---- voice: understood, unclear and unavailable (today and 14 days) and each transcription provider's record
  function voiceCard(h, sum, today) {
    const c = el('div', 'card'); c.id = 'hvoice'; c.style.marginTop = '12px'; c.append(el('h3', '', 'الأسئلة بالصوت'));
    const ok = (d) => sum((x) => x === 'voice:ok', d), empty = (d) => sum((x) => x === 'voice:empty', d), na = (d) => sum((x) => x === 'voice:unavailable', d);
    const rate = (d) => { const t = ok(d) + empty(d); return t ? Math.round(100 * empty(d) / t) : 0; };
    const k = el('div', 'kpis');
    k.append(...[
      ['اتفهمت النهارده', num(ok(today)), '#34d3a9', num(ok()) + ' في آخر 14 يوم'],
      ['مش واضحة النهارده', num(empty(today)), '#f2b134', num(empty()) + ' في 14 يوم · ' + rate() + '٪ من المسموع'],
      ['الصوت مش متاح النهارده', num(na(today)), na(today) ? '#ff8f8f' : '#7d8ea3', num(na()) + ' في 14 يوم'],
    ].map(kpi));
    c.append(k);
    // about one in five unclear is the owner's line; a handful of recordings is too few to judge
    const hot = ok(today) + empty(today) >= 5 && rate(today) > 20 ? rate(today) + '٪ النهارده' : ok() + empty() >= 10 && rate() > 20 ? rate() + '٪ في آخر 14 يوم' : '';
    if (hot) c.append(el('p', 'alert', 'نسبة الكلام اللي مااتفهمش ' + hot + '، أعلى من 20٪. راجع أعطال مزوّدي الصوت تحت، وجرّب تسجيل من موبايل في مكان فيه دوشة.'));
    const stt = (h.routing || []).filter((x) => /whisper/.test(x.name)).map((x) => x.name);
    const ul = el('ul', 'rank'); ul.style.marginTop = '12px';
    for (const p of stt) {
      const heard = sum((x) => x === 'voice:by:' + p), failed = sum((x) => x.startsWith('fail:' + p + ':')), capped = sum((x) => x === 'cap:' + p);
      const li = el('li'); li.append(el('span', '', p + ' · سمع ' + num(heard) + (capped ? ' · وصل لحده اليومي ' + num(capped) + ' مرة' : '')), el('b', failed ? 'late' : '', num(failed) + ' عطل'));
      ul.append(li);
    }
    c.append(el('p', 'note', 'مزوّدين الصوت بالترتيب (آخر 14 يوم): كام تسجيل سمعه كل واحد، وكام مرة وقع.'), ul);
    const limited = sum((x) => x === 'limited:voice' || x === 'limited:voice-budget'), bad = sum((x) => x === 'voice:bad-audio');
    if (limited || bad) c.append(el('p', 'note', (limited ? num(limited) + ' تسجيل وقف عند حد الصوت اليومي. ' : '') + (bad ? num(bad) + ' تسجيل نوعه أو حجمه مش مقبول.' : '')));
    return c;
  }
  // ---- the reviewed fixed replies that went out because no model could answer (all providers down, or the day's budget)
  function fixedCard(sum, today) {
    const c = el('div', 'card'); c.id = 'hfixed'; c.style.marginTop = '12px'; c.append(el('h3', '', 'ردود ثابتة (الليميت خلص)'));
    const all = (d) => sum((x) => x === 'ok:approved-answer' || x === 'ok:approved-answer:budget', d), budget = (d) => sum((x) => x === 'ok:approved-answer:budget', d);
    const k = el('div', 'kpis');
    k.append(...[
      ['النهارده', num(all(today)), '#a78bfa', num(budget(today)) + ' منهم بعد ما الميزانية اليومية خلصت'],
      ['آخر 14 يوم', num(all()), '#a78bfa', num(budget()) + ' منهم بعد ما الميزانية خلصت'],
    ].map(kpi));
    c.append(k, el('p', 'note', 'لما مفيش موديل متاح، ماريو بيبعت الرد اللي راجعناه بنفس كلامه بدل ما يقول "مش متاح".'));
    return c;
  }
  // ---- the guard checks: every rule by its Arabic name and how often it fired (14 days); the owner's rules always show
  const RULE = {
    'odoo-partner': 'قال إننا شريك رسمي لأودو', capability: 'خدمة مش بنقدمها', 'project-detail': 'تفصيلة مشروع مش عندنا', price: 'سعر أو مبلغ',
    brevity: 'رد طويل من غير ما الزائر يطلب شرح', gender: 'كلام بصيغة المؤنث', wording: '"المعلومات المتاحة" بدل "الفريق هيأكد"',
    'time-promise': 'وعد بمدة أو ميعاد', guarantee: 'ضمان', percent: 'نسبة مش موثقة', 'case-number': 'رقم عن مشروع مش موثق', sent: 'قال إن الطلب اتبعت',
    privacy: 'وعد إن البيانات مش بتخرج', voice: 'كلمة إنت رفضتها', absolute: 'نتيجة مطلقة', hosting: 'استضافة كخدمة', 'unknown-capability': 'خدمة لسه مستنية قرارك',
    'project-count': 'عدد مشاريع أكتر من الموثق', 'project-feature': 'ميزة مش في المشروع', 'project-claim': 'حاجة مش في المشروع', 'support-terms': 'شروط الدعم',
    testimonial: 'اسم عميل أو شهادة', 'internal-terms': 'كلام عن طريقة شغل ماريو', leak: 'كرر تعليماته', 'asks-own-project': 'سأل الزائر عن مشروعنا',
    language: 'لغة غير لغة الزائر', questions: 'أكتر من سؤال', 'self-intro': 'عرّف نفسه من غير داعي', 'not-live': 'نسي يقول إن الجزء مش شغال النهارده',
    downgrade: 'قلل من مشروع اتسلم', prepared: 'قال الطلب جاهز من غير طلب', 'commitment-opening': 'بدأ بـ"أكيد" على سؤال ضمان', lead: 'طلب ناقص', 'lead-missing': 'مجهزش الطلب',
  };
  const OWNER_RULES = ['odoo-partner', 'capability', 'project-detail', 'price', 'brevity', 'gender', 'wording'];
  function checksCard(h) {
    const n = {}; for (const e of h.events) if (e.name.startsWith('check:')) n[e.name.slice(6)] = (n[e.name.slice(6)] || 0) + e.n;
    const ids = [...new Set([...OWNER_RULES, ...Object.keys(n)])].sort((a, b) => (n[b] || 0) - (n[a] || 0));
    const c = rank('مراجعة الردود: كل قاعدة اشتغلت كام مرة (14 يوم)', ids.map((id) => ({ name: (RULE[id] || id) + ' · ' + id, n: n[id] || 0 })), '—');
    c.id = 'hchecks'; c.style.marginTop = '12px';
    const rw = h.events.filter((e) => e.name === 'rewritten').reduce((a, e) => a + e.n, 0);
    c.append(el('p', 'note', 'الرد اللي بيكسر قاعدة بيتكتب تاني مرة واحدة' + (rw ? ' (' + num(rw) + ' مرة في 14 يوم)' : '') + '، واللي يفضل غلط بعدها بيتشال أو بيتصلح قبل ما الزائر يشوفه.'));
    return c;
  }
  // ---- each provider's use today against its own daily cap, and Workers AI's shared daily allowance
  function quotaCard(h, sum, today) {
    const c = el('div', 'card'); c.id = 'hquota'; c.style.marginTop = '12px'; c.append(el('h3', '', 'الحصص النهارده'));
    const used = {}; for (const q of h.quota || []) used[q.name] = q.n;
    const caps = h.providerBudgets || {};
    const names = (h.routing || []).filter((x) => x.on).map((x) => x.name);
    const ul = el('ul', 'rank');
    for (const p of names) {
      const cap = caps[p];
      // a capped provider counts every try; the others show their answers and failures today
      const n = cap ? used[p] || 0 : sum((x) => x === 'ok:' + p || x === 'ok:' + p + ':est' || x === 'voice:by:' + p || x.startsWith('fail:' + p + ':'), today);
      const li = el('li'), bar = el('i'); bar.style.width = (cap ? Math.min(100, 100 * n / cap) : 0) + '%';
      li.append(bar, el('span', '', p + (cap ? ' · من ' + num(cap) + ' في اليوم' : ' · من غير حد يومي عندنا (حصة المزوّد نفسه)')), el('b', cap && n >= cap ? 'late' : '', num(n)));
      ul.append(li);
    }
    c.append(ul);
    const text = used['workers-ai'] || 0, whisper = used['workers-ai-whisper'] || 0;
    c.append(el('p', 'note', 'Workers AI النهارده: ' + num(text) + ' محاولة رد (حوالي 135 نيورون للرد، يعني تقريبًا ' + num(text * 135) + ') و' + num(whisper) + ' تسجيل صوت، والبحث بالمعنى بياخد من نفس الحصة. الحصة 10,000 نيورون في اليوم ومشتركة بين الموقع الحقيقي والـ staging، والرقم الدقيق في لوحة Cloudflare.'));
    return c;
  }
  // ---- what Mario says yes or no to, from worker/capabilities.js (read-only: a change goes through the team)
  const STATUS_AR = { CONFIRMED_OFFERED: ['بنقدمها بفريقنا', '#34d3a9'], PARTNER_DELIVERED: ['عن طريق شركة شريكة', '#33bdf2'], CONDITIONAL: ['بعد دراسة فنية', '#f2b134'],
    DEMONSTRATED: ['اتعملت في مشروع أكاديمي بس', '#a78bfa'], CONFIRMED_NOT_OFFERED: ['مش بنقدمها', '#ff8f8f'], UNKNOWN: ['مستنية قرارك', '#93a9c2'] };
  const SAYS = { CONFIRMED_OFFERED: 'أيوه، فريقنا بيعملها', PARTNER_DELIVERED: 'بنوفرها عن طريق شركة شريكة متخصصة', CONDITIONAL: 'ممكن، بعد ما الفريق يدرسها فنيًا',
    DEMONSTRATED: 'اتعملت في مشروع أكاديمي، ومش خدمة معروضة', CONFIRMED_NOT_OFFERED: 'لأ، وبيقترح البديل', UNKNOWN: 'الفريق هيأكدها مع العميل' };
  function decisionsCard(h) {
    const c = el('div', 'card'); c.id = 'hdecisions'; c.style.marginTop = '12px';
    c.append(el('h3', '', 'قراراتك اللي ماريو ماشي عليها'), el('p', 'note', 'للقراية بس. لتغيير قرار، كلّم الفريق.'));
    const rows = (h.decisions || []).slice().sort((a, b) => (a.source === 'owner' ? 0 : 1) - (b.source === 'owner' ? 0 : 1));
    const LABELS = ['الخدمة', 'الحالة', 'ماريو بيقول', 'اتقرر'];
    const t = el('div', 'tbl'), table = el('table'), head = el('tr');
    for (const x of LABELS) head.append(el('th', '', x));
    table.append(head);
    for (const d of rows) {
      const tr = el('tr'), st = STATUS_AR[d.status] || [d.status, '#93a9c2'], pill = el('span', 'pill st', st[0]);
      pill.style.setProperty('--s', st[1]);
      const name = el('td', '', d.name); name.dir = 'ltr'; name.style.textAlign = 'right';
      const date = d.decided ? new Date(d.decided).toLocaleDateString('ar-EG-u-nu-latn', { dateStyle: 'medium' }) : '—';
      const s1 = el('td'); s1.append(pill);
      const cells = [name, s1, el('td', '', SAYS[d.status] || ''), el('td', '', date + (d.source === 'owner' ? ' · قرارك' : ' · من الموقع والمشاريع'))];
      cells.forEach((cell, i) => { cell.dataset.label = LABELS[i]; });
      tr.append(...cells);
      table.append(tr);
    }
    t.append(table); c.append(t);
    return c;
  }
  // the deletion log: counts and the outside copies still to delete by hand, never the deleted contact
  async function loadDeletions() {
    const box = $('#dels'); box.replaceChildren(el('h3', '', 'سجل المسح'));
    try {
      const r = await fetch('/admin/api/deletions', { headers: { accept: 'application/json' } });
      const j = await r.json();
      if (!r.ok) throw new Error(r.status);
      if (!j.deletions.length) { box.append(el('p', 'note', 'لسه محدش طلب مسح.')); return; }
      for (const d of j.deletions) {
        const line = el('div', 'row');
        line.append(el('span', '', when(d.at) + ': ' + d.leads + ' طلب و' + d.conversations + ' محادثة'));
        if (d.external && !d.external_done_at) {
          line.append(el('span', 'alert', 'لسه: امسح الإيميل من صندوق الفريق واطلب من Web3Forms يمسحوا نسختهم'));
          const b = el('button', 'save', 'اتمسح'); b.type = 'button';
          b.onclick = async () => { b.disabled = true; await fetch('/admin/api/deletions/' + d.id + '/done', { method: 'POST', headers: { 'content-type': 'application/json', 'x-mk-admin': '1' }, body: '{}' }); loadDeletions(); };
          line.append(b);
        } else if (d.external) line.append(el('span', 'note', 'النسخ اللي برّه اتمسحت ' + when(d.external_done_at)));
        box.append(line);
      }
      box.append(el('p', 'note', 'اللي وصل لمزوّدي الذكاء الاصطناعي بيفضل حسب شروطهم، ومينفعش يتمسح من هنا.'));
    } catch { box.append(el('p', 'note', 'السجل هيظهر بعد تشغيل ملف الترحيل 0003.')); }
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

  // ---- Sales Intelligence Center (worker/intel.js): numbers from stored rows only; a number the kept rows cannot give
  // for the chosen period arrives as null and is shown as unavailable, with the reason, never as 0
  let iLoaded = false, iPage = 1, iTimer = 0;
  const PRIO = { high: ['أولوية عالية', '#34d3a9'], medium: ['أولوية متوسطة', '#f2b134'], low: ['أولوية منخفضة', '#93a9c2'], 'not-qualified': ['مش مؤهل لسه', '#7d8ea3'] };
  const SERVICE = { odoo: 'Odoo', erpnext: 'ERPNext', erp: 'ERP (المنصة مش محددة)', crm: 'CRM مخصص', payroll: 'المرتبات', fingerprint: 'ربط البصمة', mobile: 'تطبيقات موبايل', website: 'مواقع', 'web-mobile': 'مواقع وتطبيقات', bi: 'تقارير ولوحات (BI)', integration: 'ربط أنظمة', 'ai-agents': 'وكلاء ذكاء اصطناعي', automation: 'أتمتة', 'custom-software': 'برمجيات مخصصة' };
  const FACT = { company: 'الشركة', industry: 'المجال', problem: 'المشكلة', systems: 'الأنظمة الحالية', requested: 'المطلوب', impact: 'التأثير على الشغل', requirements: 'المتطلبات الفنية', dependencies: 'الربط والاعتماديات', timeline: 'الميعاد', role: 'دوره في القرار' };
  const SRC = { 'mario-summary': 'قاله العميل، ولخّصه ماريو', visitor: 'كتبه العميل', team: 'عدّله الفريق', '': 'مش معروف لسه' };
  const ASSESS = { stage: 'مرحلة الزائر', direction: 'اتجاه الحل', case: 'مشروع مشابه', open: 'أسئلة مفتوحة', confidence: 'ثقة ماريو في الحل' };
  const REASON = { need: ['فيه مشكلة شغل واضحة', 'مفيش مشكلة شغل واضحة لسه'], requirement: ['المطلوب محدد', 'المطلوب مش محدد'], fit: ['من خدماتنا', 'نوع الحل مش محدد'], decider: ['بيتكلم صاحب قرار', 'دوره في القرار مش معروف'], intent: ['فيه ميعاد أو نية للبدء', 'مفيش ميعاد'], ready: ['جاهز لخطوة جاية', 'لسه مش جاهز لخطوة جاية'], scope: ['النطاق واضح (أنظمة أو متطلبات)', 'النطاق مش واضح'], impact: ['التأثير على الشغل معروف', 'التأثير مش معروف'], 'marked-not-fit': ['', 'الفريق علّمه مش مناسب'] };
  const NEXT = { none: 'مفيش، الطلب اتقفل', 'understand-need': 'مكالمة قصيرة لفهم الاحتياج', 'prepare-proposal': 'جهّز عرض السعر', 'confirm-integration': 'اتأكد إن الربط ممكن (API أو تصدير)', 'discovery-call': 'مكالمة اكتشاف', 'book-meeting': 'حدد اجتماع' };
  const PROBLEM = { inventory: 'المخزون', 'payroll-attendance': 'المرتبات والحضور', accounting: 'الحسابات والفواتير', 'sales-followup': 'متابعة المبيعات', reporting: 'التقارير والأرقام', branches: 'الفروع', 'manual-work': 'شغل يدوي وإكسيل', 'orders-messaging': 'الطلبات والحجز والواتساب' };
  const OBJ = { price: 'السعر والتكلفة', time: 'المدة', 'existing-system': 'عندهم سيستم بالفعل', 'data-security': 'الأمان والخصوصية', proof: 'شغل سابق', support: 'الدعم بعد التسليم' };
  const FUN = { visitors: 'زوار الموقع', conversations: 'محادثات مع ماريو', engaged: 'محادثات فيها 3 أسئلة أو أكتر', discovery: 'طلبات فيها مشكلة واضحة', recommendation: 'طلبات فيها اتجاه حل من ماريو', qualified: 'طلبات مؤهلة (عالية أو متوسطة)', submitted: 'طلبات اتبعتت بموافقة العميل', followup: 'وصلنالهم', won: 'اتقفلت' };
  const ACTK = { note: 'ملاحظة', call: 'مكالمة', whatsapp: 'واتساب', email: 'إيميل', meeting: 'اجتماع', outcome: 'نتيجة' };
  const AUD = { fact: 'عدّل', activity: 'سجّل', progress: 'غيّر', note: 'غيّر' };
  const PF = { stage: 'المرحلة', assigned: 'مين ماسكه', next_action: 'الخطوة الجاية', next_at: 'ميعادها', lost_reason: 'سبب عدم الإكمال', note: 'الملاحظة' };
  let iUn = {};
  function whyNa(kind) {
    if (kind === 'visitors') return 'الزيارات في تبويب "الزيارات" (GoatCounter)';
    const u = iUn[kind];
    if (!u) return 'مفيش بيانات تكفي';
    if (u.reason === 'no-events') return 'لسه مفيش عدادات متسجلة';
    return (kind === 'conversations' ? 'المحادثات بتتمسح بعد ${Number(keepDays) || 90} يوم' : 'العدادات بتتحفظ 90 يوم') + '؛ متاح من ' + u.since;
  }
  const nk = ([label, value, color, kind, sub]) => {
    if (value === null || value === undefined) { const k = kpi([label, 'غير متاح', '#7d8ea3', kind ? whyNa(kind) : (sub || 'مفيش طلبات في الفترة')]); k.classList.add('na'); return k; }
    const u = kind && iUn[kind];
    return kpi([label, typeof value === 'number' ? num(value) : value, color, u && u.partial ? 'جزئي: محسوب من ' + u.since : sub]);
  };
  function list(title, rows, empty) {
    const c = el('div', 'card'); c.append(el('h3', '', title));
    if (!rows) { c.append(el('p', 'note', 'غير متاح: ' + empty)); return c; }
    if (!rows.length) { c.append(el('p', 'note', 'مفيش في الفترة دي.')); return c; }
    const max = Math.max(1, ...rows.map((r) => r.n || 0)), ul = el('ul', 'rank');
    for (const r of rows) { const li = el('li'), bar = el('i'); bar.style.width = (100 * (r.n || 0) / max) + '%'; li.append(bar, el('span', '', r.name + (r.why ? ' (' + r.why + ')' : '')), el('b', '', r.n === null ? 'غير متاح' : num(r.n))); ul.append(li); }
    c.append(ul); return c;
  }
  function iq() { const p = new URLSearchParams(); for (const [k, v] of new FormData($('#if'))) if (String(v).trim()) p.set(k, String(v).trim()); return p; }
  async function getJSON(u) { const r = await fetch(u, { headers: { accept: 'application/json' } }); if (!r.ok) { const e = new Error(String(r.status)); e.status = r.status; throw e; } return r.json(); }
  const fail = (e, what) => (e.status === 429 ? 'طلبات كتير في دقيقة. استنى شوية وجرّب تاني.' : e.status === 400 ? 'الفترة مش صح: "من" لازم تبقى قبل "لحد"، وأقصى مدة سنة.' : 'مقدرتش أحمّل ' + what + '. جرّب تاني.');
  const ago = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  function fillSelects() {
    if ($('#isvc').options.length > 1) return;
    for (const [k, t] of Object.entries(SERVICE)) { const o = el('option', '', t); o.value = k; $('#isvc').append(o); }
    for (const [k, t] of Object.entries(STAGE)) { const o = el('option', '', t); o.value = k; $('#istage').append(o); }
    for (const [k, [t]] of Object.entries(PRIO)) { const o = el('option', '', t); o.value = k; $('#iprio').append(o); }
    $('#ifrom').value = ago(29); $('#ito').value = ago(0);
  }
  async function loadIntel() {
    iLoaded = true; fillSelects();
    $('#ik').replaceChildren(...skeleton([92])); $('#igrid').replaceChildren(...skeleton([220, 220]));
    $('#inote').textContent = '';
    loadTable();
    try { renderSummary(await getJSON('/admin/api/intel/summary?' + iq())); }
    catch (e) { $('#ik').replaceChildren(); $('#igrid').replaceChildren(el('p', 'err', fail(e, 'الأرقام'))); }
  }
  function renderSummary(s) {
    iUn = s.unavailable || {};
    const k = s.kpis, f = s.filters, notes = [], t = s.themes;
    if (s.truncated) notes.push('الفترة فيها أكتر من 5000 طلب: الأرقام محسوبة على أحدث 5000. ضيّق الفترة.');
    if (f.need || f.service || f.stage || f.priority || f.industry) notes.push('أرقام المحادثات بتتفلتر بالفترة واللغة بس.');
    if (k.submitted < 20) notes.push('البيانات لسه قليلة (' + k.submitted + ' طلب): النسب مش أساس للمقارنة ولا للأهداف لسه.');
    $('#inote').textContent = notes.join(' ');
    const conv = iUn.conversations ? 'conversations' : '', evk = iUn.events ? 'events' : '';
    $('#ik').replaceChildren(...[
      ['محادثات مع ماريو', k.conversations, '#33bdf2', conv],
      ['زوار اتفاعلوا (3 أسئلة أو أكتر)', k.engaged, '#2f7cf6', conv],
      ['طلبات اتبعتت', k.submitted, '#a78bfa'],
      ['طلبات مؤهلة', k.qualified, '#34d3a9', '', 'أولوية عالية أو متوسطة، من الأدلة'],
      ['أولوية عالية', k.high, '#34d3a9'],
      ['نسبة الإقفال', k.conversion === null ? null : k.conversion + '%', '#f2b134', '', k.conversion === null ? 'مفيش طلبات في الفترة' : 'اتقفل من كل الطلبات'],
      ['من المحادثة لطلب', k.chatToLead === null ? null : k.chatToLead + '%', '#33bdf2', conv, k.conversations === 0 ? 'مفيش محادثات في الفترة' : 'محادثات انتهت بطلب'],
      ['اتقفل', k.won, '#34d3a9'], ['مش هيكمل', k.lost, '#7d8ea3'], ['مش مؤهل لسه', k.unqualified, '#7d8ea3'],
      ['طلبات مكررة اتمنعت', k.duplicates, '#f2b134', evk],
      ['متابعات متأخرة', k.overdue, k.overdue ? '#ff8f8f' : '#7d8ea3'],
    ].map(nk));
    const fun = list('مسار التحويل', s.funnel.map((x) => ({ name: FUN[x.key], n: x.n, why: x.n === null ? whyNa(x.key === 'visitors' ? 'visitors' : 'conversations') : ['conversations', 'engaged'].includes(x.key) && iUn.conversations && iUn.conversations.partial ? 'من ' + iUn.conversations.since : '' })));
    fun.append(el('p', 'note', 'من "طلبات فيها مشكلة" ولتحت محسوب من الطلبات. والطلب مابيتبعتش غير بموافقة العميل، والرفض مابيتسجلش.'));
    const sig = (name, n, kind) => ({ name, n, why: n === null ? whyNa(kind) : iUn[kind] && iUn[kind].partial ? 'من ' + iUn[kind].since : '' });
    $('#igrid').replaceChildren(
      fun,
      list('الطلبات حسب المرحلة', s.stages.map((x) => ({ name: STAGE[x.key] || x.key, n: x.n }))),
      list('الطلب على الخدمات (في الطلبات · اتقفل)', s.demand.requests.map((x) => ({ name: (SERVICE[x.key] || x.key) + ' · ' + x.won + ' اتقفل', n: x.n }))),
      list('الخدمات اللي اتسأل عنها في المحادثات', s.demand.conversations && s.demand.conversations.map((x) => ({ name: SERVICE[x.key] || x.key, n: x.n })), whyNa('conversations')),
      list('أكتر مشاكل العملاء (من الطلبات)', t.problems.map((x) => ({ name: PROBLEM[x.key] || x.key, n: x.n }))),
      list('اعتراضات واستفسارات متكررة (من المحادثات)', t.objections && t.objections.map((x) => ({ name: OBJ[x.key] || x.key, n: x.n })), whyNa('conversations')),
      list('إشارات من المحادثات', [
        sig('محادثات وقفت بعد سؤال واحد', t.abandoned, 'conversations'), sig('أسئلة ملقيناش لها إجابة قوية في المعرفة', t.weakSearch, 'events'),
        sig('بحث بالكلمات بس (البحث بالمعنى ماكانش متاح)', t.wordsOnly, 'events'), sig('خدمات مش بنقدمها (الحماية مسكتها)', t.unsupported, 'events'),
        sig('ردود الحماية عدّلتها', t.caught, 'events'), sig('مرات ماريو ماكانش متاح', t.unavailableAnswers, 'events'),
        sig('ردود من موديل بديل', t.fallback, 'events'), sig('طلبات فشلت أو كانت ناقصة', t.leadErrors, 'events'),
        { name: 'طلبات مش مؤهلة لسه', n: k.unqualified },
      ]),
      list('التحويل حسب المصدر واللغة', [...s.conversion.bySource.map((x) => ({ name: (x.key === 'mario' ? 'من ماريو' : 'من الفورم') + ' · ' + x.qualified + ' مؤهل · ' + x.won + ' اتقفل', n: x.n })),
        ...s.conversion.byLang.map((x) => ({ name: (x.key === 'ar' ? 'عربي' : 'إنجليزي') + ' · ' + x.won + ' اتقفل', n: x.n }))]),
    );
  }
  async function loadTable() {
    $('#itable').replaceChildren(...skeleton([220])); $('#ipager').replaceChildren();
    try {
      const p = iq(); p.set('page', String(iPage));
      if ($('#iq').value.trim()) p.set('q', $('#iq').value.trim());
      if ($('#iover').checked) p.set('overdue', '1');
      const j = await getJSON('/admin/api/intel/leads?' + p);
      if (!j.items.length) { $('#itable').replaceChildren(el('p', 'empty', j.total ? 'الصفحة دي فاضية.' : 'مفيش فرص بالفلاتر دي.')); return; }
      const box = el('div', 'tbl'), tb = el('table'), head = el('tr'), body = el('tbody'), thead = el('thead');
      for (const h of ['العميل', 'الحل', 'الأولوية', 'المرحلة', 'مين ماسكه', 'المتابعة الجاية', 'وصل']) { const th = el('th', '', h); th.scope = 'col'; head.append(th); }
      thead.append(head);
      for (const x of j.items) {
        const tr = el('tr'), name = el('td'), b = el('button', 'linkbtn', x.name + (x.company ? ' · ' + x.company : ''));
        b.type = 'button'; b.dataset.id = String(x.id); b.onclick = () => openLead(x.id, b); name.append(b);
        const pr = el('td'), pill = el('span', 'pill p', (PRIO[x.priority] || [x.priority])[0]); pill.style.setProperty('--p', (PRIO[x.priority] || [0, '#93a9c2'])[1]); pr.append(pill);
        const nx = el('td', x.overdue ? 'late' : '', x.next_at ? x.next_at + (x.overdue ? ' (فات)' : '') : '—');
        tr.append(name, el('td', '', x.services.map((k) => SERVICE[k] || k).join('، ') || '—'), pr, el('td', '', STAGE[x.stage] || x.stage), el('td', '', x.assigned || '—'), nx, el('td', '', when(x.created_at)));
        body.append(tr);
      }
      tb.append(thead, body); box.append(tb); $('#itable').replaceChildren(box);
      const prev = el('button', '', 'السابق'), next = el('button', '', 'التالي');
      prev.type = 'button'; next.type = 'button'; prev.disabled = j.page <= 1; next.disabled = j.page >= j.pages;
      prev.onclick = () => { iPage--; loadTable(); }; next.onclick = () => { iPage++; loadTable(); };
      $('#ipager').replaceChildren(prev, el('span', 'note', 'صفحة ' + j.page + ' من ' + j.pages + ' · ' + num(j.total) + ' فرصة'), next);
    } catch (e) { $('#itable').replaceChildren(el('p', 'err', fail(e, 'الفرص'))); }
  }
  async function post(u, body) {
    const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mk-admin': '1' }, body: JSON.stringify(body) });
    if (!r.ok) { const e = new Error(String(r.status)); e.status = r.status; throw e; }
    return r.json();
  }
  async function openLead(id, opener) {
    const d = $('#drawer');
    $('#dtitle').textContent = 'بيحمّل…'; $('#dbody').replaceChildren(...skeleton([120, 260, 160]));
    if (!d.open) d.showModal();
    // the table may have been redrawn after a save: focus goes back to the same request's row, or to the tab
    // (after the browser's own focus return, which lands on the closed panel when the original button is gone)
    d.onclose = () => setTimeout(() => { const b = opener && opener.isConnected ? opener : document.querySelector('#itable .linkbtn[data-id="' + Number(id) + '"]'); (b || $('#t-intel')).focus(); });
    try { renderLead(await getJSON('/admin/api/intel/leads/' + id), opener); }
    catch (e) { $('#dbody').replaceChildren(el('p', 'err', e.status === 404 ? 'الطلب ده اتمسح.' : fail(e, 'الطلب'))); }
  }
  const box2 = (title) => { const c = el('section', 'card'); c.append(el('h3', '', title)); return c; };
  function refreshAll(id, opener) { loadIntel(); load(); openLead(id, opener); }
  function renderLead(j, opener) {
    const L = j.lead, S = j.summary, P = j.progress || {}, out = [];
    $('#dtitle').textContent = L.name + (S.facts.company.value ? ' · ' + S.facts.company.value : '');
    const c1 = box2('التواصل (اتبعت بموافقة العميل)'), ct = el('div', 'contact');
    if (digits(L.phone)) { const a = el('a', '', L.phone); a.href = 'tel:' + digits(L.phone); a.dir = 'ltr'; const w = el('a', '', 'واتساب'); w.href = 'https://wa.me/' + digits(L.phone); w.target = '_blank'; w.rel = 'noopener noreferrer'; ct.append(a, w); }
    if (L.email) { const m = el('a', '', L.email); m.href = 'mailto:' + L.email; m.dir = 'ltr'; ct.append(m); }
    c1.append(ct, el('p', 'meta', (L.source === 'mario' ? 'من ماريو' : 'من الفورم') + ' · ' + when(L.created_at) + (L.page ? ' · ' + L.page : '')));
    out.push(c1);
    const c2 = box2('الأولوية وأسبابها (تقييم النظام)'), pill = el('span', 'pill p', (PRIO[S.priority] || [S.priority])[0]), ul = el('ul', 'why');
    pill.style.setProperty('--p', (PRIO[S.priority] || [0, '#93a9c2'])[1]);
    for (const r of S.reasons) { const t = (REASON[r.key] || [r.key, r.key])[r.ok ? 0 : 1]; if (t) ul.append(el('li', r.ok ? 'ok' : 'no', t)); }
    c2.append(pill, ul);
    if (S.missing.length) c2.append(el('p', 'note', 'لسه محتاجين نعرف: ' + S.missing.map((k) => FACT[k]).join('، ')));
    c2.append(el('p', '', 'الخطوة المقترحة: ' + (S.next.key === 'team' ? S.next.text + ' (حددها الفريق)' : NEXT[S.next.key] + (S.next.fields && S.next.fields.length ? ' لاستكمال ' + S.next.fields.map((k) => FACT[k]).join('، ') : ''))));
    c2.append(el('p', 'note', 'بيانات التواصل لوحدها مابتخليش الطلب مؤهل. والطلب الناقص مابيترفضش: بيفضل في مرحلته لحد ما الفريق يقرر.'));
    out.push(c2);
    const c3 = box2('حقائق من العميل'), fs = el('form'), grid = el('div', 'facts'), inputs = {};
    for (const k of Object.keys(FACT)) {
      const f = S.facts[k], lb = el('label'), w = el('div', 'fact');
      const inp = el('input'); inp.value = f.value; inp.maxLength = 400; inp.name = k; inputs[k] = inp;
      lb.append(el('span', '', FACT[k]), inp, el('span', 'src' + (f.source === 'team' ? ' team' : ''), SRC[f.source] + (f.source === 'team' && f.by ? ' (' + f.by + ')' : '')));
      w.append(lb); grid.append(w);
    }
    const st = el('p', 'note'), sv = el('button', 'save', 'احفظ التصحيح'); st.setAttribute('role', 'status'); sv.type = 'submit';
    fs.append(grid, sv, st);
    fs.onsubmit = async (e) => {
      e.preventDefault();
      const facts = {}; for (const k of Object.keys(inputs)) if (inputs[k].value.trim() !== S.facts[k].value) facts[k] = inputs[k].value;
      if (!Object.keys(facts).length) { st.textContent = 'مفيش تغيير.'; return; }
      sv.disabled = true; st.textContent = 'بيتحفظ…';
      try { await post('/admin/api/intel/leads/' + L.id + '/facts', { facts }); refreshAll(L.id, opener); }
      catch (err) { sv.disabled = false; st.textContent = err.status === 429 ? 'طلبات كتير، استنى دقيقة.' : 'محصلش حفظ، جرّب تاني.'; }
    };
    c3.append(el('p', 'note', 'أي تصحيح بيتسجل باسمك في سجل التعديلات، وكلام العميل الأصلي بيفضل زي ما هو.'), fs);
    out.push(c3);
    const said = box2('كلام العميل نفسه');
    if (S.said.length) { const l = el('ul', 'log'); for (const x of S.said) l.append(el('li', '', x)); said.append(l); }
    else said.append(el('div', 'msg', L.message || '—'));
    out.push(said);
    const as = Object.entries(S.assessment).filter(([, v]) => v);
    if (as.length) { const c = box2('رأي ماريو (تقييم، مش كلام العميل)'), l = el('ul', 'log'); for (const [k, v] of as) l.append(el('li', '', (ASSESS[k] || k) + ': ' + v)); c.append(l); out.push(c); }
    const c4 = box2('المتابعة'), fw = el('div', 'fgrid');
    const sel = el('select'); sel.setAttribute('aria-label', 'المرحلة'); for (const [k, t] of Object.entries(STAGE)) { const o = el('option', '', t); o.value = k; o.selected = k === j.stage; sel.append(o); }
    const who = el('input'); who.value = P.assigned || ''; who.placeholder = 'مين ماسكه'; who.setAttribute('aria-label', 'مين ماسكه'); who.maxLength = 60;
    const nx = el('input'); nx.value = P.next_action || ''; nx.placeholder = 'الخطوة الجاية'; nx.setAttribute('aria-label', 'الخطوة الجاية'); nx.maxLength = 200;
    const at = el('input'); at.type = 'date'; at.value = P.next_at || ''; at.setAttribute('aria-label', 'ميعاد الخطوة الجاية');
    const why = el('select'); why.setAttribute('aria-label', 'ليه مكملش'); for (const [k, t] of Object.entries(LOST)) { const o = el('option', '', t); o.value = k; o.selected = k === P.lost_reason; why.append(o); }
    const showWhy = () => { why.hidden = !['lost', 'not-fit'].includes(sel.value); }; sel.onchange = showWhy; showWhy();
    const ps = el('button', 'save', 'احفظ المتابعة'), pst = el('p', 'note'); ps.type = 'button'; pst.setAttribute('role', 'status');
    ps.onclick = async () => {
      ps.disabled = true; pst.textContent = 'بيتحفظ…';
      try { await post('/admin/api/leads/' + L.id + '/progress', { stage: sel.value, assigned: who.value, next_action: nx.value, next_at: at.value, lost_reason: why.value }); refreshAll(L.id, opener); }
      catch (err) { ps.disabled = false; pst.textContent = 'محصلش حفظ، جرّب تاني.'; }
    };
    fw.append(sel, who, nx, at, why, ps); c4.append(fw, pst);
    if (j.history.length) c4.append(el('p', 'note', 'المراحل: ' + j.history.map((h) => STAGE[h.stage] || h.stage).join(' ← ')));
    out.push(c4);
    const c5 = box2('سجل التواصل والملاحظات'), af = el('div', 'fgrid'), kind = el('select'); kind.setAttribute('aria-label', 'النوع');
    for (const [k, t] of Object.entries(ACTK)) { const o = el('option', '', t); o.value = k; kind.append(o); }
    const tx = el('textarea'); tx.maxLength = 1000; tx.placeholder = 'حصل إيه؟'; tx.setAttribute('aria-label', 'التفاصيل');
    const ab = el('button', 'save', 'سجّل'), ast = el('p', 'note'); ab.type = 'button'; ast.setAttribute('role', 'status');
    let key = '';
    ab.onclick = async () => {
      if (!tx.value.trim()) { ast.textContent = 'اكتب التفاصيل الأول.'; return; }
      // one key per entry: a retry after a network error, or a second click, saves it once
      key = key || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(16).slice(2));
      ab.disabled = true; ast.textContent = 'بيتسجل…';
      try { await post('/admin/api/intel/leads/' + L.id + '/activity', { kind: kind.value, text: tx.value, key }); key = ''; refreshAll(L.id, opener); }
      catch (err) { ab.disabled = false; ast.textContent = 'محصلش تسجيل، جرّب تاني (مش هيتكرر).'; }
    };
    af.append(kind, ab); c5.append(af, tx, ast);
    if (j.activity.length) { const l = el('ul', 'log'); for (const a of j.activity) l.append(el('li', '', when(a.at) + ' · ' + (ACTK[a.kind] || a.kind) + ' · ' + a.actor + '\\n' + a.text)); c5.append(l); }
    else c5.append(el('p', 'note', 'لسه مفيش.'));
    out.push(c5);
    const c6 = box2('سجل التعديلات');
    if (j.audit.length) { const l = el('ul', 'log'); for (const a of j.audit) l.append(el('li', '', when(a.at) + ' · ' + a.actor + ' ' + (AUD[a.action] || a.action) + ' ' + (FACT[a.field] || PF[a.field] || ACTK[a.field] || '') + (a.action === 'activity' ? '' : ': ' + (a.before || '—') + ' ← ' + (a.after || '—')))); c6.append(l); }
    else c6.append(el('p', 'note', 'لسه محدش عدّل حاجة.'));
    out.push(c6);
    if (j.conv) out.push(el('p', 'note', 'المحادثة الكاملة في تبويب "محادثات ماريو".'));
    $('#dbody').replaceChildren(...out);
  }
  if ($('#if')) {
    $('#if').onsubmit = (e) => { e.preventDefault(); iPage = 1; loadIntel(); };
    $('#if').onreset = () => setTimeout(() => { $('#ifrom').value = ago(29); $('#ito').value = ago(0); iPage = 1; loadIntel(); });
    $('#iq').oninput = () => { clearTimeout(iTimer); iTimer = setTimeout(() => { iPage = 1; loadTable(); }, 300); };
    $('#iover').onchange = () => { iPage = 1; loadTable(); };
    $('#dclose').onclick = () => $('#drawer').close();
  }

  load();
})();
</script>
</body>
</html>`;
