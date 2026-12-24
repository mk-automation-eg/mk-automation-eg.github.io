// Builds the published files from src/:
//   src/app/main.js       -> app.js     (its modules in one file, minified)
//   src/css/*.css         -> style.css  (unused rules removed, minified)
// and stamps a content hash into the HTML pages so browsers fetch new versions.
// `node build.mjs --check` fails if the published files are out of date.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { build, transform } from 'esbuild';
import { PurgeCSS } from 'purgecss';
import { renderPage } from './src/page.mjs';
import en from './src/copy/en.mjs';
import ar from './src/copy/ar.mjs';
import { renderWebsites } from './src/websites.mjs';
import { CAPABILITIES } from './worker/capabilities.js';
import { PROJECTS, ACADEMIC_PROJECTS, COMPLETED_PROJECTS_TOTAL, UNDOCUMENTED } from './worker/projects.js';
import { solutionsHub, solutionPage, industriesPage, industryPage, projectsPage, caseStudyPage, aboutPage, contactPage, privacyPage } from './src/pages.mjs';
import { SITE, WA, PHONE, MAIL } from './src/layout.mjs';
import metrics from './src/copy/metrics.mjs';
import siteEn from './src/copy/site.en.mjs';
import siteAr from './src/copy/site.ar.mjs';
import extraEn from './src/copy/extra.en.mjs';
import extraAr from './src/copy/extra.ar.mjs';
import artsEn from './src/copy/articles.en.mjs';
import artsAr from './src/copy/articles.ar.mjs';
import { aiErpPage, egyptPage, pricingPage, readinessPage, roiPage, insightsPage, articlePage, odooUsersBand } from './src/extra.mjs';
import webEn from './src/copy/websites.en.mjs';
import webAr from './src/copy/websites.ar.mjs';

const check = process.argv.includes('--check');
const cssParts = ['src/css/tokens.css', 'src/css/fonts.css', 'src/css/base.css', 'src/css/site.css', 'src/css/web.css', 'src/css/pages.css', 'src/css/play.css', 'src/css/home.css'];

