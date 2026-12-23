// Inner pages: solutions (hub and seven services), industries (hub and eight pages), case studies
// (hub and one page per project), about, contact and privacy. Every page is rendered in English and
// Arabic from src/copy/site.{en,ar}.mjs.
import {
  SITE, WA, MAIL, PHONE, FORM_KEY, MARIO_API, esc, waLink, href, icon, waSvg, sendSvg, plainLogo,
  head, header, footer, endCta, crumbs, orgLd, crumbsLd,
} from './layout.mjs';
import { heroShots, art, noteFor, sketch } from './art.mjs';
import { mario } from './mario.mjs';

export const page = (s, path, meta, main, opts) => `${head(s, { path, ...meta, ...opts })}
<body class="pg">
${header(s, path)}
<main id="main" tabindex="-1">
${main}
</main>
${footer(s, path, meta.wa)}
${mario(s, true, meta.wa)}<script src="/web.js?v=00000000" defer></script>
</body>
</html>
`;

const solBy = (s, slug) => s.solutions.find((x) => x.slug === slug);
const indBy = (s, id) => s.industries.find((d) => d.id === id);
const pjBy = (s, id) => s.projects.find((p) => p.id === id);
export const demoHref = (s, k) => href(s.lang, '/') + '#demo-' + k;
export const solHref = (s, slug) => href(s.lang, `/solutions/${slug}/`);
const indHref = (s, id) => href(s.lang, `/industries/${id}/`);
export const pjHref = (s, id) => href(s.lang, `/projects/${id}/`);

export const pageHero = (s, trail, kicker, h1, lead, ctas = '', side = '') => `<section class="s-hero pg-hero${side ? ' has-side' : ''}${side.startsWith('<div class="hs"') ? ' has-shots' : ''}">
    <div class="s-wrap">
      <div>
        ${crumbs(s, trail)}
        <h1>${h1}</h1>
        <p class="s-lead">${lead}</p>
        ${ctas}
      </div>
      ${side ? `<div class="pg-side">${side}</div>` : ''}
    </div>
  </section>`;

