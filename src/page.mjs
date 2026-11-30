// Renders index.html (English) and ar/index.html (Arabic) from one template,
// so both languages always have the same structure. Home text lives in src/copy/{en,ar}.mjs,
// text shared with the inner pages in src/copy/site.{en,ar}.mjs.
// src/app.js drives this page: keep the ids it uses (hero, scene, rig, waBtn, erpNew, services, demos,
// tabs, dpanel, dinfo, dstage, process, contact, askForm and its fields, mario, nav, menuBtn, lang).
import { readFileSync } from 'node:fs';
import { SITE, WA, MAIL, PHONE, FORM_KEY, esc, waLink, href, icon, waSvg, sendSvg, head, header, footer, orgLd } from './layout.mjs';
import { solCard, indCard, projStory, archDiagram } from './pages.mjs';
import { art } from './art.mjs';
import { odooUsersBand, pkgCards, toolsBand } from './extra.mjs';

const marioTpl = readFileSync('src/partials/mario.html', 'utf8');
const robot = (cls = '') => `<svg viewBox="0 0 64 64"${cls} aria-hidden="true"><line x1="32" y1="4" x2="32" y2="13" stroke="#0A2540" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="4.5" fill="#4CC7EE"/><rect x="4" y="27" width="6" height="12" rx="3" fill="#0A9FD6"/><rect x="54" y="27" width="6" height="12" rx="3" fill="#0A9FD6"/><rect x="9" y="13" width="46" height="40" rx="15" fill="#0A2540"/><rect x="14" y="19" width="36" height="27" rx="11" fill="#103A5C"/><rect x="20.5" y="26" width="7" height="10" rx="3.5" fill="#5FD4F5"/><rect x="36.5" y="26" width="7" height="10" rx="3.5" fill="#5FD4F5"/><path d="M27 40.5q5 3 10 0" stroke="#5FD4F5" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;

function jsonLd(c, s, url) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...orgLd(s),
        contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: MAIL, telephone: '+' + WA, url: 'https://wa.me/' + WA, availableLanguage: ['Arabic', 'English'] },
        knowsAbout: ['Custom software development', 'Odoo', 'ERP', 'HR and payroll', 'AI agents', 'WhatsApp Business API', 'Retrieval-augmented generation', 'Business process automation', 'Business intelligence', 'System integration', 'Web applications', 'Mobile apps'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: c.ldCatalog,
          itemListElement: s.solutions.map((x) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: x.name, description: x.card, url: SITE + href(s.lang, '/solutions/' + x.slug + '/').slice(1) } })),
        },
      },
      { '@type': 'WebSite', '@id': SITE + '#website', url: SITE, name: 'MK Automation', inLanguage: ['en', 'ar'], publisher: { '@id': SITE + '#business' } },
      {
        '@type': 'WebPage', '@id': url + '#webpage', url, name: c.title, inLanguage: c.lang,
        isPartOf: { '@id': SITE + '#website' }, about: { '@id': SITE + '#business' }, description: c.desc,
        primaryImageOfPage: { '@type': 'ImageObject', url: SITE + c.og, width: 1200, height: 630 },
      },
    ],
  };
}

export function renderPage(c, s, e, { inlineScript, cspHash }) {
  const ar = c.lang === 'ar';
  const url = ar ? SITE + 'ar/' : SITE;
  const mario = marioTpl
    .replace(/{{close}}/g, esc(c.m.close)).replace('{{mario}}', esc(c.m.mario))
    .replace('{{askAny}}', esc(c.m.askAny)).replace('{{send}}', esc(c.m.send)).replace('{{ask}}', esc(c.m.ask));
  const featured = c.featured.map((id) => s.projects.find((p) => p.id === id));

  return `${head(s, { path: '/', title: c.title, desc: c.desc, ld: jsonLd(c, s, url), inlineScript, cspHash, og: c.og })}
<body>
${header(s, '/')}

