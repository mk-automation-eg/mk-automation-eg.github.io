// The owner's admin page (Arabic). Lead data comes from visitors, so it is always written with textContent,
// never as HTML. The inline script runs only with the per-response nonce set in the page's security policy.
export const adminPage = (nonce, goatcounterUrl) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>طلبات إم كي أوتوميشن</title>
<style>
  :root { color-scheme: dark; --bg: #07101c; --panel: #0e1a2b; --line: #22344d; --text: #e8f0f8; --dim: #9fb3c8; --brand: #33bdf2; --ok: #3ad6b5; --warn: #f2b134; --bad: #ff8f8f; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.6 system-ui, "Segoe UI", Tahoma, sans-serif; }
  header, main { max-width: 1100px; margin: 0 auto; padding: 16px; }
  h1 { font-size: 22px; margin: 8px 0; }
  .who { color: var(--dim); font-size: 13px; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin: 14px 0; }
  .stat { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 12px; }
  .stat b { display: block; font-size: 24px; }
  .stat span { color: var(--dim); font-size: 13px; }
  .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 10px 0 16px; }
  .bar button, .lead button, select, textarea { font: inherit; color: var(--text); background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; min-height: 40px; }
  .bar button[aria-pressed="true"] { border-color: var(--brand); color: var(--brand); }
  a { color: var(--brand); }
  .lead { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 14px; margin-bottom: 12px; }
  .lead h2 { font-size: 17px; margin: 0 0 4px; }
  .meta { color: var(--dim); font-size: 13px; display: flex; flex-wrap: wrap; gap: 6px 14px; }
  .tag { display: inline-block; border: 1px solid var(--line); border-radius: 999px; padding: 0 10px; font-size: 12px; }
  .tag.mario { color: var(--ok); border-color: var(--ok); }
  .msg { white-space: pre-wrap; margin: 10px 0; background: #0a1422; border-radius: 10px; padding: 10px; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  textarea { width: 100%; min-height: 60px; margin: 8px 0; }
  .contact { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
  .del { color: var(--bad) !important; border-color: #5a2a2a !important; }
  .empty, .err { color: var(--dim); padding: 20px 0; }
  .err { color: var(--bad); }
  :focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
</style>
</head>
<body>
<header>
  <h1>طلبات العملاء</h1>
  <p class="who" id="who"></p>
  <div class="stats" id="stats"></div>
  <p>${goatcounterUrl ? `الزيارات ومصادرها: <a href="${goatcounterUrl.replace(/"/g, '')}" target="_blank" rel="noopener noreferrer">لوحة GoatCounter</a>` : 'الزيارات: فعّل GoatCounter وحط لينك لوحته في GOATCOUNTER_URL عشان يظهر هنا.'}</p>
</header>
<main>
  <div class="bar" id="filters" role="group" aria-label="تصفية حسب الحالة"></div>
  <div id="list" aria-live="polite"></div>
</main>
<script nonce="${nonce}">
(() => {
  const STATUS = { new: 'جديد', contacted: 'اتكلمنا', proposal: 'عرض سعر', won: 'اتقفل', lost: 'مش هيكمل' };
  const NEED = { 'custom-software': 'برمجيات مخصصة', 'erp-odoo': 'ERP وأودو', 'ai-agents': 'وكلاء ذكاء اصطناعي', 'business-automation': 'أتمتة', 'web-mobile': 'مواقع وتطبيقات', 'business-intelligence': 'تقارير ولوحات', 'system-integration': 'ربط أنظمة', 'not-sure': 'مش متأكد' };
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = String(text); return e; };
  let all = [], filter = '';
  const when = (iso) => new Date(iso).toLocaleString('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
  const digits = (p) => String(p || '').replace(/\\D/g, '');
  async function load() {
    $('#list').textContent = 'جاري التحميل…';
    try {
      const r = await fetch('/admin/api/leads', { headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      all = j.leads || [];
      $('#who').textContent = 'داخل باسم: ' + j.email;
      render();
    } catch (e) {
      $('#list').replaceChildren(el('p', 'err', 'مقدرتش أحمّل الطلبات. جرّب تحدّث الصفحة.'));
    }
  }
  function stats() {
    const week = Date.now() - 7 * 864e5;
    const items = [['كل الطلبات', all.length], ['آخر 7 أيام', all.filter((l) => Date.parse(l.created_at) > week).length], ['جديد', all.filter((l) => l.status === 'new').length], ['من ماريو', all.filter((l) => l.source === 'mario').length], ['اتقفل', all.filter((l) => l.status === 'won').length]];
    $('#stats').replaceChildren(...items.map(([t, n]) => { const s = el('div', 'stat'); s.append(el('b', '', n), el('span', '', t)); return s; }));
    const f = $('#filters');
    f.replaceChildren(...[['', 'الكل'], ...Object.entries(STATUS)].map(([k, t]) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(filter === k)); b.onclick = () => { filter = k; render(); }; return b; }));
  }
  async function save(id, body, path = '') {
    const r = await fetch('/admin/api/leads/' + id + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mk-admin': '1' }, body: JSON.stringify(body || {}) });
    if (!r.ok) throw new Error(r.status);
  }
  function card(l) {
    const c = el('article', 'lead');
    c.append(el('h2', '', l.name + (l.company ? ' · ' + l.company : '')));
    const meta = el('div', 'meta');
    meta.append(el('span', '', when(l.created_at)), el('span', 'tag' + (l.source === 'mario' ? ' mario' : ''), l.source === 'mario' ? 'من ماريو' : 'من الفورم'), el('span', '', NEED[l.need] || l.need || 'بدون تحديد'), el('span', '', STATUS[l.status] || l.status));
    if (l.page) meta.append(el('span', '', l.page));
    c.append(meta);
    const contact = el('div', 'contact');
    const tel = el('a', '', l.phone); tel.href = 'tel:' + digits(l.phone); tel.dir = 'ltr';
    const wa = el('a', '', 'واتساب'); wa.href = 'https://wa.me/' + digits(l.phone); wa.target = '_blank'; wa.rel = 'noopener noreferrer';
    contact.append(tel, wa);
    if (l.email) { const m = el('a', '', l.email); m.href = 'mailto:' + l.email; m.dir = 'ltr'; contact.append(m); }
    c.append(contact);
    if (l.message) c.append(el('div', 'msg', l.message));
    if (l.details) c.append(el('p', 'meta', l.details));
    const row = el('div', 'row');
    const sel = el('select'); sel.setAttribute('aria-label', 'حالة الطلب');
    for (const [k, t] of Object.entries(STATUS)) { const o = el('option', '', t); o.value = k; o.selected = k === l.status; sel.append(o); }
    const note = el('textarea'); note.value = l.note || ''; note.placeholder = 'ملاحظاتك عن العميل'; note.setAttribute('aria-label', 'ملاحظات');
    const ok = el('button', '', 'حفظ'); ok.type = 'button';
    ok.onclick = async () => { ok.disabled = true; try { await save(l.id, { status: sel.value, note: note.value }); l.status = sel.value; l.note = note.value; ok.textContent = 'اتحفظ ✓'; stats(); } catch { ok.textContent = 'محصلش حفظ، جرّب تاني'; } ok.disabled = false; };
    const del = el('button', 'del', 'مسح'); del.type = 'button';
    del.onclick = async () => { if (!confirm('تمسح طلب ' + l.name + ' نهائيًا؟')) return; try { await save(l.id, null, '/delete'); all = all.filter((x) => x.id !== l.id); render(); } catch { del.textContent = 'محصلش مسح'; } };
    row.append(sel, ok, del);
    c.append(note, row);
    return c;
  }
  function render() {
    stats();
    const list = all.filter((l) => !filter || l.status === filter);
    $('#list').replaceChildren(...(list.length ? list.map(card) : [el('p', 'empty', 'مفيش طلبات هنا لسه.')]));
  }
  load();
})();
</script>
</body>
</html>`;