// pages are rendered from the template; the tiny inline script is allowed by its hash in the CSP
const inlineScript = "document.documentElement.classList.add('js')";
const cspHash = 'sha256-' + createHash('sha256').update(inlineScript).digest('base64');
const opts = { inlineScript, cspHash };
const html = {
  'index.html': renderPage(en, siteEn, extraEn, opts),
  'ar/index.html': renderPage(ar, siteAr, extraAr, opts),
  'websites/index.html': renderWebsites(webEn, siteEn, opts),
  'ar/websites/index.html': renderWebsites(webAr, siteAr, opts),
};
for (const [s, e, arts] of [[siteEn, extraEn, artsEn], [siteAr, extraAr, artsAr]]) {
  const p = s.lang === 'ar' ? 'ar/' : '';
  html[p + 'solutions/index.html'] = solutionsHub(s, opts);
  for (const x of s.solutions) html[`${p}solutions/${x.slug}/index.html`] = solutionPage(s, x, opts, x.slug === 'erp-odoo' ? odooUsersBand(s, e, true) : '');
  html[p + 'solutions/ai-agents-for-erp/index.html'] = aiErpPage(s, e, opts);
  html[p + 'egypt/index.html'] = egyptPage(s, e, opts);
  html[p + 'pricing/index.html'] = pricingPage(s, e, opts);
  html[p + 'tools/erp-readiness/index.html'] = readinessPage(s, e, opts);
  html[p + 'tools/roi-calculator/index.html'] = roiPage(s, e, opts);
  html[p + 'insights/index.html'] = insightsPage(s, e, arts, opts);
  for (const a of arts) html[`${p}insights/${a.slug}/index.html`] = articlePage(s, e, a, opts);
  html[p + 'industries/index.html'] = industriesPage(s, opts);
  for (const d of s.industries) html[`${p}industries/${d.id}/index.html`] = industryPage(s, d, opts);
  html[p + 'projects/index.html'] = projectsPage(s, opts);
  for (const x of s.projects) html[`${p}projects/${x.id}/index.html`] = caseStudyPage(s, x, opts);
  html[p + 'about/index.html'] = aboutPage(s, opts);
  html[p + 'contact/index.html'] = contactPage(s, opts);
  html[p + 'privacy/index.html'] = privacyPage(s, opts);
}
// company figures come from one file, so they cannot drift apart between pages
for (const s of [siteEn, siteAr]) {
  const live = s.projects.filter((x) => x.status === 'live').length;
  if (String(live) !== metrics.liveCases.value) throw new Error(`metrics.liveCases is ${metrics.liveCases.value} but ${s.lang} copy has ${live} projects in production`);
}
for (const f of Object.keys(html)) {
  const lang = f.startsWith('ar/') ? 'ar' : 'en';
  html[f] = html[f].replace(/\{\{m\.(\w+)\}\}/g, (_, k) => {
    if (!metrics[k]) throw new Error(`unknown metric {{m.${k}}} in ${f}`);
    const v = metrics[k].value;
    return typeof v === 'string' ? v : v[lang];
  });
}
// a missing text or value must never reach a visitor
for (const [f, t] of Object.entries(html)) {
  const bad = t.replace(/<script[\s\S]*?<\/script>/g, '').match(/>\s*(undefined|null|NaN)\s*<|\bundefined\b|\bNaN\b/);
  if (bad) throw new Error(`"${bad[0]}" rendered in ${f}`);
}
// structured data must parse and say what the page shows
for (const [f, t] of Object.entries(html)) {
  const blocks = [...t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const nodes = blocks.flatMap((x) => x['@graph'] || [x]);
  const types = nodes.flatMap((n) => [].concat(n['@type']));
  const fail = (why) => { throw new Error(`structured data in ${f}: ${why}`); };
  if (!nodes.some((n) => n['@id'] === SITE + '#business' && n.name === 'MK Automation')) fail('organisation missing');
  if (f !== 'index.html' && f !== 'ar/index.html' && !types.includes('BreadcrumbList')) fail('breadcrumb missing');
  for (const n of nodes) {
    if (['Article', 'BlogPosting'].includes(n['@type']) && !(n.headline && n.datePublished && n.author && n.publisher)) fail('article fields');
    if (n['@type'] === 'Service' && !(n.name && n.provider)) fail('service fields');
  }
  const h1 = (t.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1];
  const art = nodes.find((n) => ['Article', 'BlogPosting'].includes(n['@type']));
  if (art && h1 && art.headline !== h1.replace(/<[^>]+>/g, '')) fail(`headline "${art.headline}" differs from the page title`);
}
// the website examples page is not published: its address leads to the web solution page, and Mario keeps what it says
// about the service (the KB below). To bring it back, remove these lines and restore its links.
const kbHtml = { ...html };
const moved = ['websites/index.html', 'ar/websites/index.html'];
for (const f of moved) delete html[f];
const pages = Object.keys(html);

// sitemap: every English page with its Arabic twin; lastmod is the page's dateModified, else the build date
const buildDate = new Date().toISOString().slice(0, 10);
const lastmod = (f) => (html[f].match(/"dateModified":"(\d{4}-\d{2}-\d{2})/) || [])[1] || buildDate;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((f) => {
    const path = f.replace(/index\.html$/, '');
    const en = path.replace(/^ar\//, '');
    return `  <url><loc>${SITE}${path}</loc><lastmod>${lastmod(f)}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/><xhtml:link rel="alternate" hreflang="ar" href="${SITE}ar/${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${en}"/></url>`;
  }).join('\n')}
</urlset>
`;

// src/track.js (visitor action counting) and src/menu.js (phone menu) go in front of both page scripts
const trackJs = readFileSync('src/track.js', 'utf8') + readFileSync('src/menu.js', 'utf8');
const bundle = await build({ entryPoints: ['src/app/main.js'], bundle: true, write: false, format: 'iife', target: 'es2019', charset: 'utf8', define: { __MAIL__: JSON.stringify(MAIL) } });
const appJs = bundle.outputFiles[0].text;
const js = (await transform(trackJs + appJs, {
  loader: 'js', minify: true, target: 'es2019', charset: 'utf8', legalComments: 'none',
})).code;

const webJs = (await transform(trackJs + readFileSync('src/web.js', 'utf8'), {
  loader: 'js', minify: true, target: 'es2019', charset: 'utf8', legalComments: 'none',
})).code;

const [purged] = await new PurgeCSS().purge({
  content: [
    ...pages.map((f) => ({ raw: html[f], extension: 'html' })),
    { raw: appJs, extension: 'js' },
    { raw: readFileSync('src/web.js', 'utf8'), extension: 'js' },
    { raw: readFileSync('src/menu.js', 'utf8'), extension: 'js' },
  ],
  css: [{ raw: cssParts.map((f) => readFileSync(f, 'utf8')).join('\n') }],
  keyframes: true,
  variables: false,
  safelist: { standard: [/^js$/, /^k-/, /^s[0-3]$/], greedy: [/dir=/, /lang=/, /aria-/, /data-/] },
});
const css = (await transform(purged.css, { loader: 'css', minify: true, charset: 'utf8' })).code;

const v = createHash('sha256').update(js).update(webJs).update(css).digest('hex').slice(0, 8);
// llms.txt for tools that read it (Google Search ignores it); built from the same copy so it cannot go stale
const mv = (k) => { const v = metrics[k].value; return typeof v === 'string' ? v : v.en; };
const fill = (t) => t.replace(/\{\{m\.(\w+)\}\}/g, (_, k) => mv(k)).replace(/<[^>]+>/g, '');
const llms = `# MK Automation

> ${fill(siteEn.ldDesc)}

- Website: ${SITE} (English), ${SITE}ar/ (Arabic)
- Based in Cairo, Egypt. Works in Arabic and English, for companies in Egypt and the region.
- Projects on this site were delivered by the MK Automation team; the founder, Marwan Khater, is introduced on the about page (${SITE}about/).
- ${mv('projects')} completed projects (ERP systems, websites, mobile apps, AI agents and integrations); more than ${mv('tests')} automated tests across the two largest of them.
- Builds on Odoo Community (no Odoo Enterprise per-user subscription); hosting, implementation and support are priced separately.
- Contact: ${SITE}contact/

## Solutions
${siteEn.solutions.map((x) => `- [${x.name}](${SITE}solutions/${x.slug}/): ${fill(x.card)}`).join('\n')}
- [${extraEn.ai.short}](${SITE}solutions/ai-agents-for-erp/): ${fill(extraEn.ai.lead)}

## Case studies
${siteEn.projects.map((p) => `- [${p.name}](${SITE}projects/${p.id}/) (${siteEn.pjStatus[p.status]}): ${fill(p.summary)}`).join('\n')}

## Insights
${artsEn.map((x) => `- [${x.h1}](${SITE}insights/${x.slug}/): ${fill(x.desc)}`).join('\n')}

## Company
- [About](${SITE}about/)
- [ERP in Egypt](${SITE}egypt/)
- [Pricing and packages](${SITE}pricing/)
- [Industries](${SITE}industries/)
- [Privacy](${SITE}privacy/)

Every English page has an Arabic twin under ${SITE}ar/ with the same path.
`;
// Mario's AI replies (worker/) answer from the same facts as llms.txt, plus how to reach the company
const marioFacts = llms + `
## Live demos on the home page (sample data; to offer one, add the line "SHOW: /#demo-<key>")
${siteEn.demos.filter(([k]) => k !== 'ops').map(([k, h, p]) => `- ${k}: ${h}. ${p}`).join('\n')}

## Contact
- WhatsApp: +${WA} (shown as ${PHONE}), link https://wa.me/${WA}
- Email: ${MAIL}
- Contact form: ${SITE}contact/ (Arabic: ${SITE}ar/contact/)
- Pricing explained: ${SITE}pricing/ (Arabic: ${SITE}ar/pricing/)
`;
// Mario's knowledge base (worker/kb.js), which the Worker searches for every question: each English page split into
// its sections, plus the reviewed project and know-how records in worker/kb/*.json (written without client names)
// a project record says what is known about it: read in its repository (VERIFIED_IMPLEMENTATION) or delivered and
// confirmed by the owner while its source sits in a client's or partner's repository (DELIVERED_OWNER_CONFIRMED)
const KB_STATUS = ['PUBLISHED', 'VERIFIED_IMPLEMENTATION', 'DELIVERED_OWNER_CONFIRMED', 'AVAILABLE_CAPABILITY', 'GENERAL_KNOWLEDGE', 'OWNER_CONFIRMED'];
const plain = (h) => h.replace(/<(script|style|svg|nav|form|button|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&(?:#39|rsquo|lsquo);/g, "'").replace(/&(?:quot|ldquo|rdquo);/g, '"')
  .replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
// demo screens and illustrations (hidden from screen readers, or marked data-sample) hold made-up figures such as
// "sales 6% up": they are not facts, and neither is their "sample data" label
function dropHidden(h) {
  h = h.replace(/<p class="snote">[\s\S]*?<\/p>/g, ' ');
  const open = /<([a-z0-9]+)\b[^>]*\b(?:aria-hidden="true"|data-sample\b)[^>]*>/gi;
  let out = '', at = 0;
  for (let m; (m = open.exec(h)); ) {
    const close = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, 'gi');
    close.lastIndex = open.lastIndex;
    let depth = m[0].endsWith('/>') ? 0 : 1, e;
    while (depth && (e = close.exec(h))) depth += e[1] ? -1 : e[0].endsWith('/>') ? 0 : 1;
    out += h.slice(at, m.index);
    at = open.lastIndex = depth ? open.lastIndex : close.lastIndex;
  }
  return out + h.slice(at);
}
const kbRecords = [];
const seen = new Set();
for (const f of Object.keys(kbHtml)) {
  if (!/^(?:index\.html|(?:solutions|industries|projects|insights|pricing|about|egypt|websites)\/)/.test(f)) continue;
  const main = dropHidden((/<main[^>]*>([\s\S]*?)<\/main>/.exec(kbHtml[f]) || [])[1] || '');
  if (!main) continue;
  const path = '/' + f.replace(/index\.html$/, ''), url = moved.includes(f) ? '/solutions/web-mobile/' : path;
  const page = plain((/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(main) || ['', ''])[1]);
  // record ids count the sections, and the evaluation sets refer to them: the sample-site titles (.w-h) still count
  main.split(/(?=<h[23][\s>]|<p class="w-h")/i).forEach((sec, i) => {
    const head = plain((/<(h[23]|p class="w-h")[^>]*>([\s\S]*?)<\/(?:h[23]|p)>/i.exec(sec) || ['', '', ''])[2]);
    const words = plain(sec).split(' ');
    // long sections become overlapping pieces of about 180 words
    for (let j = 0; j < words.length; j += 160) {
      const text = words.slice(j, j + 180).join(' ');
      // the example designs and demo screens hold made-up prices and figures, which are not MK Automation facts
      if (text.length < 80 || seen.has(text) || /\d\s*(?:EGP|LE|USD)\b/.test(text) || /\bSample data\b/.test(text)) continue;
      seen.add(text);
      kbRecords.push({ id: `site${path.replace(/\/$/, '').replace(/\//g, '.') || '.home'}.${i}${j ? '.' + j / 160 : ''}`, status: 'PUBLISHED', url, title: [page, head].filter(Boolean).join(' / '), text });
    }
  });
}
for (const file of readdirSync('worker/kb').filter((x) => x.endsWith('.json')).sort()) {
  for (const r of JSON.parse(readFileSync('worker/kb/' + file, 'utf8'))) {
    if (!r.id || !r.title || !r.text || !KB_STATUS.includes(r.status)) throw new Error(`worker/kb/${file}: record ${r.id || '?'} needs id, title, text and a known status`);
    kbRecords.push(r);
  }
}
// the owner's decisions on what MK Automation does and does not do (worker/capabilities.js), one record each
const SAYS = {
  CONFIRMED_OFFERED: 'MK Automation offers this with its own team.',
  PARTNER_DELIVERED: "Not done by MK Automation's own team: arranged through a specialised partner company when a client needs it.",
  CONDITIONAL: 'Possible only after a feasibility and technical assessment; never promised.',
  CONFIRMED_NOT_OFFERED: 'MK Automation does not provide this.',
};
for (const c of CAPABILITIES.filter((x) => x.source === 'owner')) {
  kbRecords.push({ id: `capability.${c.id}`, status: 'OWNER_CONFIRMED', title: `${c.name}: ${{ CONFIRMED_OFFERED: 'offered', PARTNER_DELIVERED: 'through a partner', CONDITIONAL: 'after an assessment', CONFIRMED_NOT_OFFERED: 'not offered' }[c.status]}`,
    text: [SAYS[c.status], c.description, c.restrictions, c.alternatives && `Instead: ${c.alternatives}`, c.asked && `Visitors ask: ${c.asked}`].filter(Boolean).join(' ') });
}
// services with no evidence either way: a record of their own, so a question about them finds the answer "not confirmed"
// instead of a loosely related record that reads as a yes or a no
for (const c of CAPABILITIES.filter((x) => x.status === 'UNKNOWN')) {
  kbRecords.push({ id: `capability.${c.id}`, status: 'UNKNOWN', title: `${c.name}: not confirmed`,
    text: [`Not confirmed either way: the information available does not confirm that MK Automation offers this, and it does not say that it does not. The team can review the requirement and confirm feasibility.`, c.description, c.alternatives && `Related service we do offer: ${c.alternatives}`, c.asked && `Visitors ask: ${c.asked}`].filter(Boolean).join(' ') });
}
// the completed projects (worker/projects.js): one record each, and one for the owner-confirmed total
for (const p of PROJECTS) {
  kbRecords.push({ id: `project.${p.id}`, status: 'OWNER_CONFIRMED', title: `Completed project: ${p.name}`,
    text: `${p.name}: a completed MK Automation client project, one of the ${COMPLETED_PROJECTS_TOTAL}. ${p.scope} Production: ${p.production}. Today: ${p.today}. Source: ${p.provenance}.` });
}
kbRecords.push({ id: 'project.count', status: 'OWNER_CONFIRMED', title: `How many projects MK Automation has completed: ${COMPLETED_PROJECTS_TOTAL}`,
  text: `MK Automation has completed ${COMPLETED_PROJECTS_TOTAL} projects (owner-confirmed). ${PROJECTS.length} are documented, each as its own project: ${PROJECTS.map((p) => p.name).join('; ')}. The other ${UNDOCUMENTED} are counted but not documented here, so they are never named or described. Academic work is not counted: ${ACADEMIC_PROJECTS.map((p) => p.name).join('; ')}. Open-source tools, prototypes, demos and portfolio pieces are not counted as client projects. كام مشروع، عدد المشاريع، المشاريع اللي اتسلمت، how many projects, kam mashroo3.` });
