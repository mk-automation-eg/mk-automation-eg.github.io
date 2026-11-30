// Inner pages: solutions hub and the seven solution pages, industries, projects, about and contact.
// Every page is rendered in English and Arabic from src/copy/site.{en,ar}.mjs.
import {
  SITE, MAIL, PHONE, FORM_KEY, esc, waLink, href, icon, waSvg, sendSvg, plainLogo,
  head, header, footer, endCta, crumbs, orgLd, crumbsLd,
} from './layout.mjs';

const page = (s, path, meta, main, opts) => `${head(s, { path, ...meta, ...opts })}
<body class="pg">
${header(s, path)}
<main id="main" tabindex="-1">
${main}
</main>
${footer(s, path)}
<script src="/web.js?v=00000000" defer></script>
</body>
</html>
`;

const solBy = (s, slug) => s.solutions.find((x) => x.slug === slug);
const demoHref = (s, k) => href(s.lang, '/') + '#demo-' + k;

const pageHero = (s, trail, kicker, h1, lead, ctas = '') => `<section class="s-hero pg-hero">
    <div class="s-wrap">
      <div>
        ${crumbs(s, trail)}
        <p class="s-eyebrow"><i></i>${kicker}</p>
        <h1>${h1}</h1>
        <p class="s-lead">${lead}</p>
        ${ctas}
      </div>
    </div>
  </section>`;

const ctas = (s, extra = '', need = '') => `<div class="s-cta">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}${need ? '?need=' + need : ''}">${s.ctaPrimary}</a>
          ${extra || `<a class="s-btn ghost" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a>`}
        </div>`;

const sec = (id, kicker, h, body, alt = false, p = '') => `<section class="s-sec${alt ? ' alt' : ''}" aria-labelledby="${id}">
    <div class="s-wrap">
      <div class="s-head">${kicker ? `<p class="s-kicker">${kicker}</p>` : ''}<h2 id="${id}">${h}</h2>${p ? `<p>${p}</p>` : ''}</div>
      ${body}
    </div>
  </section>`;

// a solution summary card, used on the home page and the solutions hub
export function solCard(s, x) {
  return `<li class="pg-card">
          <span class="s-ico">${icon(x.icon)}</span>
          <h3><a href="${href(s.lang, '/solutions/' + x.slug + '/')}">${x.name}</a></h3>
          <p>${x.card}</p>
          <ul class="pg-ticks">${x.points.map((t) => `<li>${t}</li>`).join('')}</ul>
          <span class="pg-more" aria-hidden="true">${s.learnMore}${icon('arrow')}</span>
        </li>`;
}

// a project card; `full` adds the challenge and solution text
export function projCard(s, p, full = true) {
  const inds = p.ind || [p.industry];
  return `<li class="pj" data-ind="${inds.join(' ')}" data-sol="${p.sol.join(' ')}" data-tech="${p.tech.map((t) => esc(t)).join('|')}">
          <div class="pj-top"><span class="pj-ind">${p.indName}</span><span class="pj-st ${p.status}">${s.pjStatus[p.status]}</span></div>
          <h3>${p.name}</h3>
          ${full ? `<dl>
            <dt>${s.pjChallenge}</dt><dd>${p.challenge}</dd>
            <dt>${s.pjSolution}</dt><dd>${p.solution}</dd>
          </dl>` : `<p>${p.solution}</p>`}
          ${p.results.length ? `<ul class="pj-res" aria-label="${esc(s.pjResult)}">${p.results.map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}
          <p class="pj-tech"><span class="sr">${s.pjTech}: </span>${p.tech.map((t) => `<bdi>${t}</bdi>`).join('')}</p>
          ${p.demo || p.code ? `<div class="pj-acts">${p.demo ? `<a href="${demoHref(s, p.demo)}">${s.tryDemo}${icon('arrow')}</a>` : ''}${p.code ? `<a href="${p.code}" target="_blank" rel="noopener">${s.pjCode}${icon('arrow')}</a>` : ''}</div>` : ''}
        </li>`;
}

// ------------------------------------------------------------------ solutions
export function solutionsHub(s, opts) {
  const path = '/solutions/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.solHubKicker, path]]),
    { '@type': 'ItemList', itemListElement: s.solutions.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + href(s.lang, '/solutions/' + x.slug + '/').slice(1), name: x.name })) }] };
  const main = `${pageHero(s, [[s.home, '/'], [s.solHubKicker, path]], s.solHubKicker, s.solHubH1, s.solHubLead, ctas(s))}
  <section class="s-sec alt" aria-labelledby="all-h">
    <div class="s-wrap">
      <h2 class="sr" id="all-h">${s.solHubKicker}</h2>
      <ul class="pg-grid">${s.solutions.map((x) => solCard(s, x)).join('')}
      </ul>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: s.solHubTitle, desc: s.solHubDesc, ld }, main, opts);
}