<main id="main" tabindex="-1">
  <span id="top"></span>
  <section class="s-hero" id="hero">
    <div class="s-wrap">
      <div>
        <p class="s-eyebrow"><i></i>${c.eyebrow}</p>
        <h1>${c.h1}</h1>
        <p class="s-lead">${c.lead}</p>
        <div class="s-cta">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}">${s.ctaPrimary}</a>
          <a class="s-btn ghost" href="${href(s.lang, '/projects/')}">${s.ctaSecondary}</a>
        </div>
        <p class="s-trustline">${c.trustLine}</p>
        <p class="s-alt">${c.orWa} <a id="heroWa" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a></p>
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
          <div class="dash" aria-hidden="true">
            <div class="dash-h"><b>${c.mock.dash}</b><span class="dash-live"></span></div>
            <div class="dash-k">${c.mock.dashK.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
            <div class="dash-flow">${c.mock.flow.map((x) => `<span>${x}</span>`).join('<i></i>')}</div>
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
      <p class="s-trust">${c.trust}</p>
    </div>
  </section>

  <section class="s-sec alt" id="finder" aria-labelledby="finder-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.finderKicker}</p>
        <h2 id="finder-h">${c.finderH}</h2>
        <p>${c.finderP}</p>
      </div>
      <div class="finder">
        <div class="finder-opts" role="group" aria-label="${esc(c.finderH)}">
          ${c.finder.map(([k, h], i) => `<button type="button" class="fo" data-fp="fp-${i}" aria-controls="fp-${i}" aria-pressed="${i === 0}"><span class="s-ico">${icon(k)}</span>${h}</button>`).join('')}
        </div>
        <div class="finder-panels" aria-live="polite">
          ${c.finder.map(([k, h, p, sols, pj], i) => { const q = s.projects.find((x) => x.id === pj); return `<section class="fp${i === 0 ? ' on' : ''}" id="fp-${i}" aria-label="${esc(h)}">
            <h3>${h}</h3><p>${p}</p>
            <h4>${c.finderStart}</h4>
            <ul class="fp-sols">${sols.map((x) => { const y = s.solutions.find((z) => z.slug === x); return `<li><a href="${href(s.lang, '/solutions/' + x + '/')}"><span class="s-ico">${icon(y.icon)}</span><span><b>${y.name}</b><small>${y.outcome}</small></span></a></li>`; }).join('')}</ul>
            <p class="fp-case">${c.finderSee}: <a href="${href(s.lang, '/projects/' + pj + '/')}">${q.name}</a></p>
          </section>`; }).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="s-sec flag" id="flagship" aria-labelledby="flag-h">
    <div class="s-wrap flag-in">
      <div>
        <p class="s-kicker">${e.ai.kicker}</p>
        <h2 id="flag-h">${e.ai.bandH}</h2>
        <p>${e.ai.bandP}</p>
        <div class="s-cta"><a class="s-btn primary" href="${href(s.lang, e.ai.path)}">${e.ai.bandBtn}</a><a class="s-btn ghost" href="${href(s.lang, e.ai.path)}#live">${s.tryDemo}</a></div>
      </div>
      <div class="flag-chat" aria-hidden="true">
        ${e.ai.demos[1].msgs.slice(0, 4).map(([who, ar]) => `<p class="${who}" lang="ar" dir="rtl">${esc(ar).replace(/\n/g, '<br>')}</p>`).join('')}
      </div>
    </div>
  </section>

  <section class="s-sec hp-prob" id="problem" aria-labelledby="prob-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.probKicker}</p>
        <h2 id="prob-h">${c.probH}</h2>
        <p>${c.probP}</p>
      </div>
      <ol class="hp-probs">${c.problems.map(([k, h, p]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="s-sec alt" id="approach" aria-labelledby="ap-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.apKicker}</p>
        <h2 id="ap-h">${c.apH}</h2>
        <p>${c.apP}</p>
      </div>
      <ul class="hp-pillars">${c.pillars.map(([k, h, p, link, label]) => `<li><div class="pg-art">${art(k)}</div><h3>${h}</h3><p>${p}</p><a href="${href(s.lang, link)}">${label}${icon('arrow')}</a></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec" id="services" aria-labelledby="services-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.capKicker}</p>
        <h2 id="services-h">${c.capH}</h2>
        <p>${c.capP}</p>
      </div>
      <ul class="pg-grid">${s.solutions.map((x) => solCard(s, x)).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec odoo-band" id="odoo" aria-labelledby="odoo-h">
    <div class="s-wrap odoo">
      <div>
        <p class="s-kicker">${c.odooKicker}</p>
        <h2 id="odoo-h">${c.odooH}</h2>
        <p class="odoo-p">${c.odooP}</p>
        <p class="odoo-note">${c.odooNote}</p>
        <div class="s-cta"><a class="s-btn primary" href="${href(s.lang, '/contact/')}?need=erp-odoo">${c.odooCta}</a><a class="s-btn ghost" href="${href(s.lang, '/solutions/erp-odoo/')}">${s.solutions.find((x) => x.slug === 'erp-odoo').name}</a></div>
      </div>
      <table class="odoo-t">
        <thead><tr>${c.odooCols.map((x, i) => i ? `<th scope="col"${i === 2 ? ' class="us"' : ''}>${x}</th>` : '<td></td>').join('')}</tr></thead>
        <tbody>${c.odooRows.map(([k, a, b]) => `<tr><th scope="row">${k}</th><td data-label="${esc(c.odooCols[1])}">${a}</td><td class="us" data-label="${esc(c.odooCols[2])}">${b}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </section>

${odooUsersBand(s, e, true)}

  <section class="s-sec" id="industries" aria-labelledby="ind-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.indKicker}</p>
        <h2 id="ind-h">${c.indH}</h2>
        <p>${c.indP}</p>
      </div>
      <ul class="ind-grid">${s.industries.map((d) => indCard(s, d)).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec" id="work" aria-labelledby="work-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.workKicker}</p>
        <h2 id="work-h">${c.workH}</h2>
        <p>${c.workP}</p>
      </div>
      <div class="stories">${c.featured.map((id, i) => projStory(s, s.projects.find((p) => p.id === id), i)).join('')}
      </div>
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, '/projects/')}">${c.workAll}</a></p>
    </div>
  </section>

  <section class="s-sec alt" id="evidence" aria-labelledby="ev-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${s.evKicker}</p>
        <h2 id="ev-h">${s.evH}</h2>
        <p>${s.evP}</p>
      </div>
      <ul class="ev-list">${s.ev.map((e) => `<li><span class="s-ico">${icon(e.k)}</span><h3>${e.h}</h3><p>${e.p}</p>${e.link ? `<a href="${e.link[0]}" target="_blank" rel="noopener">${e.link[1]}${icon('arrow')}</a>` : ''}</li>`).join('')}</ul>
      <h3 class="ev-archh">${s.evArch}</h3>
      ${archDiagram(s.projects.find((p) => p.id === 'retail-erp').arch)}
    </div>
  </section>

  <section class="s-sec" id="demos" aria-labelledby="demos-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.demoKicker}</p>
        <h2 id="demos-h">${c.demoH}</h2>
        <p>${c.demoP}</p>
      </div>
      <ul class="hp-demos">${c.demoFeatured.map(([k, h, p]) => `<li><a href="#demos" data-demo="${k}"><small>${c.demoTag}</small><b>${h}</b><span>${p}</span><em>${c.demoOpen}${icon('arrow')}</em></a></li>`).join('')}
      </ul>
      <h3 class="hp-labh">${c.labH}</h3>
      <div class="lab">
        <div class="tabs" id="tabs"></div>
        <div class="dpanel" id="dpanel" role="tabpanel">
          <div class="dinfo" id="dinfo"></div>
          <div class="dstage" id="dstage"></div>
        </div>
      </div>
      <div class="s-labcta">
        <p>${c.labCta}</p>
        <a class="s-btn ghost" id="labWa" href="${href(s.lang, '/contact/')}">${c.labBtn}</a>
      </div>
    </div>
  </section>

  <section class="s-sec alt" id="team" aria-labelledby="team-h">
    <div class="s-wrap team">
      <div class="team-card">
        <span class="team-mark" aria-hidden="true">MK</span>
        <h3>${s.teamName}</h3>
        <p class="team-role">${s.teamRole}</p>
        <p>${s.teamCred}</p>
      </div>
      <div>
        <div class="s-head tight">
          <p class="s-kicker">${s.teamKicker}</p>
          <h2 id="team-h">${s.teamH}</h2>
          <p>${s.teamP}</p>
        </div>
        <ol class="team-roles">${s.teamRoles.map(([h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('')}</ol>
      </div>
    </div>
  </section>

  <section class="s-sec" id="why" aria-labelledby="why-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${s.whyKicker}</p>
        <h2 id="why-h">${s.whyH}</h2>
      </div>
      <ul class="why-grid six">${s.why.map(([k, h, p]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec alt" id="packages" aria-labelledby="pkg-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${e.pr.short}</p>
        <h2 id="pkg-h">${e.pr.pkgH}</h2>
        <p>${e.pr.pkgP}</p>
      </div>
      ${pkgCards(s, e)}
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, e.pr.path)}">${e.pr.h1}</a></p>
    </div>
  </section>

  <section class="s-sec" id="process" aria-labelledby="process-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${s.procKicker}</p>
        <h2 id="process-h">${s.procH}</h2>
        <p>${s.procP}</p>
      </div>
      <ol class="s-steps pg-steps six">
        ${s.process.map(([h, p, g]) => `<li><h3>${h}</h3><p>${p}</p><p class="st-get">${g}</p></li>`).join('')}
      </ol>
    </div>
  </section>

${toolsBand(s, e)}

  <section class="s-sec" id="contact" aria-labelledby="contact-h">
    <div class="s-wrap s-contact">
      <div>
        <div class="s-head">
          <p class="s-kicker">${c.cKicker}</p>
          <h2 id="contact-h">${c.cH}</h2>
          <p>${c.cP}</p>
        </div>
        <div class="s-cta hp-final">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}">${s.ctaStart}</a>
          <a class="s-btn ghost" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a>
        </div>
        <ul class="s-reach">
          <li><a href="${waLink(s.waHello)}" target="_blank" rel="noopener"><span class="ri wa">${waSvg}</span><span><b>${s.waTalk}</b><small><bdi dir="ltr">${PHONE}</bdi></small></span></a></li>
          <li><a href="mailto:${MAIL}"><span class="ri">${icon('mail')}</span><span><b>${c.mailUs}</b><small><bdi dir="ltr">${MAIL}</bdi></small></span></a></li>
          <li><a href="${href(s.lang, '/contact/')}"><span class="ri">${icon('case')}</span><span><b>${c.fullBrief}</b><small>${c.fullBriefP}</small></span></a></li>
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
        <p class="fhelp">${s.form.privacy} <a href="${href(s.lang, '/privacy/')}">${s.privacyLink}</a></p>
        <div class="sendrow">
          <button class="btn primary" id="send" type="submit">${sendSvg}<span id="sendL">${c.f.send}</span></button>
          <a class="btn wa" id="sendWa" href="https://wa.me/${WA}" target="_blank" rel="noopener">${waSvg}<span>${s.waTalk}</span></a>
        </div>
        <p class="small"><span>${c.f.small}</span> <a href="mailto:${MAIL}" id="mailTxt">${MAIL}</a><button type="button" class="copy" id="copyMail">${c.f.copy}</button></p>
      </form>
    </div>
  </section>
</main>

${footer(s, '/')}

${mario}<script src="/app.js?v=00000000" defer></script>
</body>
</html>
`;
}
