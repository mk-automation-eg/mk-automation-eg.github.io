// Renders index.html (English) and ar/index.html (Arabic) from one template,
// so both languages always have the same structure. Text lives in src/copy/.
import { readFileSync } from 'node:fs';

const SITE = 'https://mk-automation-eg.github.io/';
const WA = '201202853088';
const MAIL = 'marwanashraf410@gmail.com';
const FORM_KEY = '21800f72-f7b8-4ae7-aa43-c5831971986c';

const logo = readFileSync('src/partials/logo.svg', 'utf8').trim();
const marioTpl = readFileSync('src/partials/mario.html', 'utf8');

const icon = {
  erp: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  ops: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 11l2 2 4-4M8.5 17h7"/>',
  agents: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>',
  clinic: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  insights: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
  web: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icon[k]}</svg>`;
const strokeSvg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[k]}</svg>`;
const waSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.6.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';
const sendSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3.4 20.4l17.4-7.5a1 1 0 0 0 0-1.8L3.4 3.6a1 1 0 0 0-1.4 1.1L4 11l9 1-9 1-2 6.3a1 1 0 0 0 1.4 1.1z"/></svg>';
const robot = (cls = '') => `<svg viewBox="0 0 64 64"${cls} aria-hidden="true"><line x1="32" y1="4" x2="32" y2="13" stroke="#0A2540" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="4.5" fill="#4CC7EE"/><rect x="4" y="27" width="6" height="12" rx="3" fill="#0A9FD6"/><rect x="54" y="27" width="6" height="12" rx="3" fill="#0A9FD6"/><rect x="9" y="13" width="46" height="40" rx="15" fill="#0A2540"/><rect x="14" y="19" width="36" height="27" rx="11" fill="#103A5C"/><rect x="20.5" y="26" width="7" height="10" rx="3.5" fill="#5FD4F5"/><rect x="36.5" y="26" width="7" height="10" rx="3.5" fill="#5FD4F5"/><path d="M27 40.5q5 3 10 0" stroke="#5FD4F5" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

function jsonLd(c, url) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': SITE + '#business',
        name: 'MK Automation',
        alternateName: ['MK', 'MK Automation Egypt', 'MK Automation Cairo', 'إم كي أوتوميشن', 'ام كي اوتوميشن', 'إم كي', 'ام كي'],
        url: SITE,
        logo: { '@type': 'ImageObject', url: SITE + 'brand/png/mk6-icon.png', width: 1024, height: 1024 },
        sameAs: ['https://github.com/mk-automation-eg'],
        image: SITE + 'img/og.jpg',
        description: c.ldDesc,
        email: MAIL,
        telephone: '+' + WA,
        address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
        areaServed: [{ '@type': 'Country', name: 'Egypt' }, { '@type': 'Place', name: 'Middle East' }],
        knowsLanguage: ['ar', 'en'],
        founder: { '@id': SITE + '#founder' },
        contactPoint: {
          '@type': 'ContactPoint', contactType: 'sales', email: MAIL, telephone: '+' + WA,
          url: 'https://wa.me/' + WA, availableLanguage: ['Arabic', 'English'],
        },
        knowsAbout: ['Odoo', 'Odoo Community', 'ERP', 'HR and payroll', 'Fingerprint attendance', 'Office operations', 'Task management', 'Clinic management systems', 'WhatsApp Business API', 'AI agents', 'Chatbots', 'Business dashboards', 'Websites', 'Android and iPhone apps'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: c.ldCatalog,
          itemListElement: c.products.map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: p.ld, description: p.p } })),
        },
      },
      {
        '@type': 'Person', '@id': SITE + '#founder', name: 'Marwan Khater',
        jobTitle: 'Founder', worksFor: { '@id': SITE + '#business' },
        sameAs: ['https://www.linkedin.com/in/marwan-khater-811660219/', 'https://github.com/Marwankhater'],
      },
      { '@type': 'WebSite', '@id': SITE + '#website', url: SITE, name: 'MK Automation', inLanguage: ['en', 'ar'], publisher: { '@id': SITE + '#business' } },
      {
        '@type': 'WebPage', '@id': url + '#webpage', url, name: c.title, inLanguage: c.lang,
        isPartOf: { '@id': SITE + '#website' }, about: { '@id': SITE + '#business' }, description: c.desc,
        primaryImageOfPage: { '@type': 'ImageObject', url: SITE + c.og, width: 1200, height: 630 },
      },
      {
        '@type': 'FAQPage', '@id': url + '#faq', inLanguage: c.lang,
        mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.join(' ') } })),
      },
    ],
  };
  return JSON.stringify(data);
}

export { SITE, WA, MAIL, logo, esc, waLink, waSvg, strokeSvg, sendSvg };

export function renderPage(c, { inlineScript, cspHash }) {
  const ar = c.lang === 'ar';
  const up = ar ? '../' : '';
  const url = ar ? SITE + 'ar/' : SITE;
  const other = ar ? SITE : SITE + 'ar/';
  const csp = [
    "default-src 'self'",
    `script-src 'self' '${cspHash}'`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self' https://api.web3forms.com",
    "form-action https://api.web3forms.com",
    "base-uri 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');

  const mario = marioTpl
    .replace(/{{close}}/g, esc(c.m.close)).replace('{{mario}}', esc(c.m.mario))
    .replace('{{askAny}}', esc(c.m.askAny)).replace('{{send}}', esc(c.m.send)).replace('{{ask}}', esc(c.m.ask));

  const products = c.products.map((p) => `
          <li class="s-prod sol${p.featured ? ' featured' : ''}" id="p-${p.id}">
            ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}<span class="s-ico">${svg(p.icon)}</span>
            <h3 class="nm">${p.name.startsWith('MK') ? `<bdi dir="ltr">${p.name}</bdi>` : p.name}</h3>
            <p>${p.p}</p>
            <ul>${p.points.map((x) => `<li>${x}</li>`).join('')}</ul>
            <div class="s-acts">${p.href ? `<a class="s-try" href="${p.href}">${p.tryText}</a>` : `<a class="s-try" href="#demos" data-demo="${p.demo}">${c.tryDemo}</a>`}</div>
          </li>`).join('');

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
<link rel="alternate" hreflang="en" href="${SITE}">
<link rel="alternate" hreflang="ar" href="${SITE}ar/">
<link rel="alternate" hreflang="x-default" href="${SITE}">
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
<meta property="og:locale:alternate" content="${ar ? 'en_US' : 'ar_EG'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(c.desc)}">
<meta name="twitter:image" content="${SITE}${c.og}">
<script type="application/ld+json">${jsonLd(c, url)}</script>
${(ar ? ['alexandria-arabic-600-700', 'ibm-plex-sans-arabic-arabic-400'] : ['alexandria-latin-600-700', 'ibm-plex-sans-latin']).map((f) => `<link rel="preload" href="${up}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${up}style.css?v=00000000">
<script>${inlineScript}</script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="mkg" gradientUnits="userSpaceOnUse" x1="1838" y1="-1490" x2="3470" y2="0"><stop offset="0" stop-color="#33BDF2"/><stop offset="1" stop-color="#3AD6B5"/></linearGradient></defs></svg>
<a class="s-skip" href="#main">${c.skip}</a>
<header class="s-header">
  <div class="s-wrap">
    <a class="s-logo" href="#top" aria-label="MK Automation">${logo}<span class="s-word">Automation</span></a>
    <nav class="s-nav" id="nav" aria-label="${esc(c.navLabel)}">
      ${c.nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}
      <a class="s-btn light" href="#contact">${c.ctaHead}</a>
    </nav>
    <a class="s-lang" id="lang" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}">${c.otherLang}</a>
    <a class="s-btn light sm" href="#contact">${c.ctaHead}</a>
    <button type="button" class="s-menu" id="menuBtn" aria-controls="nav" aria-expanded="false" aria-label="${esc(c.menu)}"><svg class="bars" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>