export function solutionPage(s, x, opts) {
  const path = '/solutions/' + x.slug + '/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s),
    crumbsLd(s, [[s.home, '/'], [s.solHubKicker, '/solutions/'], [x.name, path]]),
    { '@type': 'Service', '@id': SITE + href(s.lang, path).slice(1) + '#service', name: x.name, description: x.desc, serviceType: x.name, provider: { '@id': SITE + '#business' }, areaServed: [{ '@type': 'Country', name: 'Egypt' }, { '@type': 'Place', name: 'Middle East' }], inLanguage: s.lang }] };
  const projects = (x.projects || []).map((id) => s.projects.find((p) => p.id === id)).filter(Boolean);
  const startLinks = [
    x.demo ? `<a class="s-btn ghost" href="${demoHref(s, x.demo)}">${s.tryDemo}</a>` : '',
    x.extra ? `<a class="s-btn ghost" href="${href(s.lang, x.extra[0])}">${x.extra[1]}</a>` : '',
  ].join('');
  const main = `${pageHero(s, [[s.home, '/'], [s.solHubKicker, '/solutions/'], [x.short, path]], x.name, x.h1, x.lead,
    ctas(s, x.demo ? `<a class="s-btn ghost" href="${demoHref(s, x.demo)}">${s.tryDemo}</a>` : '', x.slug))}
  ${sec('what-h', '', s.solWhat, `<ul class="pg-feats">${x.what.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  ${sec('why-h', '', s.solWhy, `<ul class="pg-why">${x.why.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`)}
  ${sec('uses-h', '', s.solUses, `<ul class="pg-uses">${x.uses.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  ${sec('how-h', '', s.solHow, `<ol class="s-steps pg-steps">${s.process.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`)}
  <section class="s-sec alt" aria-labelledby="start-h">
    <div class="s-wrap pg-start">
      <div><h2 id="start-h">${s.solStart}</h2><p>${x.start}</p>${startLinks ? `<div class="s-cta">${startLinks}</div>` : ''}</div>
    </div>
  </section>
  ${projects.length ? sec('rel-h', '', s.related, `<ul class="pj-grid">${projects.map((p) => projCard(s, p, false)).join('')}</ul>`) : ''}
  <section class="s-sec alt pg-others" aria-label="${esc(s.solHubKicker)}">
    <div class="s-wrap">
      <ul class="pg-chips">${s.solutions.filter((y) => y !== x).map((y) => `<li><a href="${href(s.lang, '/solutions/' + y.slug + '/')}">${icon(y.icon)}${y.short}</a></li>`).join('')}</ul>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: x.title, desc: x.desc, ld }, main, opts);
}

// ------------------------------------------------------------------ industries
export function industriesPage(s, opts) {
  const path = '/industries/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.indKicker, path]])] };
  const main = `${pageHero(s, [[s.home, '/'], [s.indKicker, path]], s.indKicker, s.indH1, s.indLead, ctas(s))}
  <section class="s-sec alt" aria-label="${esc(s.indKicker)}">
    <div class="s-wrap">
      <ul class="pg-jump">${s.industries.map((d) => `<li><a href="#${d.id}">${icon(d.icon)}${d.name}</a></li>`).join('')}</ul>
      <div class="ind-list">
      ${s.industries.map((d) => `<article class="ind" id="${d.id}" aria-labelledby="${d.id}-h">
        <header><span class="s-ico">${icon(d.icon)}</span><h2 id="${d.id}-h">${d.name}</h2></header>
        <div class="ind-cols">
          <div><h3>${s.indChallenges}</h3><ul class="pg-dots">${d.challenges.map((t) => `<li>${t}</li>`).join('')}</ul></div>
          <div><h3>${s.indAuto}</h3><ul class="pg-ticks">${d.auto.map((t) => `<li>${t}</li>`).join('')}</ul></div>
          <div><h3>${s.indSolutions}</h3><ul class="ind-sol">${d.solutions.map((k) => { const x = solBy(s, k); return `<li><a href="${href(s.lang, '/solutions/' + k + '/')}">${icon(x.icon)}${x.short}</a></li>`; }).join('')}</ul></div>
        </div>
        <p class="ind-flow"><b>${s.indFlow}:</b> ${d.flow.split(' → ').map((t) => `<span>${t}</span>`).join('<i aria-hidden="true">→</i>')}</p>
        ${d.done ? `<p class="ind-done"><b>${s.indDone}:</b> ${d.done}</p>` : ''}
      </article>`).join('\n      ')}
      </div>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: s.indTitle, desc: s.indDesc, ld }, main, opts);
}

// ------------------------------------------------------------------ projects
export function projectsPage(s, opts) {
  const path = '/projects/';
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.pjKicker, path]])] };
  const techs = [...new Set(s.projects.flatMap((p) => p.tech))].sort((a, b) => a.localeCompare(b));
  const inds = s.industries.filter((d) => s.projects.some((p) => (p.ind || [p.industry]).includes(d.id)));
  const sols = s.solutions.filter((x) => s.projects.some((p) => p.sol.includes(x.slug)));
  const sel = (id, label, opts2) => `<div class="pj-f"><label for="${id}">${label}</label><select id="${id}"><option value="">${s.pjAll}</option>${opts2.map(([v, t]) => `<option value="${esc(v)}">${t}</option>`).join('')}</select></div>`;
  const main = `${pageHero(s, [[s.home, '/'], [s.pjKicker, path]], s.pjKicker, s.pjH1, s.pjLead, ctas(s))}
  <section class="s-sec alt" aria-labelledby="all-h">
    <div class="s-wrap">
      <h2 class="sr" id="all-h">${s.pjKicker}</h2>
      <div class="pj-filters" id="pjFilters" hidden>
        ${sel('fInd', s.pjFilterInd, inds.map((d) => [d.id, d.name]))}
        ${sel('fSol', s.pjFilterSol, sols.map((x) => [x.slug, x.short]))}
        ${sel('fTech', s.pjFilterTech, techs.map((t) => [t, t]))}
        <p class="pj-count" id="pjCount" role="status" aria-live="polite"></p>
      </div>
      <ul class="pj-grid" id="pjList">${s.projects.map((p) => projCard(s, p)).join('')}
      </ul>
      <p class="pj-none" id="pjNone" hidden>${s.pjNone}</p>
    </div>
  </section>
  ${endCta(s)}`;
  return page(s, path, { title: s.pjTitle, desc: s.pjDesc, ld }, main, opts);
}

