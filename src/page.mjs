// Renders index.html (English) and ar/index.html (Arabic) from one template,
// so both languages always have the same structure. Home text lives in src/copy/{en,ar}.mjs,
// text shared with the inner pages in src/copy/site.{en,ar}.mjs.
// src/app.js drives this page: keep the ids it uses (hero, scene, rig, waBtn, erpNew, services, demos,
// tabs, dpanel, dinfo, dstage, contact, mario, nav, menuBtn, lang). The home page has no form; it leads to /contact/.
import { readFileSync } from 'node:fs';
import { SITE, WA, MAIL, PHONE, MARIO_API, FORM_KEY, esc, waLink, href, icon, waSvg, head, header, footer, orgLd } from './layout.mjs';
import { projStory, faqBlock } from './pages.mjs';
import trust from './copy/trust.mjs';

for (const x of [...trust.quotes, ...trust.logos]) if (!/^\d{4}-\d{2}-\d{2}$/.test(x.approved || '')) throw new Error('src/copy/trust.mjs: every quote and logo needs the date the client approved it');
// approved client quotes and logos under the case studies; nothing at all until there are some
const trustBlock = (s) => (trust.quotes.length || trust.logos.length ? `
      <div class="hp-trust">${trust.logos.length ? `
        <ul class="hp-logos" aria-label="${esc(s.lang === 'ar' ? 'عملاء' : 'Clients')}">${trust.logos.map((l) => `<li><img src="${esc(l.src)}" alt="${esc(l.name)}" height="40" loading="lazy"></li>`).join('')}</ul>` : ''}${trust.quotes.map((q) => `
        <figure class="hp-quote"><blockquote><p>${esc(q.text[s.lang])}</p></blockquote><figcaption><b>${esc(q.name)}</b>, ${esc(q.role[s.lang])}</figcaption></figure>`).join('')}
      </div>` : '');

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
    .replace('id="mario"', `id="mario"${MARIO_API ? ` data-api="${esc(MARIO_API)}" data-form="${esc(FORM_KEY)}"` : ''}`)
    .replace(/{{close}}/g, esc(c.m.close)).replace('{{mario}}', esc(c.m.mario))
    .replace('{{askAny}}', esc(c.m.askAny)).replace('{{send}}', esc(c.m.send)).replace('{{mic}}', esc(c.m.mic)).replace('{{ask}}', esc(c.m.ask))
    .replace('{{aiNote}}', esc(c.m.aiNote)).replace('{{aiNoteLink}}', esc(c.m.aiNoteLink)).replace('{{privacyHref}}', ar ? '/ar/privacy/' : '/privacy/')
    .replace('{{log}}', esc(c.m.log)).replace('{{recCancel}}', esc(c.m.recCancel)).replace('{{recSend}}', esc(c.m.recSend)).replace('{{email}}', esc(c.m.email)).replace('{{mail}}', MAIL)
    .replace('{{waHref}}', esc(waLink(s.waHello))).replace('{{waShort}}', esc(s.waShort)).replace('{{contactHref}}', href(s.lang, '/contact/')).replace('{{ctaPrimary}}', esc(s.ctaPrimary));
  const featured = c.featured.map((id) => s.projects.find((p) => p.id === id));

  return `${head(s, { path: '/', title: c.title, desc: c.desc, ld: jsonLd(c, s, url), inlineScript, cspHash, og: c.og })}
<body>
${header(s, '/')}

<main id="main" tabindex="-1">
  <span id="top"></span>
  <section class="s-hero" id="hero">
    <div class="s-wrap">
      <div>
        <h1>${c.h1}</h1>
        <p class="s-lead">${c.lead}</p>
        <div class="s-cta">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}">${s.ctaPrimary}</a>
          <a class="s-btn ghost" href="${href(s.lang, '/projects/')}">${s.ctaSecondary}</a>
        </div>
        <p class="s-alt">${c.orWa} <a id="heroWa" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a></p>
      </div>
      <div class="scene" id="scene" data-sample>
        <div class="rig" id="rig">
          <div class="erp" aria-hidden="true">
            <div class="erp-bar"><svg class="erp-apps" viewBox="0 0 14 14"><path d="M1 1h3v3H1zM5.5 1h3v3h-3zM10 1h3v3h-3zM1 5.5h3v3H1zM5.5 5.5h3v3h-3zM10 5.5h3v3h-3zM1 10h3v3H1zM5.5 10h3v3h-3zM10 10h3v3h-3z"/></svg><b>${c.mock.app}</b>${c.mock.menu.map((m) => `<span>${m}</span>`).join('')}</div>
            <div class="erp-cp">${c.mock.crumb}</div>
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
            <div class="dash-k">${c.mock.dashK.map(([k, v], i) => `<div${i ? '' : ' class="lead"'}><small>${k}</small><b>${v}</b></div>`).join('')}</div>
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
      <ul class="s-stats">
        ${c.stats.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="s-sec" id="services" aria-labelledby="services-h">
    <div class="s-wrap">
      <div class="s-head">
        <h2 id="services-h">${c.probH}</h2>
      </div>
      <ul class="hp-probs">${c.problems.map(([k, h, p, link, label]) => `<li><span class="s-ico">${icon(k)}</span><h3>${h}</h3><p>${p}</p><a href="${href(s.lang, link)}">${label}${icon('arrow')}</a></li>`).join('')}
      </ul>
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, '/solutions/')}">${c.capAll}</a></p>
    </div>
  </section>

  <section class="s-sec alt" id="demos" aria-labelledby="demos-h">
    <div class="s-wrap">
      <div class="s-head">
        <h2 id="demos-h">${c.demoH}</h2>
        <p>${c.demoP}</p>
      </div>
      <div class="lab">
        <div class="tabs" id="tabs"></div>
        <div class="dpanel" id="dpanel" role="tabpanel">
          <div class="dinfo" id="dinfo"></div>
          <div class="dstage" id="dstage"></div>
        </div>
        <noscript><p class="lab-nojs">${c.labNoJs}</p></noscript>
      </div>
      <div class="s-labcta">
        <p>${c.labCta}</p>
        <a class="s-btn ghost" id="labWa" href="${href(s.lang, '/contact/')}">${c.labBtn}</a>
      </div>
    </div>
  </section>

  <section class="s-sec" id="work" aria-labelledby="work-h">
    <div class="s-wrap">
      <div class="s-head">
        <h2 id="work-h">${c.workH}</h2>
        <p>${c.workP.replace('{n}', c.featured.length)}</p>
      </div>
      <div class="stories">${c.featured.map((id, i) => projStory(s, s.projects.find((p) => p.id === id), i, true)).join('')}
      </div>${trustBlock(s)}
      <p class="pg-all"><a class="s-btn ghost" href="${href(s.lang, '/projects/')}#live">${c.workAll}</a></p>
    </div>
  </section>

  <section class="s-sec alt odoo-band" id="odoo" aria-labelledby="odoo-h">
    <div class="s-wrap odoo">
      <div>
        <h2 id="odoo-h">${c.odooH}</h2>
        <p class="odoo-p">${c.odooP}</p>
        <div class="s-cta"><a class="s-btn primary" href="${href(s.lang, '/contact/')}?need=erp-odoo">${c.odooCta}</a><a class="s-btn ghost" href="${href(s.lang, '/solutions/erp-odoo/')}">${s.solutions.find((x) => x.slug === 'erp-odoo').name}</a></div>
      </div>
      <table class="odoo-t">
        <thead><tr>${c.odooCols.map((x, i) => i ? `<th scope="col"${i === 2 ? ' class="us"' : ''}>${x}</th>` : '<td></td>').join('')}</tr></thead>
        <tbody>${c.odooRows.map(([k, a, b]) => `<tr><th scope="row">${k}</th><td data-label="${esc(c.odooCols[1])}">${a}</td><td class="us" data-label="${esc(c.odooCols[2])}">${b}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </section>

  <section class="s-sec tight" id="faq" aria-labelledby="faq-h">
    <div class="s-wrap hp-faq">
      <div class="s-head">
        <h2 id="faq-h">${c.faqH}</h2>
      </div>
      ${faqBlock(c.faq, false)}
    </div>
  </section>

  <section class="s-sec alt" id="contact" aria-labelledby="contact-h">
    <div class="s-wrap s-contact">
      <div>
        <div class="s-head">
          <h2 id="contact-h">${c.cH}</h2>
          <p>${c.cP}</p>
        </div>
        <div class="s-cta hp-final">
          <a class="s-btn primary" href="${href(s.lang, '/contact/')}">${c.cBtn}</a>
          <a class="s-btn ghost" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a>
        </div>
      </div>
      <ul class="s-reach">
        <li><a href="${waLink(s.waHello)}" target="_blank" rel="noopener"><span class="ri wa">${waSvg}</span><span><b>${s.waTalk}</b><small><bdi dir="ltr">${PHONE}</bdi></small></span></a></li>
        <li><a href="mailto:${MAIL}"><span class="ri">${icon('mail')}</span><span><b>${c.mailUs}</b><small><bdi dir="ltr">${MAIL}</bdi></small></span></a></li>
        <li><a href="${href(s.lang, '/contact/')}"><span class="ri">${icon('case')}</span><span><b>${c.fullBrief}</b><small>${c.fullBriefP}</small></span></a></li>
      </ul>
    </div>
  </section>

</main>

${footer(s, '/')}

${mario}<script src="/app.js?v=00000000" defer></script>
</body>
</html>
`;
}
