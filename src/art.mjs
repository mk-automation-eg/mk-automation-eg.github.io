// Small drawn visuals: one illustration per solution area, and interface sketches for case studies.
// All decorative (aria-hidden); case-study sketches carry a visible "sample data" label where they are used.
const C = { b: '#33BDF2', t: '#3AD6B5', a: '#F2B134', s: 'rgba(150,180,215,.28)', p: '#122036', d: '#0d1727', w: '#eaf1f8' };

const svg = (body) => `<svg class="art" viewBox="0 0 240 140" aria-hidden="true" focusable="false">${body}</svg>`;
const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.p}" stroke="${C.s}"/><circle cx="${x + 12}" cy="${y + 11}" r="2.5" fill="${C.s}"/><circle cx="${x + 20}" cy="${y + 11}" r="2.5" fill="${C.s}"/><circle cx="${x + 28}" cy="${y + 11}" r="2.5" fill="${C.s}"/>`;
const bar = (x, y, w, c = C.s, h = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;

const arts = {
  // a table of records with one highlighted row
  erp: svg(`${win(20, 14, 200, 112)}${[0, 1, 2, 3].map((i) => `${bar(36, 40 + i * 20, 46, i === 1 ? C.b : C.s)}${bar(92, 40 + i * 20, 70)}${bar(174, 40 + i * 20, 30, i === 1 ? C.t : C.s)}`).join('')}`),
  // two chat bubbles and an action button
  ai: svg(`<rect x="70" y="10" width="100" height="120" rx="16" fill="${C.p}" stroke="${C.s}"/><rect x="104" y="26" width="56" height="18" rx="8" fill="${C.t}" opacity=".85"/><rect x="80" y="52" width="66" height="26" rx="8" fill="${C.d}" stroke="${C.s}"/>${bar(87, 60, 46)}${bar(87, 68, 30)}<rect x="80" y="88" width="80" height="18" rx="7" fill="${C.b}"/><circle cx="56" cy="40" r="14" fill="none" stroke="${C.b}" stroke-width="2"/><path d="M51 40h10M56 35v10" stroke="${C.b}" stroke-width="2" stroke-linecap="round"/>`),
  // a browser window with a phone in front
  web: svg(`${win(14, 16, 160, 100)}${bar(30, 40, 70, C.b, 10)}${bar(30, 58, 110)}${bar(30, 70, 90)}<rect x="30" y="86" width="40" height="16" rx="6" fill="${C.t}"/><rect x="160" y="40" width="62" height="94" rx="12" fill="${C.d}" stroke="${C.s}"/>${bar(170, 56, 42, C.b, 8)}${bar(170, 72, 42)}${bar(170, 82, 30)}<rect x="170" y="100" width="42" height="14" rx="6" fill="${C.t}"/>`),
  // nodes joined by lines, feeding a bar chart
  data: svg(`<circle cx="34" cy="34" r="10" fill="${C.p}" stroke="${C.b}" stroke-width="2"/><circle cx="34" cy="70" r="10" fill="${C.p}" stroke="${C.t}" stroke-width="2"/><circle cx="34" cy="106" r="10" fill="${C.p}" stroke="${C.a}" stroke-width="2"/><path d="M44 34C80 34 80 70 110 70M44 70h66M44 106C80 106 80 70 110 70" fill="none" stroke="${C.s}" stroke-width="2"/>${win(110, 22, 116, 96)}<rect x="128" y="86" width="14" height="22" rx="3" fill="${C.b}"/><rect x="150" y="68" width="14" height="40" rx="3" fill="${C.t}"/><rect x="172" y="52" width="14" height="56" rx="3" fill="${C.b}"/><rect x="194" y="74" width="14" height="34" rx="3" fill="${C.a}"/>`),
  chart: null,
  // a code editor
  code: svg(`${win(20, 14, 200, 112)}<path d="M50 62l-12 12 12 12M190 62l12 12-12 12" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${bar(66, 46, 60, C.t)}${bar(80, 60, 80)}${bar(80, 72, 64, C.b)}${bar(80, 84, 90)}${bar(66, 98, 40, C.t)}`),
  // steps joined by arrows with an approval tick
  flow: svg(`${[0, 1, 2].map((i) => `<rect x="${18 + i * 76}" y="48" width="56" height="44" rx="10" fill="${C.p}" stroke="${i === 2 ? C.t : C.s}"/>${bar(28 + i * 76, 62, 36, i === 0 ? C.b : C.s)}${bar(28 + i * 76, 74, 24)}`).join('')}<path d="M76 70h16M152 70h16" stroke="${C.b}" stroke-width="2.5" stroke-linecap="round"/><path d="M88 65l5 5-5 5M164 65l5 5-5 5" fill="none" stroke="${C.b}" stroke-width="2.5" stroke-linecap="round"/><circle cx="198" cy="40" r="12" fill="${C.t}"/><path d="M192 40l4 4 8-8" fill="none" stroke="${C.d}" stroke-width="2.5" stroke-linecap="round"/>`),
  // two systems connected through a hub
  plug: svg(`${win(10, 34, 78, 72)}${bar(22, 58, 50, C.b)}${bar(22, 70, 40)}${bar(22, 82, 46)}${win(152, 34, 78, 72)}${bar(164, 58, 50, C.t)}${bar(164, 70, 40)}${bar(164, 82, 46)}<circle cx="120" cy="70" r="16" fill="${C.d}" stroke="${C.b}" stroke-width="2"/><path d="M88 70h16M136 70h16" stroke="${C.b}" stroke-width="2.5"/><path d="M114 70h12M120 64v12" stroke="${C.t}" stroke-width="2.5" stroke-linecap="round"/>`),
};
arts.sys = arts.erp;
arts.chart = arts.data;

export const art = (k) => arts[k] || arts.erp;

// real screenshots of a running Odoo system with sample data, one per kind and language (img/shots)
// a kind maps to its default screen; a project may name its own (stock, mrp, invoices, order, booking)
const SHOTS = { erp: 'erp', dash: 'dash', chat: 'chat', web: 'web', code: 'rag', odoobot: 'odoobot', 'wa-chat': 'wa-chat', 'wa-order': 'wa-order', stock: 'stock', mrp: 'mrp', invoices: 'invoices', order: 'order', booking: 'booking', payroll: 'payroll', attendance: 'attendance', law: 'law', payslips: 'payslips', payslip: 'payslip', accounting: 'accounting', vat: 'vat', 'crm-today': 'crm-today', 'crm-pipeline': 'crm-pipeline', 'crm-reports': 'crm-reports', 'crm-chat': 'crm-chat', 'pos-till': 'pos-till', 'pos-board': 'pos-board' };
// the first screen of a hub page: one wide screen with a phone in front of it. Decorative, the text beside it says it
export const heroShots = (wide, phone, lang) => `<div class="hs" aria-hidden="true"><img class="hs-w" src="/img/shots/${SHOTS[wide]}-${lang}.webp" srcset="/img/shots/${SHOTS[wide]}-${lang}-s.webp 800w, /img/shots/${SHOTS[wide]}-${lang}.webp 1496w" sizes="(max-width: 960px) 94vw, 640px" width="1496" height="935" fetchpriority="high" decoding="async" alt=""><img class="hs-p" src="/img/shots/${SHOTS[phone]}-${lang}-m-s.webp" srcset="/img/shots/${SHOTS[phone]}-${lang}-m-s.webp 400w, /img/shots/${SHOTS[phone]}-${lang}-m.webp 900w" sizes="(max-width: 960px) 25vw, 160px" width="900" height="1440" loading="lazy" decoding="async" alt=""></div>`;
// `hero` is for a screenshot in the first screen: load it at once, it is what paints first
// screens Odoo also lays out for a phone: small screens get that copy, so the text stays readable
const PHONE_SHOTS = new Set(Object.values(SHOTS));
// chat screens: the messages sit at the bottom of the phone copy
const CHATS = new Set(['chat', 'order', 'booking', 'rag', 'odoobot']);
// pictures that are not only a screenshot say so under them
const DRAWN = { chat: 'chatNote', order: 'chatNote', booking: 'drawnNote', rag: 'drawnNote' };
export const noteFor = (s, kind) => s[DRAWN[SHOTS[kind]]] || s.sampleNote;
export const sketch = (kind, lang, label = '', hero = false) => {
  const name = SHOTS[kind] || 'erp';
  const img = `<img class="shot" src="/img/shots/${name}-${lang}.webp" width="1496" height="935" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="${label.replace(/"/g, '&quot;')}">`;
  return PHONE_SHOTS.has(name)
    ? `<div class="sk-wrap sk-phone${CHATS.has(name) ? ' sk-chat' : ''}"><picture><source media="(max-width: 640px)" srcset="/img/shots/${name}-${lang}-m.webp" width="900" height="${CHATS.has(name) ? 1125 : 1440}">${img}</picture></div>`
    : `<div class="sk-wrap">${img}</div>`;
};