// ------------------------------------------------------------------ about
export function aboutPage(s, opts) {
  const path = '/about/';
  const ld = { '@context': 'https://schema.org', '@graph': [{ ...orgLd(s) },
    crumbsLd(s, [[s.home, '/'], [s.abKicker, path]]),
    { '@type': 'AboutPage', url: SITE + href(s.lang, path).slice(1), name: s.abTitle, about: { '@id': SITE + '#business' }, inLanguage: s.lang },
    { '@type': 'Person', '@id': SITE + '#founder', name: 'Marwan Khater', jobTitle: 'Founder', worksFor: { '@id': SITE + '#business' }, sameAs: ['https://www.linkedin.com/in/marwan-khater-811660219/', 'https://github.com/Marwankhater'] }] };
  const main = `${pageHero(s, [[s.home, '/'], [s.abKicker, path]], s.abKicker, s.abH1, s.abLead, ctas(s))}
  <section class="s-sec alt" aria-labelledby="who-h">
    <div class="s-wrap s-about">
      <div class="s-card">
        <div class="mono s-lock" aria-hidden="true">${plainLogo}<span class="s-word">Automation</span></div>
        <h2 class="ab-nm">${s.abFounder}</h2>
        <p>${s.abFounderRole}</p>
        <p class="ab-cred">${s.abFounderP}</p>
        <p class="ab-links">${s.abFounderLinks.map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</p>
      </div>
      <div class="txt">
        <div class="s-head tight"><h2 id="who-h">${s.abWhoH}</h2></div>
        ${s.abWho.map((p) => `<p>${p}</p>`).join('')}
      </div>
    </div>
  </section>
  ${sec('bel-h', '', s.abBeliefH, `<ul class="pg-why">${s.abBeliefs.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`)}
  ${sec('how-h', '', s.abHowH, `<ul class="pg-feats four">${s.abHow.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`, true)}
  ${sec('vis-h', '', s.abVisionH, '', false, s.abVision)}
  ${endCta(s)}`;
  return page(s, path, { title: s.abTitle, desc: s.abDesc, ld }, main, opts);
}

// ------------------------------------------------------------------ contact
export function contactPage(s, opts) {
  const path = '/contact/';
  const f = s.form;
  const ld = { '@context': 'https://schema.org', '@graph': [orgLd(s), crumbsLd(s, [[s.home, '/'], [s.ctKicker, path]]),
    { '@type': 'ContactPage', url: SITE + href(s.lang, path).slice(1), name: s.ctTitle, about: { '@id': SITE + '#business' }, inLanguage: s.lang }] };
  const select = (id, name, label, items, req, note = '') => `<div class="field"><label for="${id}">${label}${note ? ` <span class="opt">(${note})</span>` : ''}</label><select id="${id}" name="${name}"${req ? ' required' : ''}><option value="">${f.choose}</option>${items.map(([v, t]) => `<option value="${esc(v)}">${t}</option>`).join('')}</select></div>`;
  const main = `${pageHero(s, [[s.home, '/'], [s.ctKicker, path]], s.ctKicker, s.ctH1, s.ctLead)}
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
      <form class="form" id="pjForm" action="https://api.web3forms.com/submit" method="POST" novalidate data-ok="${esc(f.ok)}" data-fail="${esc(f.fail)}" data-wait="${esc(f.wait)}" data-sending="${esc(f.sending)}">
        <input type="hidden" name="access_key" value="${FORM_KEY}">
        <input type="hidden" name="subject" value="${esc(f.subject)}">
        <input type="hidden" name="from_name" value="MK Automation website">
        <input type="checkbox" name="botcheck" class="hidden" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="fstatus" id="pjStatus" role="status" tabindex="-1" hidden></div>
        <div class="row">
          <div class="field"><label for="cName">${f.name}</label><input id="cName" name="name" autocomplete="name" required maxlength="120" aria-describedby="eCName" data-err="${esc(f.errName)}"><span class="ferr" id="eCName"></span></div>
          <div class="field"><label for="cEmail">${f.email}</label><input id="cEmail" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" required maxlength="160" aria-describedby="eCEmail" data-err="${esc(f.errEmail)}"><span class="ferr" id="eCEmail"></span></div>
        </div>
        <div class="row">
          <div class="field"><label for="cCompany">${f.company} <span class="opt">(${f.optional})</span></label><input id="cCompany" name="company" autocomplete="organization" maxlength="160"></div>
          <div class="field"><label for="cPhone">${f.phone} <span class="opt">(${f.optional})</span></label><input id="cPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="30" aria-describedby="eCPhone" data-err="${esc(f.errPhone)}"><span class="ferr" id="eCPhone"></span></div>
        </div>
        <div class="row">
          ${select('cCountry', 'country', f.country, f.countries.map((t) => [t, t]), false, f.optional)}
          ${select('cIndustry', 'industry', f.industry, f.industries.map((t) => [t, t]), false, f.optional)}
        </div>
        <div class="row">
          ${select('cNeed', 'solution', f.solution, [...s.solutions.map((x) => [x.slug, x.short]), ['other', f.solutionOther]], false, f.optional)}
          ${select('cBudget', 'budget', f.budget.replace(/ \(.*\)$/, ''), f.budgets.map((t) => [t, t]), false, f.optional)}
        </div>
        <div class="field"><label for="cDesc">${f.desc}</label><textarea id="cDesc" name="message" required maxlength="3000" aria-describedby="hCDesc eCDesc" data-err="${esc(f.errDesc)}"></textarea><span class="fhelp" id="hCDesc">${f.descHint}</span><span class="ferr" id="eCDesc"></span></div>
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
        ${v.sections.map(([h, ps, list]) => `<h2>${h}</h2>${ps.map((p) => `<p>${fill(p)}</p>`).join('')}${list ? `<ul class="pg-dots">${list.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}`).join('\n        ')}
      </article>
    </div>
  </section>`;
  return page(s, path, { title: v.title, desc: v.desc, ld }, main, opts);
}
