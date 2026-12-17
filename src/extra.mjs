// Flagship AI + ERP page, Egypt page, pricing and packages, the two free tools, and insights articles.
// Text comes from src/copy/extra.{en,ar}.mjs and src/copy/articles.{en,ar}.mjs.
import { SITE, esc, waLink, href, icon, waSvg, endCta, orgLd, crumbsLd } from './layout.mjs';
import { page, pageHero, ctas, sec, numbered, faqBlock, faqLd, solHref, demoHref } from './pages.mjs';
import { art, heroShots, sketch } from './art.mjs';

const url = (s, path) => SITE + href(s.lang, path).slice(1);
const ldFor = (s, trail, extra = []) => ({ '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, trail), ...extra] });

// ------------------------------------------------------------------ AI agents for ERP
export function aiErpPage(s, e, opts) {
  const a = e.ai;
  const trail = [[s.home, '/'], [s.solHubKicker, '/solutions/'], [a.short, a.path]];
  const ld = ldFor(s, trail, [
    { '@type': 'Service', name: a.kicker, description: a.desc, provider: { '@id': SITE + '#business' }, inLanguage: s.lang, url: url(s, a.path) },
    faqLd(s, url(s, a.path), a.faq),
  ]);
  const aiSol = s.solutions.find((x) => x.slug === 'ai-agents');
  const demo = a.demos.map((d, i) => `<div class="cd${i === 0 ? ' on' : ''}" id="cd-${d.id}" data-demo-id="${d.id}">
          <div class="cd-chat" aria-live="polite">
            <div class="cd-head"><span class="cd-av" aria-hidden="true">MK</span><b>${s.lang === 'ar' ? 'مساعد الشركة' : 'Company assistant'}</b><small>WhatsApp</small></div>
            <div class="cd-msgs">${d.msgs.map(([who, ar, en, step, act], j) => `<div class="cd-m ${who}" data-i="${j}" data-step="${step}"${act ? ` data-act="${act}"` : ''}><p lang="ar" dir="rtl">${esc(ar).replace(/\n/g, '<br>')}</p>${s.lang === 'ar' ? '' : `<small>${esc(en)}</small>`}${act ? `<button type="button" class="cd-ok">${a.demoConfirm}</button>` : ''}</div>`).join('')}</div>
          </div>
          <div class="cd-steps">
            <h3>${a.demoStepsH}</h3>
            <ol>${d.steps.map((x, j) => `<li data-step="${j}">${x}</li>`).join('')}</ol>
            <div class="cd-ctl"><button type="button" class="s-btn primary sm cd-next">${a.demoPlay}</button><button type="button" class="s-btn ghost sm cd-reset">${a.demoReset}</button></div>
          </div>
        </div>`).join('');
  const main = `${pageHero(s, trail, a.kicker, a.h1, a.lead, ctas(s, `<a class="s-btn ghost" href="#live">${a.bandBtn}</a>`, 'ai-agents', a.cta), art('ai'))}
  ${sec('prob-h', '', a.probH, `<ul class="pg-probs">${a.probs.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  ${sec('how-h', '', a.howH, `<ol class="ai-flow">${a.how.map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('')}</ol>`)}
  ${sec('chan-h', '', a.chanH, `<ul class="ev-list">${a.chans.map(([k, h, p]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  <section class="s-sec" id="live" aria-labelledby="live-h">
    <div class="s-wrap">
      <div class="s-head"><h2 id="live-h">${a.demoH}</h2><p>${a.demoP}</p></div>
      <div class="cd-tabs" role="group" aria-label="${esc(a.demoH)}">${a.demos.map((d, i) => `<button type="button" class="cd-tab" data-cd="cd-${d.id}" aria-pressed="${i === 0}">${d.tab}</button>`).join('')}</div>
      <div class="cd-box" data-next="${esc(a.demoNext)}" data-play="${esc(a.demoPlay)}">${demo}</div>
      <p class="sk-note">${a.demoNote}</p>
    </div>
  </section>
  ${sec('cap-h', '', a.capH, `<div class="cap2">
        <div><h3>${a.capCols[0]}</h3><p>${a.capNowP}</p><ul class="pg-ticks">${a.capNow.map((x) => `<li>${x}</li>`).join('')}</ul></div>
        <div><h3>${a.capCols[1]}</h3><p>${a.capCustomP}</p><ul class="pg-dots">${a.capCustom.map((x) => `<li>${x}</li>`).join('')}</ul></div>
      </div>`, true, a.capP)}
  <section class="s-sec" id="security" aria-labelledby="sec-h">
    <div class="s-wrap">
      <div class="s-head"><h2 id="sec-h">${a.secH}</h2><p>${a.secP}</p></div>
      <ul class="secl">${a.sec.map(([tag, h, p]) => `<li><span class="sec-tag ${tag}">${tag === 'tested' ? a.secTagTested : a.secTagProject}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>
      <div class="sec-tests"><h3>${a.testsH}</h3><ul class="pg-ticks">${a.tests.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    </div>
  </section>
  ${sec('impl-h', '', a.implH, numbered(aiSol.approach), true)}
  <section class="s-sec" id="faq" aria-labelledby="faq-h">
    <div class="s-wrap"><div class="s-head"><h2 id="faq-h">${a.faqH}</h2></div>${faqBlock(a.faq)}</div>
  </section>
  ${endCta(s, { btn: a.cta, need: 'ai-agents', wa: a.wa })}`;
  return page(s, a.path, { title: a.title, desc: a.desc, ld, wa: a.wa }, main, opts);
}

// ------------------------------------------------------------------ Egypt
export function egyptPage(s, e, opts) {
  const g = e.eg;
  const trail = [[s.home, '/'], [g.short, g.path]];
  const main = `${pageHero(s, trail, g.kicker, g.h1, g.lead, ctas(s, '', 'erp-odoo', g.cta), art('erp'))}
  <section class="s-sec alt" aria-labelledby="eg-h">
    <div class="s-wrap">
      <h2 class="sr" id="eg-h">${g.h1}</h2>
      <ul class="ev-list three">${g.items.map(([k, h, p]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>
    </div>
  </section>
  <section class="s-sec pg-ours" aria-labelledby="einv-h">
    <div class="s-wrap"><div class="pg-ours-in"><h2 id="einv-h">${g.einvH}</h2><p>${g.einvP}</p></div></div>
  </section>
  ${odooUsersBand(s, e, true)}
  ${endCta(s, { btn: g.cta, need: 'erp-odoo' })}`;
  return page(s, g.path, { title: g.title, desc: g.desc, ld: ldFor(s, trail) }, main, opts);
}

// "Already using Odoo?" band, used on the home, ERP and Egypt pages
export function odooUsersBand(s, e, alt = false) {
  const o = e.odooUsers;
  return `<section class="s-sec${alt ? ' alt' : ''} ou" id="odoo-users" aria-labelledby="ou-h">
    <div class="s-wrap ou-in">
      <div><h2 id="ou-h">${o.h}</h2><p>${o.p}</p><a class="s-btn primary" href="${href(s.lang, '/contact/')}?need=erp-odoo">${o.btn}</a></div>
      <ul class="pg-ticks">${o.items.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
  </section>`;
}

// ------------------------------------------------------------------ pricing and packages
export function pkgCards(s, e) {
  const r = e.pr;
  return `<ul class="pkgs">${r.pkgs.map((p) => `<li><span class="s-ico">${icon(p.k)}</span><h3>${p.h}</h3><p class="pkg-who"><b>${r.pkgWho}:</b> ${p.who}</p><ul class="pg-ticks">${p.inc.map((x) => `<li>${x}</li>`).join('')}</ul></li>`).join('')}</ul>`;
}
export function pricingPage(s, e, opts) {
  const r = e.pr;
  const trail = [[s.home, '/'], [r.short, r.path]];
  const main = `${pageHero(s, trail, '', r.h1, r.lead, `<div class="s-cta"><a class="s-btn primary" href="${waLink(r.callWa)}" target="_blank" rel="noopener" data-track="call-click">${r.callBtn}</a><a class="s-btn ghost" href="${href(s.lang, '/contact/')}">${s.ctaPrimary}</a></div>`)}
  ${sec('pkg-h', '', r.pkgH, pkgCards(s, e), true, r.pkgP)}
  ${sec('drv-h', '', r.driversH, `<ul class="pg-caps fill">${r.drivers.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`)}
  ${sec('cost-h', '', r.costsH, `<table class="cost-t"><tbody>${r.costs.map(([h, p]) => `<tr><th scope="row">${h}</th><td>${p}</td></tr>`).join('')}</tbody></table>`, true)}
  <section class="s-sec" aria-labelledby="how-h">
    <div class="s-wrap">
      <div><h2 id="how-h">${r.howH}</h2><ol class="ct-next">${r.how.map((x) => `<li>${x}</li>`).join('')}</ol></div>
    </div>
  </section>
  ${sec('eng-h', s.engKicker, s.engH, `<ul class="eng fill">${s.eng.map((x) => `<li><span class="s-ico">${icon(x.k)}</span><h3>${x.h}</h3><dl><dt>${s.engWho}</dt><dd>${x.who}</dd><dt>${s.engInc}</dt><dd>${x.inc}</dd><dt>${s.engGet}</dt><dd>${x.get}</dd><dt>${s.engHow}</dt><dd>${x.how}</dd></dl></li>`).join('')}</ul>`, true, s.engP)}
  <section class="s-sec" id="faq" aria-labelledby="faq-h">
    <div class="s-wrap hp-faq"><div class="s-head"><h2 id="faq-h">${r.faqH}</h2></div>${faqBlock(r.faq)}</div>
  </section>
  <section class="s-sec alt" aria-labelledby="call-h">
    <div class="s-wrap"><div class="ws-end"><div><h2 id="call-h">${r.callH}</h2><p>${r.callP}</p></div><div class="s-cta"><a class="s-btn primary" href="${waLink(r.callWa)}" target="_blank" rel="noopener" data-track="call-click">${waSvg}${r.callBtn}</a></div></div></div>
  </section>`;
  return page(s, r.path, { title: r.title, desc: r.desc, ld: ldFor(s, trail, [faqLd(s, SITE + href(s.lang, r.path).slice(1), r.faq)]) }, main, opts);
}

// ------------------------------------------------------------------ tools
export function toolsBand(s, e) {
  const card = (path, h, p) => `<li><a href="${href(s.lang, path)}"><b>${h}</b><span>${p}</span>${icon('arrow')}</a></li>`;
  return `<section class="s-sec alt" id="tools" aria-labelledby="tools-h">
    <div class="s-wrap">
      <div class="s-head"><h2 id="tools-h">${e.toolsH}</h2><p>${e.toolsP}</p></div>
      <ul class="tools">
        ${card(e.rd.path, e.rd.h1, e.rd.desc)}
        ${card(e.roi.path, e.roi.h1, e.roi.desc)}
        <li><a href="${waLink(e.pr.callWa)}" target="_blank" rel="noopener" data-track="call-click"><b>${e.callTool[0]}</b><span>${e.callTool[1]}</span>${icon('arrow')}</a></li>
      </ul>
    </div>
  </section>`;
}

export function readinessPage(s, e, opts) {
  const r = e.rd;
  const trail = [[s.home, '/'], [r.short, r.path]];
  const main = `${pageHero(s, trail, r.kicker, r.h1, r.lead)}
  <section class="s-sec alt" aria-label="${esc(r.h1)}">
    <div class="s-wrap">
      <form class="rd" id="rdForm" data-levels="${esc(JSON.stringify(r.levels))}" data-texts="${esc(JSON.stringify(r.levelText))}" data-areas="${esc(JSON.stringify(r.areas))}" data-next="${esc(JSON.stringify(Object.fromEntries(Object.entries(r.next).map(([k, [slug, t]]) => [k, [solHref(s, slug), s.solutions.find((x) => x.slug === slug).name, t]]))))}" data-allgood="${esc(r.allGood)}">
        <p class="rd-note">${r.note}</p>
        ${r.qs.map(([area, q], i) => `<fieldset class="rd-q" data-area="${area}"><legend><span>${i + 1}.</span> ${q}</legend><div class="rd-opts">${r.opts.map((o, j) => `<label><input type="radio" name="q${i}" value="${2 - j}" required> ${o}</label>`).join('')}</div></fieldset>`).join('')}
        <div class="rd-act"><button type="submit" class="s-btn primary">${r.submit}</button></div>
      </form>
      <div class="rd-out" id="rdOut" tabindex="-1" hidden>
        <h2>${r.resultH}</h2>
        <ul class="rd-areas" id="rdAreas"></ul>
        <h3>${r.nextH}</h3>
        <ul class="fp-sols" id="rdNext"></ul>
        <div class="s-cta"><a class="s-btn primary" href="${href(s.lang, '/contact/')}">${s.ctaPrimary}</a><button type="button" class="s-btn ghost" id="rdAgain">${r.again}</button></div>
      </div>
    </div>
  </section>`;
  return page(s, r.path, { title: r.title, desc: r.desc, ld: ldFor(s, trail) }, main, opts);
}

export function roiPage(s, e, opts) {
  const r = e.roi;
  const trail = [[s.home, '/'], [r.short, r.path]];
  const main = `${pageHero(s, trail, r.kicker, r.h1, r.lead)}
  <section class="s-sec alt" aria-label="${esc(r.h1)}">
    <div class="s-wrap roi">
      <form class="form roi-f" id="roiForm">
        ${r.inputs.map(([id, label, v]) => `<div class="field"><label for="roi-${id}">${label}</label><input id="roi-${id}" name="${id}" type="number" inputmode="decimal" min="0" step="any" value="${v}" dir="ltr" required></div>`).join('')}
        <button type="submit" class="btn primary">${r.calc}</button>
        <p class="fhelp roi-note">${r.note}</p>
      </form>
      <div class="roi-out" aria-live="polite">
        <h2>${r.outH}</h2>
        <dl class="roi-kpis"><div><dt>${r.outMonthly}</dt><dd id="roiM">0</dd></div><div><dt>${r.outAnnual}</dt><dd id="roiY">0</dd></div><div><dt>${r.outCost}</dt><dd id="roiC">0</dd></div></dl>
        <h3>${r.scenH}</h3>
        <table class="cost-t roi-t"><thead><tr>${r.scenCols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.scen.map((p) => `<tr data-p="${p}"><th scope="row"><bdi>${p}%</bdi></th><td class="h">0</td><td class="c">0</td></tr>`).join('')}</tbody></table>
        <h3>${r.assumeH}</h3>
        <ul class="pg-dots">${r.assume.map((x) => `<li>${x}</li>`).join('')}</ul>
        <div class="s-cta"><a class="s-btn primary" href="${href(s.lang, '/contact/')}?need=business-automation">${s.solutions.find((x) => x.slug === 'business-automation').cta}</a></div>
      </div>
    </div>
  </section>`;
  return page(s, r.path, { title: r.title, desc: r.desc, ld: ldFor(s, trail) }, main, opts);
}

// ------------------------------------------------------------------ insights
// the screen each article is about
const COVER = { 'odoo-community-vs-enterprise': 'accounting', 'when-you-need-a-custom-erp': 'mrp', 'ai-agents-inside-odoo': 'odoobot', 'replacing-excel-with-erp': 'payslips', 'odoo-multi-branch': 'dash', 'whatsapp-ai-agents-vs-chatbots': 'chat', 'estimating-custom-software-cost': 'web' };
export function insightsPage(s, e, arts, opts) {
  const n = e.ins;
  const trail = [[s.home, '/'], [n.short, n.path]];
  const main = `${pageHero(s, trail, n.kicker, n.h1, n.lead, '', heroShots('stock', 'invoices', s.lang))}
  <section class="s-sec alt" aria-labelledby="ins-h">
    <div class="s-wrap">
      <h2 class="sr" id="ins-h">${n.short}</h2>
      <ul class="arts covers">${arts.map((a) => `<li><a href="${href(s.lang, n.path + a.slug + '/')}">${sketch(COVER[a.slug], s.lang)}<small>${a.minutes} ${n.min}</small><b>${a.h1}</b><span>${a.desc}</span><em>${n.read}${icon('arrow')}</em></a></li>`).join('')}</ul>
      <p class="sk-note">${s.gridNote}</p>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, n.path, { title: n.title, desc: n.desc, ld: ldFor(s, trail) }, main, opts);
}

export function articlePage(s, e, a, opts) {
  const n = e.ins;
  const path = n.path + a.slug + '/';
  const trail = [[s.home, '/'], [n.short, n.path], [a.h1, path]];
  // each question heading with the paragraph that answers it directly
  const qa = a.body.flatMap(([t, v], i) => (t === 'h' && /[?؟]$/.test(v) && a.body[i + 1]?.[0] === 'p' ? [[v.replace(/^\d+\.\s*/, ''), a.body[i + 1][1].replace(/<[^>]+>/g, '')]] : []));
  const ld = ldFor(s, trail, [...(qa.length ? [faqLd(s, url(s, path), qa)] : []), { '@type': 'BlogPosting', headline: a.h1, description: a.desc, inLanguage: s.lang, author: { '@id': SITE + '#business' }, publisher: { '@id': SITE + '#business' }, url: url(s, path), mainEntityOfPage: url(s, path), datePublished: a.published || '2026-11-30', dateModified: a.modified || a.published || '2026-11-30', image: SITE + s.og }]);
  const body = a.body.map(([t, v]) => (t === 'h' ? `<h2>${v}</h2>` : t === 'p' ? `<p>${v}</p>` : `<ul class="pg-dots">${v.map((x) => `<li>${x}</li>`).join('')}</ul>`)).join('\n        ');
  const main = `${pageHero(s, trail, `${n.kicker} · ${a.minutes} ${n.min}`, a.h1, a.lead)}
  <section class="s-sec alt" aria-label="${esc(a.h1)}">
    <div class="s-wrap">
      <article class="pv art-body">
        <p class="pv-date">${n.by}</p>
        ${body}
      </article>
      <ul class="cs-sols art-sols">${a.sol.map((k) => `<li><a href="${solHref(s, k)}">${s.solutions.find((x) => x.slug === k).name}</a></li>`).join('')}</ul>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: a.title, desc: a.desc, ld }, main, opts);
}