export const ctas = (s, extra = '', need = '', label = '', wa = '') => `<div class="s-cta">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}${need ? '?need=' + need : ''}">${label || s.ctaPrimary}</a>
          ${extra || `<a class="s-btn ghost" href="${waLink(wa || s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a>`}
        </div>`;

export const sec = (id, kicker, h, body, alt = false, p = '') => `<section class="s-sec${alt ? ' alt' : ''}" aria-labelledby="${id}">
    <div class="s-wrap">
      <div class="s-head"><h2 id="${id}">${h}</h2>${p ? `<p>${p}</p>` : ''}</div>
      ${body}
    </div>
  </section>`;

export const archDiagram = (layers) => `<ol class="arch">${layers.map(([h, items]) => `<li><b>${h}</b><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></li>`).join('')}</ol>`;
export const numbered = (items, cls = 'pg-num') => `<ol class="${cls}">${items.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;
// openFirst: service pages open the first answer; the home page keeps every answer closed
export const faqBlock = (items, openFirst = true) => `<div class="s-faq">${items.map(([q, a], i) => `<details${openFirst && i === 0 ? ' open' : ''}><summary>${q}</summary><div><p>${a}</p></div></details>`).join('')}</div>`;
export const faqLd = (s, url, items) => ({ '@type': 'FAQPage', '@id': url + '#faq', inLanguage: s.lang, mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// a capability card for a solution, used on the home page and the solutions hub
export function solCard(s, x) {
  return `<li class="pg-card">
          <div class="pg-art">${art(x.art)}</div>
          <h3><a href="${solHref(s, x.slug)}">${x.name}</a></h3>
          <p>${x.card}</p>
          <p class="pg-out">${x.outcome}</p>
          <ul class="pg-ticks">${x.points.map((t) => `<li>${t}</li>`).join('')}</ul>
          <span class="pg-more" aria-hidden="true">${s.learnMore}${icon('arrow')}</span>
        </li>`;
}

// the solutions hub and the about page show each solution with a screen of a real system
const SOL_SHOT = { 'custom-software': 'stock', 'erp-odoo': 'erp', 'ai-agents': 'chat', 'business-automation': 'order', 'web-mobile': 'web', 'business-intelligence': 'dash', 'system-integration': 'invoices' };
export function solBento(s) {
  return `<ul class="bento">${s.solutions.map((x) => `<li class="bt">
          ${sketch(SOL_SHOT[x.slug], s.lang, `${noteFor(s, SOL_SHOT[x.slug])}: ${x.name}`)}
          <div class="bt-t"><h3><a href="${solHref(s, x.slug)}">${x.name}</a></h3>
          <p>${x.card}</p>
          <p class="bt-o">${x.outcome}</p>
          <span class="pg-more" aria-hidden="true">${s.learnMore}${icon('arrow')}</span></div>
        </li>`).join('')}</ul>
      <p class="sk-note">${s.gridNote}</p>`;
}

// an industry card; every card shares the site accent
export function indCard(s, d) {
  return `<li class="ind-card"><a href="${indHref(s, d.id)}"><span class="s-ico">${icon(d.icon)}</span><b>${d.name}</b><span>${d.card}</span><em>${s.indOpen}${icon('arrow')}</em></a></li>`;
}

// a project card for grids (hub, related work); the whole card opens the case study
export function projCard(s, p) {
  const inds = p.ind || [p.industry];
  return `<li class="pj" data-ind="${inds.join(' ')}" data-sol="${p.sol.join(' ')}" data-tech="${p.tech.map((t) => esc(t)).join('|')}">
          ${sketch(p.shot || p.visual, s.lang, `${noteFor(s, p.shot || p.visual)}: ${p.name}`)}
          <div class="pj-top"><span class="pj-ind">${p.indName}</span><span class="pj-st ${p.status}">${s.pjStatus[p.status]}</span></div>
          <h3><a href="${pjHref(s, p.id)}">${p.name}</a></h3>
          <p>${p.summary}</p>
          ${p.results.length ? `<ul class="pj-res" aria-label="${esc(s.pjResult)}">${p.results.slice(0, 2).map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}
          <span class="pg-more" aria-hidden="true">${s.openCase}${icon('arrow')}</span>
        </li>`;
}

// a featured project told as a story, used on the home page
// compact: the home page shows what was built and what it changed; the case study holds the rest
export function projStory(s, p, i, compact = false) {
  const steps = [[s.pjChallenge, p.challenge], [s.pjApproach, p.approach], [s.pjSolution, p.solution]];
  return `<article class="story${i % 2 ? ' flip' : ''}" aria-labelledby="st-${p.id}">
        <div class="story-vis">${sketch(p.shot || p.visual, s.lang, `${noteFor(s, p.shot || p.visual)}: ${p.name}`)}<p class="sk-note" aria-hidden="true">${noteFor(s, p.shot || p.visual)}</p></div>
        <div class="story-txt">
          <p class="pj-top"><span class="pj-ind">${p.indName}</span><span class="pj-st ${p.status}">${s.pjStatus[p.status]}</span></p>
          <h3 id="st-${p.id}">${p.name}</h3>
          ${compact ? `<p>${p.summary}</p>` : `<dl>${steps.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`}
          <ul class="pj-res" aria-label="${esc(s.pjResult)}">${p.results.map((r) => `<li>${r}</li>`).join('')}</ul>
          ${compact ? '' : `<p class="pj-tech"><span class="sr">${s.pjTech}: </span>${p.tech.map((t) => `<bdi>${t}</bdi>`).join('')}</p>`}
          <p class="story-acts"><a href="${pjHref(s, p.id)}">${s.openCase}${icon('arrow')}</a>${p.demo ? `<a href="${demoHref(s, p.demo)}" data-demo="${p.demo}">${s.tryDemo}${icon('arrow')}</a>` : ''}</p>
        </div>
      </article>`;
}

// ------------------------------------------------------------------ solutions
export function solutionsHub(s, opts) {
  const path = '/solutions/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.solHubKicker, path]]),
    { '@type': 'ItemList', itemListElement: s.solutions.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + solHref(s, x.slug).slice(1), name: x.name })) }] };
  const main = `${pageHero(s, [[s.home, '/'], [s.solHubKicker, path]], s.solHubKicker, s.solHubH1, s.solHubLead, ctas(s), heroShots('dash', 'wa-chat', s.lang))}
  <section class="s-sec alt" aria-labelledby="all-h">
    <div class="s-wrap">
      <h2 class="sr" id="all-h">${s.solHubKicker}</h2>
      ${solBento(s)}
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: s.solHubTitle, desc: s.solHubDesc, ld }, main, opts);
}

export function solutionPage(s, x, opts, after = '') {
  const path = '/solutions/' + x.slug + '/';
  const url = SITE + href(s.lang, path).slice(1);
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s),
    crumbsLd(s, [[s.home, '/'], [s.solHubKicker, '/solutions/'], [x.name, path]]),
    { '@type': 'Service', '@id': url + '#service', name: x.name, description: x.desc, serviceType: x.name, url, provider: { '@id': SITE + '#business' }, areaServed: { '@type': 'Country', name: 'Egypt' }, availableLanguage: ['ar', 'en'] },
    faqLd(s, url, x.faq)] };
  const projects = (x.projects || []).map((id) => pjBy(s, id)).filter(Boolean);
  const startLinks = [
    x.demo ? `<a class="s-btn ghost" href="${demoHref(s, x.demo)}">${s.tryDemo}</a>` : '',
    x.extra ? `<a class="s-btn ghost" href="${href(s.lang, x.extra[0])}">${x.extra[1]}</a>` : '',
  ].join('');
  const main = `${pageHero(s, [[s.home, '/'], [s.solHubKicker, '/solutions/'], [x.short, path]], x.name, x.h1, x.lead,
    ctas(s, x.demo ? `<a class="s-btn ghost" href="${demoHref(s, x.demo)}">${s.tryDemo}</a>` : '', x.slug, x.cta, x.wa), `${sketch(x.shot || x.visual, s.lang, `${noteFor(s, x.shot || x.visual)}: ${x.name}`, true)}<p class="sk-note" aria-hidden="true">${noteFor(s, x.shot || x.visual)}</p>`)}
  ${x.glance ? sec('glance-h', '', s.glanceH, `<table class="cost-t glance"><tbody>${x.glance.map((v, i) => `<tr><th scope="row">${s.glanceRows[i]}</th><td>${v}</td></tr>`).join('')}</tbody></table>`) : ''}
  ${sec('prob-h', '', s.solProblems, `<ul class="pg-probs">${x.problems.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  <section class="s-sec pg-ours" aria-labelledby="ours-h">
    <div class="s-wrap">
      <div class="pg-ours-in"><h2 id="ours-h">${s.solOurs}</h2><p>${x.ours}</p>${startLinks ? `<div class="s-cta">${startLinks}</div>` : ''}</div>
    </div>
  </section>
  ${after}
  ${sec('what-h', '', s.solWhat, `<ul class="pg-feats">${x.what.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  ${sec('caps-h', '', s.solCaps, `<ul class="pg-caps">${x.caps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`)}
  ${sec('uses-h', '', s.solUses, `<ul class="pg-uses">${x.uses.map(([id, p]) => { const d = indBy(s, id); return `<li><a href="${indHref(s, id)}"><span class="s-ico">${icon(d.icon)}</span><b>${d.name}</b><span>${p}</span></a></li>`; }).join('')}</ul>`, true)}
  ${projects.length ? sec('rel-h', '', s.related, `<ul class="pj-grid fill">${projects.map((p) => projCard(s, p)).join('')}</ul>`) : ''}
  ${sec('how-h', '', s.solHow, numbered(x.approach), true)}
  <section class="s-sec" id="faq" aria-labelledby="faq-h">
    <div class="s-wrap">
      <div class="s-head"><h2 id="faq-h">${s.solFaq}</h2></div>
      ${faqBlock(x.faq)}
    </div>
  </section>
  ${endCta(s, { btn: x.cta, need: x.slug, wa: x.wa })}`;
  return page(s, path, { title: x.title, desc: x.desc, ld, wa: x.wa }, main, opts);
}

// ------------------------------------------------------------------ industries
export function industriesPage(s, opts) {
  const path = '/industries/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.indKicker, path]]),
    { '@type': 'ItemList', itemListElement: s.industries.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + indHref(s, d.id).slice(1), name: d.name })) }] };
  const group = (id, h, p, list, alt) => sec(id, '', h, `<ul class="ind-grid fill">${list.map((d) => indCard(s, d)).join('')}</ul>`, alt, p);
  const main = `${pageHero(s, [[s.home, '/'], [s.indKicker, path]], s.indKicker, s.indH1, s.indLead, ctas(s))}
  ${group('exp-h', s.indExp, s.indExpP, s.industries.filter((d) => d.exp), true)}
  ${group('can-h', s.indCan, s.indCanP, s.industries.filter((d) => !d.exp), false)}
  ${endCta(s)}`;
  return page(s, path, { title: s.indTitle, desc: s.indDesc, ld }, main, opts);
}

