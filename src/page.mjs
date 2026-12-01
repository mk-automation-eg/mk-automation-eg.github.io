// Renders index.html (English) and ar/index.html (Arabic) from one template,
// so both languages always have the same structure. Home text lives in src/copy/{en,ar}.mjs,
// text shared with the inner pages in src/copy/site.{en,ar}.mjs.
// src/app.js drives this page: keep the ids it uses (hero, scene, rig, waBtn, erpNew, services, demos,
// tabs, dpanel, dinfo, dstage, contact, askForm and its fields, mario, nav, menuBtn, lang).
import { readFileSync } from 'node:fs';
import { SITE, WA, MAIL, PHONE, FORM_KEY, MARIO_API, esc, waLink, href, icon, waSvg, sendSvg, head, header, footer, orgLd } from './layout.mjs';
import { indCard, projStory, faqBlock } from './pages.mjs';

const marioTpl = readFileSync('src/partials/mario.html', 'utf8');
const robot = (cls = '') => `<svg viewBox="12 0 96 78"${cls} aria-hidden="true"><line x1="60" y1="18" x2="60" y2="9" stroke="#0A9FD6" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="7" r="4.5" fill="#4CC7EE"/><rect x="14" y="37" width="9" height="20" rx="4.5" fill="#0A9FD6"/><rect x="97" y="37" width="9" height="20" rx="4.5" fill="#0A9FD6"/><rect x="21" y="17" width="78" height="58" rx="27" fill="#EEF4F9"/><rect x="30" y="28" width="60" height="34" rx="17" fill="#0A2540"/><path d="M38 36q10-6 26-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".18"/><g><g><rect x="45" y="38" width="8" height="14" rx="4" fill="#5FD4F5"/><rect x="67" y="38" width="8" height="14" rx="4" fill="#5FD4F5"/></g></g></svg>`;

function jsonLd(c, s, url) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...orgLd(s),
        contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: MAIL, telephone: '+' + WA, url: 'https://wa.me/' + WA, availableLanguage: ['Arabic', 'English'] },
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
    .replace('id="mario"', `id="mario"${MARIO_API ? ` data-api="${esc(MARIO_API)}"` : ''}`)
    .replace(/{{close}}/g, esc(c.m.close)).replace('{{mario}}', esc(c.m.mario))
    .replace('{{askAny}}', esc(c.m.askAny)).replace('{{send}}', esc(c.m.send)).replace('{{mic}}', esc(c.m.mic)).replace('{{ask}}', esc(c.m.ask));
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

  <section class="s-sec hp-prob" id="problem" aria-labelledby="prob-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.probKicker}</p>
        <h2 id="prob-h">${c.probH}</h2>
        <p>${c.probP}</p>
      </div>
      <ul class="hp-probs">${c.problems.map(([k, h, p, link, label]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p><a href="${href(s.lang, link)}">${label}${icon('arrow')}</a></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec alt" id="services" aria-labelledby="services-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.capKicker}</p>
        <h2 id="services-h">${c.capH}</h2>
        <p>${c.capP}</p>
      </div>
      <ul class="hp-pillars">${c.pillars.map(([k, h, p, link, label]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p><a href="${href(s.lang, link)}">${label}${icon('arrow')}</a></li>`).join('')}
      </ul>
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, '/solutions/')}">${c.capAll}</a></p>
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

  <section class="s-sec flag" id="flagship" aria-labelledby="flag-h">
    <div class="s-wrap flag-in">
      <div>
        <p class="s-kicker">${e.ai.kicker}</p>
        <h2 id="flag-h">${c.flagH}</h2>
        <p>${c.flagP}</p>
        <div class="s-cta"><a class="s-btn primary" href="${href(s.lang, e.ai.path)}">${e.ai.bandBtn}</a><a class="s-btn ghost" href="${href(s.lang, e.ai.path)}#live">${s.tryDemo}</a></div>
      </div>
      <div>
        <div class="flag-chat" aria-hidden="true">
          ${e.ai.demos[1].msgs.slice(0, 4).map(([who, ar]) => `<p class="${who}" lang="ar" dir="rtl">${esc(ar).replace(/\n/g, '<br>')}</p>`).join('')}
        </div>
        <p class="snote">${c.flagNote}</p>
      </div>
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

  <section class="s-sec alt" id="work" aria-labelledby="work-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.workKicker}</p>
        <h2 id="work-h">${c.workH}</h2>
        <p>${c.workP.replace('{n}', c.featured.length)}</p>
      </div>
      <div class="stories">${c.featured.map((id, i) => projStory(s, s.projects.find((p) => p.id === id), i)).join('')}
      </div>
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, '/projects/')}#live">${c.workAll}</a></p>
    </div>
  </section>

  <section class="s-sec" id="industries" aria-labelledby="ind-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.indKicker}</p>
        <h2 id="ind-h">${c.indH}</h2>
        <p>${c.indP}</p>
      </div>
      <ul class="ind-grid">${c.indFocus.map((id) => indCard(s, s.industries.find((d) => d.id === id))).join('')}
      </ul>
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, '/industries/')}">${c.indAll}</a></p>
    </div>
  </section>

  <section class="s-sec alt" id="why" aria-labelledby="why-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${s.whyKicker}</p>
        <h2 id="why-h">${s.whyH}</h2>
      </div>
      <ul class="why-grid six">${s.why.map(([k, h, p]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec tight" id="how" aria-labelledby="how-h">
    <div class="s-wrap">
      <div class="s-head">
        <p class="s-kicker">${c.howKicker}</p>
        <h2 id="how-h">${c.howH}</h2>
      </div>
      <ol class="hp-how">${c.how.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    </div>
  </section>

  <section class="s-sec alt tight" id="faq" aria-labelledby="faq-h">
    <div class="s-wrap hp-faq">
      <div class="s-head">
        <p class="s-kicker">${c.faqKicker}</p>
        <h2 id="faq-h">${c.faqH}</h2>
      </div>
      ${faqBlock(c.faq, false)}
    </div>
  </section>

  <section class="s-sec" id="contact" aria-labelledby="contact-h">
    <div class="s-wrap s-contact">
      <div>
        <div class="s-head">
          <p class="s-kicker">${c.cKicker}</p>
          <h2 id="contact-h">${c.cH}</h2>
          <p>${c.cP}</p>
        </div>
        <div class="s-cta hp-final">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}">${c.cBtn}</a>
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
        <div class="sr" aria-hidden="true"><label for="fHoney">Leave this empty</label><input type="text" name="botcheck" id="fHoney" tabindex="-1" autocomplete="off"></div>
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
