// Renders websites/index.html and ar/websites/index.html: the page for small businesses,
// with live sample sites drawn in HTML so search engines and visitors without JavaScript see them too.
import { SITE, WA, MAIL, logo, esc, waLink, waSvg } from './page.mjs';

const ic = {
  speed: '<path d="M12 14l4-6"/><path d="M4.5 18a9 9 0 1 1 15 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  wa: '<path d="M4 5h16v11H9l-5 4z"/>',
  lang: '<path d="M4 6h9M8.5 4v2M6 6c.5 3 2.5 5.5 5 7M11 6c-.7 3.3-3 6.2-6 8"/><path d="M13 20l4-9 4 9M14.5 17h5"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  bot: '<rect x="5" y="7" width="14" height="11" rx="4"/><path d="M12 3v4M9.5 12.5h.01M14.5 12.5h.01"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;
// simple drawings for the sample sites
const art = {
  plate: '<circle cx="60" cy="60" r="44" fill="#fff" opacity=".95"/><circle cx="60" cy="60" r="30" fill="#FDE7DC"/><path d="M44 62c4-10 28-10 32 0-4 8-28 8-32 0z" fill="#E4572E"/><circle cx="52" cy="56" r="4" fill="#7BAE37"/><circle cx="66" cy="54" r="3" fill="#F2B134"/><path d="M14 20v26M8 20v12a6 6 0 0 0 12 0V20M106 20c-6 4-6 18 0 22v34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  tooth: '<circle cx="60" cy="60" r="46" fill="#fff" opacity=".95"/><path d="M42 36c6-5 12-1 18-1s12-4 18 1c6 6 3 18 0 26-2 6-3 22-8 22s-5-14-10-14-5 14-10 14-6-16-8-22c-3-8-6-20 0-26z" fill="#E6F7F6" stroke="#0EA5A4" stroke-width="3.5" stroke-linejoin="round"/><path d="M88 26l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2B134"/>',
  flower: '<circle cx="60" cy="60" r="46" fill="#fff" opacity=".95"/><g fill="#D9467A"><circle cx="60" cy="40" r="11"/><circle cx="77" cy="52" r="11"/><circle cx="71" cy="72" r="11"/><circle cx="49" cy="72" r="11"/><circle cx="43" cy="52" r="11"/></g><circle cx="60" cy="57" r="9" fill="#F2B134"/><path d="M60 84v16M60 96c-6-6-12-6-16-4M60 92c6-6 12-6 16-4" stroke="#3F8F4A" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  dumbbell: '<circle cx="60" cy="60" r="46" fill="#fff" opacity=".95"/><g fill="#6D5EF5"><rect x="22" y="44" width="12" height="32" rx="4"/><rect x="34" y="50" width="8" height="20" rx="3"/><rect x="86" y="44" width="12" height="32" rx="4"/><rect x="78" y="50" width="8" height="20" rx="3"/></g><rect x="42" y="56" width="36" height="8" rx="3" fill="#2B2350"/>',
};

function sampleSite(c, b, i) {
  return `<div class="ws-site ${b.theme}" data-biz="${b.id}"${i ? ' hidden' : ''}>
  <div class="w-nav"><b class="w-brand">${b.name}</b><span class="w-links">${b.nav.map((n) => `<span>${n}</span>`).join('')}</span><span class="w-btn sm">${b.navBtn}${b.cart ? ' <i class="w-count">0</i>' : ''}</span></div>
  <div class="w-hero">
    <div class="w-copy"><small class="w-tag">${b.tag}</small><h3>${b.h}</h3><p>${b.p}</p><div class="w-ctas"><span class="w-btn">${b.cta}</span><span class="w-btn wa">${waSvg}${b.wa}</span></div></div>
    <div class="w-art"><svg viewBox="0 0 120 120" aria-hidden="true">${art[b.art]}</svg></div>
  </div>
  <div class="w-cards"><h4>${b.cardsH}</h4><div class="w-grid">${b.cards
    .map(([t, d, p]) => `<div class="w-card"><div class="w-thumb"></div><b>${t}</b><span>${d}</span><em>${p}</em>${b.cart ? `<button type="button" class="w-add" tabindex="-1">${c.addCart}</button>` : ''}</div>`)
    .join('')}</div></div>
  <div class="w-info">${b.info.map(([k, v]) => `<div><small>${k}</small><span>${v}</span></div>`).join('')}</div>
  <div class="w-foot">© ${b.name} · ${c.madeBy}</div>
  <span class="w-fab">${waSvg}</span>
</div>`;
}

export function renderWebsites(c, { inlineScript, cspHash }) {
  const ar = c.lang === 'ar';
  const up = ar ? '../../' : '../';
  const url = SITE + (ar ? 'ar/' : '') + 'websites/';
  const other = SITE + (ar ? '' : 'ar/') + 'websites/';
  const home = SITE + (ar ? 'ar/' : '');
  const csp = [
    "default-src 'self'", `script-src 'self' '${cspHash}'`, "style-src 'self' 'unsafe-inline'",
    "font-src 'self'", "img-src 'self' data:", "connect-src 'self'", "form-action 'none'", "base-uri 'self'", "object-src 'none'", 'upgrade-insecure-requests',
  ].join('; ');
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service', '@id': url + '#service', name: c.title.split(' | ')[0], serviceType: 'Website design',
        description: c.desc, inLanguage: c.lang, url, provider: { '@id': SITE + '#business' },
        areaServed: { '@type': 'Country', name: 'Egypt' },
        audience: { '@type': 'BusinessAudience', name: 'Small businesses' },
      },
      { '@type': 'ProfessionalService', '@id': SITE + '#business', name: 'MK Automation', url: SITE, telephone: '+' + WA, email: MAIL, address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' } },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: c.home, item: home },
          { '@type': 'ListItem', position: 2, name: c.crumb, item: url },
        ],
      },
      { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: c.lang, mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.join(' ') } })) },
    ],
  };
  const plainLogo = logo.replace('role="img" aria-label="MK"', 'aria-hidden="true" focusable="false"');

  return `<!doctype html>
<html lang="${c.lang}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${c.title}</title>
<meta name="description" content="${esc(c.desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="google-site-verification" content="1NU-Pdr-djGMhmamJnBWGnbB_yeWkftKDBWXZCdk6H8">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${SITE}websites/">
<link rel="alternate" hreflang="ar" href="${SITE}ar/websites/">
<link rel="alternate" hreflang="x-default" href="${SITE}websites/">
<meta name="theme-color" content="#060B14">
<meta name="color-scheme" content="dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="${up}favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="${up}favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MK Automation">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${c.og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(c.ogAlt)}">
<meta property="og:locale" content="${ar ? 'ar_EG' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(c.desc)}">
<meta name="twitter:image" content="${SITE}${c.og}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${(ar ? ['alexandria-arabic-600-700', 'ibm-plex-sans-arabic-arabic-400'] : ['alexandria-latin-600-700', 'ibm-plex-sans-latin']).map((f) => `<link rel="preload" href="${up}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${up}style.css?v=00000000">
<script>${inlineScript}</script>
</head>
<body class="ws-page">
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="mkg" gradientUnits="userSpaceOnUse" x1="1838" y1="-1490" x2="3470" y2="0"><stop offset="0" stop-color="#33BDF2"/><stop offset="1" stop-color="#3AD6B5"/></linearGradient></defs></svg>
<a class="s-skip" href="#main">${c.skip}</a>
<header class="s-header">
  <div class="s-wrap">
    <a class="s-logo" href="../" aria-label="MK Automation">${logo}<span class="s-word">Automation</span></a>
    <nav class="s-nav" id="nav" aria-label="${esc(c.navLabel)}">
      ${c.nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}
      <a class="s-btn light" href="${waLink(c.waHello)}" target="_blank" rel="noopener">${c.ctaTalk}</a>
    </nav>
    <a class="s-lang" id="lang" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}">${c.otherLang}</a>
    <a class="s-btn light sm" href="${waLink(c.waHello)}" target="_blank" rel="noopener">${c.ctaTalk}</a>
    <button type="button" class="s-menu" id="menuBtn" aria-controls="nav" aria-expanded="false" aria-label="${esc(c.menu)}"><svg class="bars" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>