export function industryPage(s, d, opts) {
  const path = `/industries/${d.id}/`;
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.indKicker, '/industries/'], [d.name, path]])] };
  const projects = (d.projects || []).map((id) => pjBy(s, id)).filter(Boolean);
  const steps = d.flow.split(' → ').map((x) => x[0].toUpperCase() + x.slice(1));
  const stepList = (cls) => `<ol class="${cls}">${steps.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  const main = `<div class="ind-page" style="--acc:${d.accent}">
  ${pageHero(s, [[s.home, '/'], [s.indKicker, '/industries/'], [d.short, path]], d.exp ? `${d.name} · ${s.indExp}` : `${d.name} · ${s.indCan}`, d.h1, d.lead, ctas(s, '', '', d.cta, d.wa), `<p class="ind-hf-h">${s.indFlow}</p>${stepList('ind-hf')}`)}
  ${sec('ch-h', '', s.indChallenges, `<ul class="pg-probs">${d.challenges.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  <section class="s-sec pg-ours" aria-labelledby="why-h">
    <div class="s-wrap"><div class="pg-ours-in"><h2 id="why-h">${s.indWhy}</h2><p>${d.why}</p></div></div>
  </section>
  <section class="s-sec alt" aria-labelledby="auto-h">
    <div class="s-wrap ind-two">
      <div><h2 id="auto-h">${s.indAuto}</h2><ul class="pg-ticks">${d.auto.map((x) => `<li>${x}</li>`).join('')}</ul></div>
      <div><h2>${s.indConnect}</h2><ul class="pg-dots">${d.connect.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    </div>
  </section>
  <section class="s-sec pg-ours" aria-labelledby="build-h">
    <div class="s-wrap"><div class="pg-ours-in"><h2 id="build-h">${s.indBuild}</h2><p>${d.build}</p>${d.done ? `<p class="ind-done"><b>${s.indDone}:</b> ${d.done}</p>` : ''}</div></div>
  </section>
  ${sec('sol-h', '', s.indSolutions, `<ul class="pg-grid">${d.solutions.map((k) => solCard(s, solBy(s, k))).join('')}</ul>`, true)}
  ${sec('impl-h', '', s.indImpl, numbered(d.impl.map((x) => [x, ''])))}
  ${projects.length ? sec('rel-h', '', s.related, `<ul class="pj-grid fill">${projects.map((p) => projCard(s, p)).join('')}</ul>`, true) : ''}
  ${endCta(s, { btn: d.cta, wa: d.wa })}
  </div>`;
  return page(s, path, { title: d.title, desc: d.desc, ld, wa: d.wa }, main, opts);
}

// ------------------------------------------------------------------ case studies
export function projectsPage(s, opts) {
  const path = '/projects/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.pjKicker, path]])] };
  const techs = [...new Set(s.projects.flatMap((p) => p.tech))].sort((a, b) => a.localeCompare(b));
  const inds = s.industries.filter((d) => s.projects.some((p) => (p.ind || [p.industry]).includes(d.id)));
  const sols = s.solutions.filter((x) => s.projects.some((p) => p.sol.includes(x.slug)));
  const sel = (id, label, opts2) => `<div class="pj-f"><label for="${id}">${label}</label><select id="${id}"><option value="">${s.pjAll}</option>${opts2.map(([v, t]) => `<option value="${esc(v)}">${t}</option>`).join('')}</select></div>`;
  const main = `${pageHero(s, [[s.home, '/'], [s.pjKicker, path]], '', s.pjH1, `${s.pjLead} ${s.pjSplit}`, ctas(s), heroShots('payslips', 'payslip', s.lang))}
  <section class="s-sec alt" aria-labelledby="all-h">
    <div class="s-wrap">
      <h2 class="sr" id="all-h">${s.pjKicker}</h2>
      <div class="pj-filters" id="pjFilters" hidden>
        ${sel('fInd', s.pjFilterInd, inds.map((d) => [d.id, d.name]))}
        ${sel('fSol', s.pjFilterSol, sols.map((x) => [x.slug, x.short]))}
        ${sel('fTech', s.pjFilterTech, techs.map((t) => [t, t]))}
        <p class="pj-count" id="pjCount" role="status" aria-live="polite"></p>
      </div>
      <div id="pjList">
        <div class="pj-cat" id="ready"><h3 class="pj-cath">${s.pjCatReady}</h3><p class="pj-catp">${s.pjCatReadyP}</p>
        <ul class="pj-grid lead duo">${s.projects.filter((p) => p.status === 'ready').map((p) => projCard(s, p)).join('')}</ul></div>
        <div class="pj-cat" id="live"><h3 class="pj-cath">${s.pjCatLive}</h3><p class="pj-catp">${s.pjCatLiveP}</p>
        <ul class="pj-grid lead">${s.projects.filter((p) => p.status === 'live').map((p) => projCard(s, p)).join('')}</ul></div>
      </div>
      <p class="pj-none" id="pjNone" hidden>${s.pjNone}</p>
      <p class="sk-note">${s.gridNote}</p>
    </div>
  </section>
  <section class="s-sec" aria-labelledby="demo-h">
    <div class="s-wrap">
      <div class="s-head"><h2 id="demo-h">${s.pjCatDemo}</h2><p>${s.pjCatDemoP}</p></div>
      <p class="sk-note pj-demo-note">${s.demoNote}</p>
      <ul class="pj-demos">${s.demos.map(([k, h, p]) => `<li><a href="${demoHref(s, k)}"><b>${h}</b><span>${p}</span></a></li>`).join('')}</ul>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: s.pjTitle, desc: s.pjDesc, ld }, main, opts);
}

export function caseStudyPage(s, p, opts) {
  const path = `/projects/${p.id}/`;
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.pjKicker, '/projects/'], [p.name, path]]),
    { '@type': 'Article', headline: p.name, description: p.summary, inLanguage: s.lang, author: { '@id': SITE + '#business' }, publisher: { '@id': SITE + '#business' }, url: SITE + pjHref(s, p.id).slice(1), mainEntityOfPage: SITE + pjHref(s, p.id).slice(1), datePublished: p.date || '2026-11-30', dateModified: p.date || '2026-11-30', image: SITE + s.og, about: p.sol.map((k) => solBy(s, k).name) }] };
  const others = s.projects.filter((q) => q !== p && q.sol.some((k) => p.sol.includes(k))).slice(0, 3);
  const wa = s.waCase.replace('{name}', p.name);
  const links = [
    p.demo ? `<a class="s-btn ghost" href="${demoHref(s, p.demo)}">${s.tryDemoSample}</a>` : '',
    p.code ? `<a class="s-btn ghost" href="${p.code}" target="_blank" rel="noopener">${s.pjCode}</a>` : '',
  ].join('');
  const glance = [
    [s.pjChallenge, `<p>${p.challenge}</p>`],
    [s.pjSolution, `<p>${p.solution}</p>`],
    [s.pjStatusH, `<p>${s.pjStatus[p.status]}</p><p>${p.indName}</p>`],
    [s.pjEvidence, p.results.length ? `<ul class="pj-res">${p.results.map((r) => `<li>${r}</li>`).join('')}</ul>` : `<p>${s.pjNoResult}</p>`],
  ];
  const story = [
    [s.pjPrev, `<p>${p.prev}</p>`],
    [s.pjApproach, `<p>${p.approach}</p>`],
    [s.pjFeatures, `<ul class="pg-ticks">${p.features.map((x) => `<li>${x}</li>`).join('')}</ul>`],
    [s.pjInteg, p.integ && p.integ.length ? `<ul class="pg-dots">${p.integ.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${s.pjNoInteg}</p>`],
  ];
  const main = `${pageHero(s, [[s.home, '/'], [s.pjKicker, '/projects/'], [p.name, path]], '', p.name, p.summary, ctas(s, links, '', s.ctaCase, wa), p.hero ? heroShots(...p.hero, s.lang) : '')}
  <section class="s-sec" aria-labelledby="ov-h">
    <div class="s-wrap">
      <h2 class="cs-h" id="ov-h">${s.pjGlance}</h2>
      <ul class="cs-glance">${glance.map(([h, body]) => `<li><h3>${h}</h3>${body}</li>`).join('')}</ul>
    </div>
  </section>
  <section class="s-sec alt cs-vis" aria-labelledby="shot-h">
    <div class="s-wrap"><h2 class="sr" id="shot-h">${s.pjShots}</h2>${sketch(p.shot || p.visual, s.lang, `${noteFor(s, p.shot || p.visual)}: ${p.name}`)}${p.shots ? `<div class="cs-shots">${p.shots.map(([k, cap]) => `<figure>${sketch(k, s.lang, cap)}<figcaption>${cap}</figcaption></figure>`).join('')}</div>` : ''}<p class="sk-note">${noteFor(s, p.shot || p.visual)}</p></div>
  </section>
  ${(p.parts || []).map(([h, lead, items], i) => sec(`part${i}-h`, '', h, `<ul class="pg-why">${items.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>`, i % 2 === 1, lead)).join('\n  ')}
  <section class="s-sec" aria-labelledby="dt-h">
    <div class="s-wrap">
      <h2 class="cs-h" id="dt-h">${s.pjMoreDetail}</h2>
      <details class="cs-story"${p.shots ? ' open' : ''}>
        <summary>${s.pjShow}</summary>
        <div class="cs-grid"><div>
  ${story.map(([h, body], i) => `<div class="cs-step"><span>${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3>${body}</div>`).join('')}
        </div><div class="cs-side">
        <h3>${s.pjTech}</h3><p class="pj-tech">${p.tech.map((x) => `<bdi>${x}</bdi>`).join('')}</p>
        <h3>${s.pjRelated}</h3><ul class="cs-sols">${p.sol.map((k) => `<li><a href="${solHref(s, k)}">${solBy(s, k).short}</a></li>`).join('')}</ul>
        </div></div>
      </details>
    </div>
  </section>
  ${p.arch ? sec('arch-h', '', s.pjArch, archDiagram(p.arch), true) : ''}
  ${others.length ? sec('more-h', '', s.pjMore, `<ul class="pj-grid">${others.map((q) => projCard(s, q)).join('')}</ul>`) : ''}
  ${endCta(s, { btn: s.ctaCase, wa })}`;
  return page(s, path, { title: `${p.metaTitle || p.name} | ${s.lang === 'ar' ? 'إم كي أوتوميشن' : 'MK Automation'}`, desc: p.summary, ld, wa, type: 'article' }, main, opts);
}

// ------------------------------------------------------------------ about
export function aboutPage(s, opts) {
  const path = '/about/';
  const ld = { '@context': 'https://schema.org', '@graph': [{ ...orgLd(s) },
    crumbsLd(s, [[s.home, '/'], [s.abKicker, path]]),
    { '@type': 'AboutPage', url: SITE + href(s.lang, path).slice(1), name: s.abTitle, about: { '@id': SITE + '#business' }, inLanguage: s.lang },
    { '@type': 'Person', '@id': SITE + '#founder', name: 'Marwan Khater', alternateName: 'مروان خاطر', jobTitle: 'Founder and AI engineer', worksFor: { '@id': SITE + '#business' }, knowsAbout: ['Odoo', 'ERP implementation', 'AI agents', 'Python', 'WhatsApp Business API'], sameAs: ['https://www.linkedin.com/in/marwan-khater-811660219/', 'https://github.com/Marwankhater', 'https://marwankhater.github.io/'] }] };
  const main = `${pageHero(s, [[s.home, '/'], [s.abKicker, path]], s.abKicker, s.abH1, s.abLead, ctas(s), heroShots('erp', 'wa-order', s.lang))}
  <section class="s-sec alt">
    <div class="s-wrap">
      <ul class="ab-nums">${s.abNums.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>
      <div class="ab-two">
        <div><h2 id="who-h">${s.abWhoH}</h2>${s.abWho.map((p) => `<p>${p}</p>`).join('')}</div>
        <div><h2 id="story-h">${s.abStoryH}</h2>${s.abStory.map((p) => `<p>${p}</p>`).join('')}</div>
      </div>
    </div>
  </section>
  ${sec('build-h', '', s.abBuildH, solBento(s))}
  ${sec('bel-h', '', s.abBeliefH, `<ul class="pg-why">${s.abBeliefs.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  ${sec('eng-h', '', s.abEngH, `<ul class="ev-list">${s.ev.map((v) => `<li><span class="s-ico">${icon(v.k)}</span><h3>${v.h}</h3><p>${v.p}</p>${v.link ? `<a href="${v.link[0]}" target="_blank" rel="noopener">${v.link[1]}${icon('arrow')}</a>` : ''}</li>`).join('')}</ul>
      <h3 class="ev-archh">${s.evArch}</h3>
      ${archDiagram(s.projects.find((p) => p.id === 'retail-erp').arch)}`, true, s.abEngP)}
  <section class="s-sec" id="process" aria-labelledby="process-h">
    <div class="s-wrap">
      <div class="s-head"><h2 id="process-h">${s.abHowH}</h2><p>${s.procP}</p></div>
      <ol class="s-steps pg-steps six">
        ${s.process.map(([h, p, g]) => `<li><h3>${h}</h3><p>${p}</p><p class="st-get">${g}</p></li>`).join('')}
      </ol>
      <ul class="pg-feats">${s.abHow.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>
    </div>
  </section>
  <section class="s-sec alt" aria-labelledby="lead-h">
    <div class="s-wrap s-about">
      <div class="s-card">
        <div class="mono s-lock" aria-hidden="true">${plainLogo}<span class="s-word">Automation</span></div>
        <p class="s-kicker" id="lead-h">${s.abLeadH}</p>
        <h2 class="ab-nm">${s.abFounder}</h2>
        <p>${s.abFounderRole}</p>
        <p class="ab-links">${s.abFounderLinks.map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</p>
      </div>
      <div class="txt">
        <p class="ab-cred">${s.abFounderP}</p>
        <p>${s.abVision}</p>
      </div>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: s.abTitle, desc: s.abDesc, ld }, main, opts);
}

// ------------------------------------------------------------------ contact
export function contactPage(s, opts) {
  const path = '/contact/';
  const f = s.form;
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.ctKicker, path]]),
    { '@type': 'ContactPage', url: SITE + href(s.lang, path).slice(1), name: s.ctTitle, about: { '@id': SITE + '#business' }, inLanguage: s.lang }] };
  // a required field names its own error element (eCName for cName), which web.js fills next to the field
  const eid = (id) => 'e' + id[0].toUpperCase() + id.slice(1);
  const req = (id, err) => ` required aria-describedby="${eid(id)}" data-err="${esc(err)}"`;
  const input = (id, name, label, attrs, err) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${name}" ${attrs}${req(id, err)}><span class="ferr" id="${eid(id)}"></span></div>`;
  const select = (id, name, label, items, err = '', note = '') => `<div class="field"><label for="${id}">${label}${note ? ` <span class="opt">(${note})</span>` : ''}</label><select id="${id}" name="${name}"${err ? req(id, err) : ''}><option value="">${f.choose}</option>${items.map(([v, t]) => `<option value="${esc(v)}">${t}</option>`).join('')}</select>${err ? `<span class="ferr" id="${eid(id)}"></span>` : ''}</div>`;
  const main = `${pageHero(s, [[s.home, '/'], [s.ctKicker, path]], '', s.ctH1, s.ctLead)}
  <section class="s-sec alt" aria-label="${esc(s.ctKicker)}">
    <div class="s-wrap s-contact">
      <div>
        <h2 class="ct-h">${s.ctReach}</h2>
        <ul class="s-reach">
          <li><a href="${waLink(s.waHello)}" target="_blank" rel="noopener"><span class="ri wa">${waSvg}</span><span><b>${s.waTalk}</b><small><bdi dir="ltr">${PHONE}</bdi></small></span></a></li>
          <li><a href="mailto:${MAIL}"><span class="ri">${icon('mail')}</span><span><b>${s.ctMailUs}</b><small><bdi dir="ltr">${MAIL}</bdi></small></span></a></li>
        </ul>
        <h2 class="ct-h">${s.ctNext}</h2>
        <ol class="ct-next">${s.ctSteps.map((t) => `<li>${t}</li>`).join('')}</ol>
      </div>
      <form class="form" id="pjForm" action="https://api.web3forms.com/submit" method="POST" novalidate data-ok="${esc(f.ok)}" data-fail="${esc(f.fail)}" data-wait="${esc(f.wait)}" data-sending="${esc(f.sending)}" data-wa="https://wa.me/${WA}"${MARIO_API ? ` data-lead="${esc(new URL('lead', MARIO_API).href)}"` : ''} data-wa-label="${esc(f.failWa)}" data-wa-intro="${esc(f.waIntro)}">
        <input type="hidden" name="access_key" value="${FORM_KEY}">
        <input type="hidden" name="subject" value="${esc(f.subject)}">
        <input type="hidden" name="from_name" value="MK Automation website">
        <div class="sr" aria-hidden="true"><label for="pjHoney">Leave this empty</label><input type="text" name="botcheck" id="pjHoney" tabindex="-1" autocomplete="off"></div>
        <div class="fstatus" id="pjStatus" role="status" tabindex="-1" hidden></div>
        <div class="row">
          ${input('cName', 'name', f.name, 'autocomplete="name" maxlength="120"', f.errName)}
          <div class="field"><label for="cCompany">${f.company} <span class="opt">(${f.optional})</span></label><input id="cCompany" name="company" autocomplete="organization" maxlength="160"></div>
        </div>
        <div class="row">
          ${input('cPhone', 'phone', f.phone, 'type="tel" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="30" placeholder="+20 10 0000 0000"', f.errPhone)}
          ${select('cNeed', 'solution', f.solution, [...s.solutions.map((x) => [x.slug, x.short]), ['not-sure', f.solutionOther]], f.errNeed)}
        </div>
        <div class="field"><label for="cDesc">${f.desc}</label><textarea id="cDesc" name="message" required maxlength="3000" aria-describedby="hCDesc eCDesc" data-err="${esc(f.errDesc)}"></textarea><span class="fhelp" id="hCDesc">${f.descHint}</span><span class="ferr" id="eCDesc"></span></div>
        <details class="more">
          <summary>${f.more}</summary>
          <div class="row">
            <div class="field"><label for="cEmail">${f.email} <span class="opt">(${f.optional})</span></label><input id="cEmail" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" maxlength="160" aria-describedby="eCEmail" data-err="${esc(f.errEmail)}"><span class="ferr" id="eCEmail"></span></div>
            ${select('cIndustry', 'industry', f.industry, f.industries.map((t) => [t, t]), '', f.optional)}
          </div>
          <div class="row">
            ${select('cBranches', 'branches', f.branches, f.branchOpts.map((t) => [t, t]), '', f.optional)}
            ${select('cSystem', 'current_system', f.system, f.systems.map((t) => [t, t]), '', f.optional)}
          </div>
          ${select('cTime', 'timeline', f.timeline, f.timelines.map((t) => [t, t]), '', f.optional)}
        </details>
        <p class="fhelp ct-privacy">${f.privacy} <a href="${href(s.lang, '/privacy/')}">${s.privacyLink}</a></p>
        <div class="sendrow">
          <button class="btn primary" type="submit">${sendSvg}<span>${f.send}</span></button>
          <a class="btn wa" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}<span>${s.waTalk}</span></a>
        </div>
      </form>
    </div>
  </section>`;
  return page(s, path, { title: s.ctTitle, desc: s.ctDesc, ld }, main, opts);
}

// ------------------------------------------------------------------ privacy
export function privacyPage(s, opts) {
  const path = '/privacy/';
  const v = s.pv;
  const fill = (t) => t.replace('{MAIL}', `<a href="mailto:${MAIL}"><bdi dir="ltr">${MAIL}</bdi></a>`).replace('{PHONE}', `<bdi dir="ltr">${PHONE}</bdi>`);
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [v.kicker, path]]),
    { '@type': 'WebPage', url: SITE + href(s.lang, path).slice(1), name: v.title, about: { '@id': SITE + '#business' }, inLanguage: s.lang }] };
  const main = `${pageHero(s, [[s.home, '/'], [v.kicker, path]], v.kicker, v.h1, v.lead)}
  <section class="s-sec alt" aria-label="${esc(v.h1)}">
    <div class="s-wrap">
      <article class="pv">
        <p class="pv-date">${v.updated}</p>
        ${(MARIO_API ? [...v.sections, s.pvAi, s.pvLeads] : v.sections).map(([h, ps, list]) => `<h2>${h}</h2>${ps.map((p) => `<p>${fill(p)}</p>`).join('')}${list ? `<ul class="pg-dots">${list.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}`).join('\n        ')}
      </article>
    </div>
  </section>`;
  return page(s, path, { title: v.title, desc: v.desc, ld }, main, opts);
}
