// Shared parts of every page: <head>, header, footer and the icon set.
// Pages live at root-relative paths (/solutions/erp-odoo/, /ar/about/ ...), so links work at any depth.
import { readFileSync } from 'node:fs';

export const SITE = 'https://mk-automation-eg.github.io/';
export const WA = '201202853088';
// TODO(owner): a booking link (T10), for example a Cal.com page. Until it exists the call buttons open WhatsApp.
export const PHONE = '+20 120 285 3088';
// The email shown on every page, in the structured data, in llms.txt and to Mario. When the company domain is ready,
// put its address in COMPANY_MAIL and rebuild: every place switches at once.
// The company inbox (created 19 December 2026); the contact form and Mario's requests are delivered to it.
// TODO(owner): the company domain and its address (T5)
export const COMPANY_MAIL = 'mkautomation.eg@gmail.com';
export const MAIL = COMPANY_MAIL;
// Web3Forms access keys are public by design: the key only lets a form send mail to the owner's inbox.
// This key was created on 19 December 2026 for the company inbox mkautomation.eg@gmail.com (Web3Forms, free plan,
// 250 submissions a month), and it delivers both the contact form and the request Mario prepares.
export const FORM_KEY = '2c63f7e0-4dcc-4487-863c-8147b7ea99b6';
// GoatCounter site code (cookie-free page counts). Empty = no analytics script at all.
export const GOATCOUNTER = 'mkautomation';
// Mario's AI replies: the address of the Cloudflare Worker in worker/ (for example https://mk-mario.example.workers.dev/chat).
// Empty means Mario uses only his built-in replies and the page never contacts it.
export const MARIO_API = 'https://mk-mario.mk-automation.workers.dev/chat';

export const logo = readFileSync('src/partials/logo.svg', 'utf8').trim();
export const plainLogo = logo.replace('role="img" aria-label="MK"', 'aria-hidden="true" focusable="false"');

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
// '/solutions/' -> '/ar/solutions/' on Arabic pages
export const href = (lang, path) => (lang === 'ar' ? '/ar' + path : path);

