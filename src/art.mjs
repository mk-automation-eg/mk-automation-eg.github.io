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

// interface sketches for case studies (HTML so text stays crisp; all numbers are sample data)
const sketches = {
  erp: (s) => `<div class="sk sk-erp"><div class="sk-bar"><i></i><i></i><i></i><b>${s.erp[0]}</b></div><table><tbody>${s.erp[1].map(([a, b, c], i) => `<tr${i === 1 ? ' class="on"' : ''}><td>${a}</td><td>${b}</td><td class="n">${c}</td></tr>`).join('')}</tbody></table></div>`,
  // a small app title bar (window dots + a chart glyph, like a real BI tool), KPI chips with a trend arrow each,
  // and a smooth trend line over a shaded area with one callout badge at its peak — all sample data
  dash: (s) => {
    const H = [52, 78, 64, 92, 70, 98, 82], n = H.length, w = 280, pad = 14, cw = w - pad * 2;
    const pts = H.map((h, i) => [pad + (i * cw) / (n - 1), 94 - (h / 100) * 74]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${pts[n - 1][0].toFixed(1)} 98 L${pts[0][0].toFixed(1)} 98 Z`;
    const peak = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    return `<div class="sk sk-dash">
      <div class="sk-bar"><i></i><i></i><i></i><svg class="sk-bar-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/></svg></div>
      <div class="sk-kpis">${s.dash[0].map(([k, v], i) => `<div><small>${k}</small><b>${v}</b><em class="${i === 1 ? 'dn' : 'up'}"><svg viewBox="0 0 10 10"><path d="M1 ${i === 1 ? '3' : '7'}L5 ${i === 1 ? '7' : '3'}L9 ${i === 1 ? '3' : '7'}"/></svg></em></div>`).join('')}</div>
      <svg class="sk-chart" viewBox="0 0 ${w} 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="area" d="${area}"/><path class="line" d="${line}"/>${pts.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4"/>`).join('')}
        <g class="peak" transform="translate(${peak[0].toFixed(1)} ${(peak[1] - 9).toFixed(1)})"><rect x="-16" y="-10" width="32" height="16" rx="7"/><text x="0" y="1.5" text-anchor="middle" direction="ltr">+18%</text></g>
      </svg>
    </div>`;
  },
  chat: (s) => `<div class="sk sk-chat">${s.chat.map(([me, t]) => `<p class="${me ? 'me' : ''}">${t}</p>`).join('')}</div>`,
  web: (s) => `<div class="sk sk-web"><div class="sk-bar"><i></i><i></i><i></i></div><div class="sk-hero"><b>${s.web[0]}</b><span>${s.web[1]}</span><em>${s.web[2]}</em></div><div class="sk-cards"><i></i><i></i><i></i></div></div>`,
  code: (s) => `<div class="sk sk-code"><div class="sk-bar"><i></i><i></i><i></i><b>eval</b></div><pre dir="ltr">${s.code.join('\n')}</pre></div>`,
};
// `d` is the language's sample data (site copy `sk`), optionally overridden per project
// with a label it is announced as one image (for example "Illustration with sample data: <project>"); without one it is decorative
export const sketch = (kind, d, label = '') => (label
  ? `<div class="sk-wrap" role="img" aria-label="${label.replace(/"/g, '&quot;')}"><div class="sk-in" aria-hidden="true">${sketches[kind](d)}</div></div>`
  : `<div class="sk-wrap" aria-hidden="true"><div class="sk-in">${sketches[kind](d)}</div></div>`);