</header>

<main id="main" tabindex="-1">
  <section class="s-hero ws-hero" id="hero">
    <div class="s-wrap">
      <div>
        <nav class="ws-crumbs" aria-label="Breadcrumb"><a href="../">${c.home}</a><span aria-hidden="true">/</span><span aria-current="page">${c.crumb}</span></nav>
        <p class="s-eyebrow"><i></i>${c.kicker}</p>
        <h1>${c.h1}</h1>
        <p class="s-lead">${c.lead}</p>
        <div class="s-cta">
          <a class="s-btn primary" href="#examples">${c.ctaExamples}</a>
          <a class="s-btn ghost" href="${waLink(c.waHello)}" target="_blank" rel="noopener">${waSvg}${c.waBtn}</a>
        </div>
        <ul class="ws-points">${c.heroPoints.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
      <div class="ws-heroart" aria-hidden="true" inert>
        ${[2, 1].map((k) => `<div class="ws-mini"><div class="ws-mini-screen">${sampleSite(c, c.biz[k], 0)}</div></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="s-sec alt" id="examples" aria-labelledby="ex-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.exKicker}</p>
        <h2 id="ex-h">${c.exH}</h2>
        <p>${c.exP}</p>
      </div>
      <div class="ws-bar">
        <div class="ws-tabs" role="tablist" aria-label="${esc(c.exKicker)}">
          ${c.biz.map((b, i) => `<button type="button" role="tab" class="ws-tab" id="wt-${b.id}" data-biz="${b.id}" aria-selected="${!i}" aria-controls="wsPanel" tabindex="${i ? -1 : 0}"><span class="dot ${b.theme}"></span>${b.tab}</button>`).join('')}
        </div>
        <div class="ws-dev" role="group" aria-label="${esc(c.phone)} / ${esc(c.desktop)}">
          <button type="button" data-dev="phone" aria-pressed="true">${icon('phone')}${c.phone}</button>
          <button type="button" data-dev="desktop" aria-pressed="false">${icon('desktop')}${c.desktop}</button>
        </div>
      </div>
      <div class="ws-show" id="wsPanel" role="tabpanel" aria-labelledby="wt-${c.biz[0].id}">
        <div class="ws-frame" data-dev="phone">
          <div class="ws-chrome"><i></i><i></i><i></i><span class="ws-url">${c.biz[0].name}</span></div>
          <div class="ws-screen" tabindex="0" aria-label="${esc(c.sample)}">
            ${c.biz.map((b, i) => sampleSite(c, b, i)).join('\n')}
          </div>
        </div>
        <aside class="ws-side">
          <p class="ws-sample">${c.sample}</p>
          ${c.biz.map((b, i) => `<div class="ws-inc" data-biz="${b.id}"${i ? ' hidden' : ''}><h3>${c.includes}</h3><ul>${b.inc.map((x) => `<li>${x}</li>`).join('')}</ul><a class="s-btn primary" href="${waLink(c.waFor(b.tab))}" target="_blank" rel="noopener">${waSvg}${c.likeThis}</a></div>`).join('')}
        </aside>
      </div>
    </div>
  </section>

  <section class="s-sec" id="features" aria-labelledby="feat-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.featKicker}</p>
        <h2 id="feat-h">${c.featH}</h2>
      </div>
      <ul class="ws-feats">
        ${c.feats.map(([k, h, p]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec alt" id="process" aria-labelledby="process-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.stepsKicker}</p>
        <h2 id="process-h">${c.stepsH}</h2>
      </div>
      <ol class="s-steps">
        ${c.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="s-sec" id="faq" aria-labelledby="faq-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.faqKicker}</p>
        <h2 id="faq-h">${c.faqH}</h2>
      </div>
      <div class="s-faq">
        ${c.faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><div>${a.map((p) => `<p>${p}</p>`).join('')}</div></details>`).join('')}
      </div>
    </div>
  </section>

  <section class="s-sec" id="contact" aria-labelledby="end-h">
    <div class="s-wrap">
      <div class="ws-end">
        <div><h2 id="end-h">${c.endH}</h2><p>${c.endP}</p></div>
        <div class="s-cta">
          <a class="s-btn primary" href="${waLink(c.waHello)}" target="_blank" rel="noopener">${waSvg}${c.waBtn}</a>
          <a class="s-btn ghost" href="../#contact">${c.endForm}</a>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="s-footer">
  <div class="s-wrap">
    <div class="s-fcols ws-fcols">
      <div>
        <a class="s-logo" href="../" aria-label="MK Automation">${plainLogo}<span class="s-word">Automation</span></a>
        <p>${c.footDesc}</p>
      </div>
      <div>
        <h2 class="s-fh">MK Automation</h2>
        <ul class="s-flinks">${c.nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}">${c.otherLang}</a></li></ul>
      </div>
      <div>
        <h2 class="s-fh">${c.footCt}</h2>
        <address class="s-flinks">
          <a href="mailto:${MAIL}"><bdi dir="ltr">${MAIL}</bdi></a>
          <a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp&nbsp;<bdi dir="ltr">+20 120 285 3088</bdi></a>
          <span>${c.city}</span>
        </address>
      </div>
    </div>
    <div class="s-fine"><span>${ar ? '© 2026 MK Automation · إم كي أوتوميشن' : '© 2026 MK Automation'}</span><span>${c.odooNote}</span></div>
  </div>
</footer>
<script src="${up}web.js?v=00000000" defer></script>
</body>
</html>
`;
}