</header>

<main id="main" tabindex="-1">
  <span id="top"></span>
  <section class="s-hero" id="hero">
    <div class="s-wrap">
      <div>
        <p class="s-eyebrow"><i></i>${c.eyebrow}</p>
        <h1>${c.h1}</h1>
        <p class="s-lead">${c.lead}</p>
        <div class="s-cta">
          <a class="s-btn primary" href="#demos">${c.ctaDemos}</a>
          <a class="s-btn ghost" href="#contact">${c.ctaTalk}</a>
        </div>
        <p class="s-alt">${c.orWa} <a id="heroWa" href="${waLink(c.waHello)}" target="_blank" rel="noopener">${waSvg}${c.waBtn}</a></p>
        <ul class="s-chips" aria-label="${esc(c.chipsLabel)}">
          ${c.products.map((p) => `<li><a href="#p-${p.id}">${p.chip.includes('MK') ? `<bdi dir="ltr">${p.chip}</bdi>` : p.chip}</a></li>`).join('')}
        </ul>
      </div>
      <div class="scene" id="scene">
        <div class="rig" id="rig">
          <div class="erp" aria-hidden="true">
            <div class="erp-bar"><span class="wdots"><i></i><i></i><i></i></span><b>${c.mock.app}</b><span>${c.mock.crumb}</span></div>
            <div class="erp-kpis"><div><small>${c.mock.k2}</small><b><bdi dir="ltr">+6%</bdi></b></div><div class="warn"><small>${c.mock.k3}</small><b>${c.mock.v3}</b></div></div>
            <table class="erp-t">
              <thead><tr><th>${c.mock.to}</th><th>${c.mock.prod}</th><th class="num">${c.mock.qty}</th><th>${c.mock.status}</th></tr></thead>
              <tbody>
                <tr class="nw" id="erpNew"><td>${c.mock.b4}</td><td>${c.mock.water}</td><td class="num">120</td><td><em class="st rd">${c.mock.ready}</em></td></tr>
                ${c.mock.rows.map(([b, p, q]) => `<tr><td>${b}</td><td>${p}</td><td class="num">${q}</td><td><em class="st dn">${c.mock.done}</em></td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div class="phone">
            <div class="screen">
              <div class="wa-h"><span class="wa-av" aria-hidden="true">${robot()}</span><div><b>${c.mock.mario}</b><small>${c.mock.marioSub}</small></div></div>
              <div class="wa-msgs" id="waMsgs">
                <p class="wb me">${c.mock.q1}</p>
                <p class="wb">${c.mock.a1}</p>
                <p class="wb me">${c.mock.q2}</p>
                <div class="wb"><p>${c.mock.a2}</p><button type="button" class="wa-btn" id="waBtn">${c.mock.approve}</button></div>
              </div>
            </div>
          </div>
        </div>
        <p class="snote">${c.sample}</p>
      </div>
    </div>
    <div class="s-wrap">
      <div class="s-stats">
        ${c.stats.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="s-sec" id="services" aria-labelledby="services-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.prodKicker}</p>
        <h2 id="services-h">${c.prodH}</h2>
        <p>${c.prodP}</p>
      </div>
      <ul class="s-products">${products}
      </ul>
    </div>
  </section>

  <section class="s-sec alt" id="demos" aria-labelledby="demos-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.demoKicker}</p>
        <h2 id="demos-h">${c.demoH}</h2>
        <p>${c.demoP}</p>
      </div>
      <div class="lab">
        <div class="tabs" id="tabs"></div>
        <div class="dpanel" id="dpanel" role="tabpanel">
          <div class="dinfo" id="dinfo"></div>
          <div class="dstage" id="dstage"></div>
        </div>
      </div>
      <div class="s-labcta">
        <p>${c.labCta}</p>
        <a class="s-btn ghost" id="labWa" href="${waLink(c.waHello)}" target="_blank" rel="noopener">${waSvg}${c.waBtn}</a>
      </div>
    </div>
  </section>

  <section class="s-sec" id="process" aria-labelledby="process-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.stepsKicker}</p>
        <h2 id="process-h">${c.stepsH}</h2>
        <p>${c.stepsP}</p>
      </div>
      <ol class="s-steps">
        ${c.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="s-sec alt" id="about" aria-labelledby="about-h">
    <div class="s-wrap s-about">
      <div class="s-card">
        <div class="mono s-lock" aria-hidden="true">${logo.replace('role="img" aria-label="MK"', 'focusable="false"')}<span class="s-word">Automation</span></div>
        <h3>${c.abName}</h3>
        <p>${c.abRole}</p>
      </div>
      <div class="txt">
        <div class="s-head tight">
          <p class="s-kicker">${c.abKicker}</p>
          <h2 id="about-h">${c.abH}</h2>
        </div>
        ${c.ab.map((p) => `<p>${p}</p>`).join('')}
        <p class="skills">${c.abSkills}</p>
      </div>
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

  <section class="s-sec alt" id="contact" aria-labelledby="contact-h">
    <div class="s-wrap s-contact">
      <div>
        <div class="s-head">
          <p class="s-kicker">${c.cKicker}</p>
          <h2 id="contact-h">${c.cH}</h2>
          <p>${c.cP}</p>
        </div>
        <ul class="s-reach">
          <li><a href="${waLink(c.waHello)}" target="_blank" rel="noopener"><span class="ri wa">${waSvg}</span><span><b>${c.waBtn}</b><small><bdi dir="ltr">+20 120 285 3088</bdi></small></span></a></li>
          <li><a href="mailto:${MAIL}"><span class="ri">${strokeSvg('mail')}</span><span><b>${c.mailUs}</b><small><bdi dir="ltr">${MAIL}</bdi></small></span></a></li>
        </ul>
      </div>
      <form class="form" id="askForm" action="https://api.web3forms.com/submit" method="POST" novalidate>
        <input type="hidden" name="access_key" value="${FORM_KEY}">
        <input type="hidden" name="subject" id="fSubj" value="${esc(c.subject)}">
        <input type="hidden" name="from_name" value="MK Automation website">
        <input type="checkbox" name="botcheck" id="fHoney" class="hidden" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="fstatus" id="fStatus" role="status" tabindex="-1" hidden></div>
        <div class="field"><label for="fName">${c.f.name}</label><input id="fName" name="name" autocomplete="name" aria-describedby="eName"><span class="ferr" id="eName"></span></div>
        <div class="row">
          <div class="field"><label for="fPhone">${c.f.phone}</label><input id="fPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" aria-describedby="ePhone hContact"><span class="ferr" id="ePhone"></span></div>
          <div class="field"><label for="fEmail">${c.f.email}</label><input id="fEmail" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" aria-describedby="eEmail hContact"><span class="ferr" id="eEmail"></span></div>
        </div>
        <p class="fhelp" id="hContact">${c.f.help}</p>
        <div class="field"><label for="fProblem">${c.f.problem}</label><textarea id="fProblem" name="message" maxlength="1500" aria-describedby="eProblem"></textarea><span class="ferr" id="eProblem"></span></div>
        <details class="more">
          <summary>${c.f.more}</summary>
          <div class="field"><label for="fCompany">${c.f.company}</label><input id="fCompany" name="company" autocomplete="organization"></div>
          <fieldset class="field"><legend>${c.f.need}</legend><div class="pills" id="pills"></div></fieldset>
        </details>
        <div class="sendrow">
          <button class="btn primary" id="send" type="submit">${sendSvg}<span id="sendL">${c.f.send}</span></button>
          <a class="btn wa" id="sendWa" href="https://wa.me/${WA}" target="_blank" rel="noopener">${waSvg}<span>${c.waBtn}</span></a>
        </div>
        <p class="small"><span>${c.f.small}</span> <a href="mailto:${MAIL}" id="mailTxt">${MAIL}</a><button type="button" class="copy" id="copyMail">${c.f.copy}</button></p>
      </form>
    </div>
  </section>
</main>

<footer class="s-footer">
  <div class="s-wrap">
    <div class="s-fcols">
      <div>
        <a class="s-logo" href="#top" aria-label="MK Automation">${logo.replace('role="img" aria-label="MK"', 'aria-hidden="true" focusable="false"')}<span class="s-word">Automation</span></a>
        <p>${c.footDesc}</p>
      </div>
      <div>
        <h2 class="s-fh">${c.footProducts}</h2>
        <ul class="s-flinks">${c.products.map((p) => `<li><a href="#p-${p.id}">${p.foot}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2 class="s-fh">${c.footCo}</h2>
        <ul class="s-flinks">${c.nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}">${c.otherLang}</a></li></ul>
      </div>
      <div>
        <h2 class="s-fh">${c.footCt}</h2>
        <address class="s-flinks">
          <a href="mailto:${MAIL}"><bdi dir="ltr">${MAIL}</bdi></a>
          <a href="https://wa.me/${WA}" target="_blank" rel="noopener">${c.waShort}&nbsp;<bdi dir="ltr">+20 120 285 3088</bdi></a>
          <span>${c.city}</span>
        </address>
      </div>
    </div>
    <div class="s-fine"><span>${ar ? '© 2026 MK Automation · إم كي أوتوميشن' : '© 2026 MK Automation'}</span><span>${c.odooNote}</span></div>
  </div>
</footer>

${mario}<script src="${up}app.js?v=00000000" defer></script>
</body>
</html>
`;
}