// the owner, 24 December 2026: how many companies use the HR and payroll systems
kbRecords.push({ id: 'hr.companies', status: 'OWNER_CONFIRMED', title: `How many companies use our HR and payroll system: ${metrics.hrCompanies.value}. نظام الموارد البشرية والمرتبات مطبق في كام شركة`,
  text: `MK Automation's HR and payroll systems are in use at ${metrics.hrCompanies.value} companies (owner-confirmed). The companies are never named, and the number is never split between projects. نظام الموارد البشرية والمرتبات مطبق في كام شركة: ${metrics.hrCompanies.value} شركات.` });
const ids = new Set();
for (const r of kbRecords) { if (ids.has(r.id)) throw new Error('duplicate knowledge record ' + r.id); ids.add(r.id); }
const kbHash = createHash('sha256').update(JSON.stringify(kbRecords)).digest('hex').slice(0, 16);
const out = { 'app.js': js, 'web.js': webJs, 'style.css': css, 'sitemap.xml': sitemap, 'llms.txt': llms, 'worker/facts.js': `// Generated by build.mjs from the site copy (same facts as llms.txt). Do not edit by hand.
export default ${JSON.stringify(marioFacts)};
`, 'worker/kb.js': `// Generated by build.mjs from the site pages and worker/kb/*.json. Do not edit by hand.
export default ${JSON.stringify({ hash: kbHash, records: kbRecords })};
` };
for (const p of pages) {
  out[p] = html[p]
    .replace(/((?:app|web)\.js\?v=)[0-9a-f]+/g, `$1${v}`)
    .replace(/(style\.css\?v=)[0-9a-f]+/g, `$1${v}`);
}
for (const f of moved) {
  const to = `/${f.startsWith('ar/') ? 'ar/' : ''}solutions/web-mobile/`;
  out[f] = `<!doctype html><meta charset="utf-8"><title>MK Automation</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${to.slice(1)}"><meta http-equiv="refresh" content="0; url=${to}"><a href="${to}">MK Automation</a>\n`;
}

let stale = [];
for (const [file, text] of Object.entries(out)) {
  let cur = '';
  try { cur = readFileSync(file, 'utf8'); } catch {}
  // the build date in the sitemap changes daily, so the check compares it without the dates
  const noDates = (x) => (file === 'sitemap.xml' ? x.replace(/<lastmod>[^<]*<\/lastmod>/g, '') : x);
  if (cur === text || (check && noDates(cur) === noDates(text))) continue;
  if (check) stale.push(file); else { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); }
}
if (check && stale.length) {
  console.error('Out of date, run `npm run build`: ' + stale.join(', '));
  process.exit(1);
}
console.log(`${check ? 'checked' : 'built'} v=${v}  app.js ${(js.length / 1024).toFixed(1)} KB, style.css ${(css.length / 1024).toFixed(1)} KB`);
console.log(`knowledge base: ${kbRecords.length} records, ${(out["worker/kb.js"].length / 1024).toFixed(0)} KB`);