const ic = {
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  erp: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  ai: '<rect x="5" y="7" width="14" height="11" rx="4"/><path d="M12 3v4M9.5 12.5h.01M14.5 12.5h.01"/>',
  flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 3 3v6.5M6 8.5V14a3 3 0 0 0 3 3h6.5"/>',
  web: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
  plug: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  health: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  factory: '<path d="M3 20V10l6 4V10l6 4V5h3l1 15zM3 20h18"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  hotel: '<path d="M4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M2 20h20M9 8h2M13 8h2M9 12h2M13 12h2M10 20v-4h4v4"/>',
  case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
  school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  building: '<path d="M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  life: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  test: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  lang: '<path d="M4 6h9M8.5 4v2M6 6c.5 3 2.5 5.5 5 7M11 6c-.7 3.3-3 6.2-6 8"/><path d="M13 20l4-9 4 9M14.5 17h5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  agents: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
export const icon = (k) => { if (!ic[k]) throw new Error('unknown icon: ' + k); return iconSvg(k); };
const iconSvg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;
export const waSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.6.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';
export const sendSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3.4 20.4l17.4-7.5a1 1 0 0 0 0-1.8L3.4 3.6a1 1 0 0 0-1.4 1.1L4 11l9 1-9 1-2 6.3a1 1 0 0 0 1.4 1.1z"/></svg>';

export function csp(cspHash) {
  return [
    "default-src 'self'",
    `script-src 'self' '${cspHash}'${GOATCOUNTER ? ' https://gc.zgo.at' : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    `img-src 'self' data:${GOATCOUNTER ? ` https://${GOATCOUNTER}.goatcounter.com` : ''}`,
    `connect-src 'self' https://api.web3forms.com${GOATCOUNTER ? ` https://${GOATCOUNTER}.goatcounter.com` : ''}${MARIO_API ? ' ' + new URL(MARIO_API).origin : ''}`,
    "form-action https://api.web3forms.com",
    "base-uri 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

// <head> for every page. `path` is the English path ('/', '/solutions/erp-odoo/'); the Arabic twin is /ar + path.
export function head(s, { path, title, desc, ld, inlineScript, cspHash, og, type = 'website' }) {
  const ar = s.lang === 'ar';
  const url = SITE + href(s.lang, path).slice(1);
  const ogImg = SITE + (og || s.og);
  return `<!doctype html>
<html lang="${s.lang}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp(cspHash)}">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="google-site-verification" content="1NU-Pdr-djGMhmamJnBWGnbB_yeWkftKDBWXZCdk6H8">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${SITE}${path.slice(1)}">
<link rel="alternate" hreflang="ar" href="${SITE}ar${path}">
<link rel="alternate" hreflang="x-default" href="${SITE}${path.slice(1)}">
<meta name="theme-color" content="#060B14">
<meta name="color-scheme" content="dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="/favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="MK Automation">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(s.ogAlt)}">
<meta property="og:locale" content="${ar ? 'ar_EG' : 'en_US'}">
<meta property="og:locale:alternate" content="${ar ? 'en_US' : 'ar_EG'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ogImg}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${(ar ? ['alexandria-arabic-600-700', 'ibm-plex-sans-arabic-arabic-400'] : ['alexandria-latin-600-700', 'ibm-plex-sans-latin']).map((f) => `<link rel="preload" href="/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="/style.css?v=00000000">
<script>${inlineScript}</script>
${GOATCOUNTER ? `<script data-goatcounter="https://${GOATCOUNTER}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
` : ''}</head>`;
}

// the organisation every page's structured data points to
export function orgLd(s) {
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': SITE + '#business',
    name: 'MK Automation',
    alternateName: ['MK', 'MK Automation Egypt', 'MK Automation Cairo', 'إم كي أوتوميشن', 'ام كي اوتوميشن', 'إم كي', 'ام كي'],
    url: SITE,
    logo: { '@type': 'ImageObject', url: SITE + 'brand/png/mk6-icon.png', width: 1024, height: 1024 },
    image: SITE + 'img/og.jpg',
    sameAs: ['https://github.com/mk-automation-eg'],
    description: s.ldDesc,
    email: MAIL,
    telephone: '+' + WA,
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+' + WA, email: MAIL, availableLanguage: ['ar', 'en'] },
    // TODO(owner): street address, commercial register and tax numbers (T9), here and in the footer
    address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
    areaServed: [{ '@type': 'City', name: 'Cairo' }, { '@type': 'Country', name: 'Egypt' }],
    knowsLanguage: ['ar', 'en'],
    knowsAbout: ['Custom software development', 'ERP implementation', 'Odoo customization', 'AI agents for business', 'WhatsApp AI automation', 'Voice AI integration', 'Business process automation', 'Enterprise system integration', 'Business intelligence', 'Multi-branch business management'],
    founder: { '@type': 'Person', '@id': SITE + '#founder', name: 'Marwan Khater' },
  };
}

export function crumbsLd(s, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + href(s.lang, path).slice(1) })),
  };
}

// `path` is the English path of the current page; it marks the current menu item and the language twin
export function header(s, path) {
  const ar = s.lang === 'ar';
  const other = ar ? path : '/ar' + path;
  const cur = (p) => (path === p || (p !== '/' && path.startsWith(p)) ? ' aria-current="page"' : '');
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="mkg" gradientUnits="userSpaceOnUse" x1="1838" y1="-1490" x2="3470" y2="0"><stop offset="0" stop-color="#33BDF2"/><stop offset="1" stop-color="#3AD6B5"/></linearGradient></defs></svg>
<a class="s-skip" href="#main">${s.skip}</a>
<header class="s-header">
  <div class="s-wrap">
    <a class="s-logo" href="${href(s.lang, '/')}">${plainLogo}<span class="sr">MK </span><span class="s-word">Automation</span></a>
    <nav class="s-nav" id="nav" aria-label="${esc(s.navLabel)}">
      ${s.nav.map(([p, t]) => `<a href="${href(s.lang, p)}"${cur(p)}>${t}</a>`).join('')}
      <a class="s-btn light" href="${href(s.lang, '/contact/')}">${s.ctaPrimary}</a>
    </nav>
    <a class="s-lang" id="lang" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}">${s.otherLang}</a>
    <a class="s-btn light sm" href="${href(s.lang, '/contact/')}">${s.ctaPrimary}</a>
    <button type="button" class="s-menu" id="menuBtn" aria-controls="nav" aria-expanded="false" aria-label="${esc(s.menu)}"><svg class="bars" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>
</header>`;
}

// wa: the WhatsApp opening message for this page (solution, industry and case study pages pass their own)
export function footer(s, path, wa = '') {
  const ar = s.lang === 'ar';
  return `<footer class="s-footer">
  <div class="s-wrap">
    <div class="s-fcols">
      <div>
        <a class="s-logo" href="${href(s.lang, '/')}">${plainLogo}<span class="sr">MK </span><span class="s-word">Automation</span></a>
        <p>${s.footDesc}</p>
      </div>
      <div>
        <h2 class="s-fh">${s.footSolutions}</h2>
        <ul class="s-flinks">${(s.footSolExtra || []).map(([p, t]) => `<li><a href="${href(s.lang, p)}">${t}</a></li>`).join('')}${s.solutions.map((x) => `<li><a href="${href(s.lang, '/solutions/' + x.slug + '/')}">${x.short}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2 class="s-fh">${s.footCo}</h2>
        <ul class="s-flinks">${s.footLinks.map(([p, t]) => `<li><a href="${href(s.lang, p)}">${t}</a></li>`).join('')}<li><a href="${ar ? path : '/ar' + path}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}">${s.otherLang}</a></li></ul>
      </div>
      <div>
        <h2 class="s-fh">${s.footCt}</h2>
        <address class="s-flinks">
          <a href="mailto:${MAIL}"><bdi dir="ltr">${MAIL}</bdi></a>
          <a href="${waLink(wa || s.waHello)}" target="_blank" rel="noopener">${s.waShort}&nbsp;<bdi dir="ltr">${PHONE}</bdi></a>
          <span>${s.city}</span>
        </address>
      </div>
    </div>
    <div class="s-fine"><span>${ar ? '© 2026 <bdi dir="ltr">MK Automation</bdi> · إم كي أوتوميشن' : '© 2026 MK Automation'}</span><span>${s.odooNote}</span></div>
  </div>
</footer>`;
}

// closing call to action used at the end of inner pages
export function endCta(s, { h, p, btn, need, wa } = {}) {
  return `<section class="s-sec" aria-labelledby="end-h">
    <div class="s-wrap">
      <div class="ws-end">
        <div><h2 id="end-h">${h || s.endH}</h2><p>${p || s.endP}</p></div>
        <div class="s-cta">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}${need ? '?need=' + need : ''}">${btn || s.ctaStart}</a>
          <a class="s-btn ghost" href="${waLink(wa || s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a>
        </div>
      </div>
    </div>
  </section>`;
}

export function crumbs(s, items) {
  return `<nav class="ws-crumbs" aria-label="${esc(s.crumbLabel)}">${items
    .map(([t, p], i) => (i === items.length - 1 ? `<span aria-current="page">${t}</span>` : `<a href="${href(s.lang, p)}">${t}</a><span aria-hidden="true">/</span>`))
    .join('')}</nav>`;
}
