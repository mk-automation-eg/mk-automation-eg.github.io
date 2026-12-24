// Renders index.html (English) and ar/index.html (Arabic) from one template,
// so both languages always have the same structure. Home text lives in src/copy/{en,ar}.mjs,
// text shared with the inner pages in src/copy/site.{en,ar}.mjs.
// src/app drives this page: keep the ids it uses (hero, services, demos,
// tabs, dpanel, dinfo, dstage, contact, mario, nav, menuBtn, lang). The home page has no form; it leads to /contact/.
import { SITE, WA, MAIL, PHONE, esc, waLink, href, icon, waSvg, head, header, footer, orgLd } from './layout.mjs';
import { projStory, faqBlock } from './pages.mjs';
import { mario } from './mario.mjs';
import trust from './copy/trust.mjs';

for (const x of [...trust.quotes, ...trust.logos]) if (!/^\d{4}-\d{2}-\d{2}$/.test(x.approved || '')) throw new Error('src/copy/trust.mjs: every quote and logo needs the date the client approved it');
// approved client quotes and logos under the case studies; nothing at all until there are some
const trustBlock = (s) => (trust.quotes.length || trust.logos.length ? `
      <div class="hp-trust">${trust.logos.length ? `
        <ul class="hp-logos" aria-label="${esc(s.lang === 'ar' ? 'عملاء' : 'Clients')}">${trust.logos.map((l) => `<li><img src="${esc(l.src)}" alt="${esc(l.name)}" height="40" loading="lazy"></li>`).join('')}</ul>` : ''}${trust.quotes.map((q) => `
        <figure class="hp-quote"><blockquote><p>${esc(q.text[s.lang])}</p></blockquote><figcaption><b>${esc(q.name)}</b>, ${esc(q.role[s.lang])}</figcaption></figure>`).join('')}
      </div>` : '');


// one employee's month in the payroll system's own screens. Three radio buttons, so it needs no script;
// it opens on the payslip, where every deduction has its article of the law beside it
const salaryStory = (c) => `<div class="hw" id="scene" role="group" aria-label="${esc(c.story.label)}">
        ${c.story.steps.map(([key], i) => `<input class="hw-r" type="radio" name="hw" id="hw-${key}"${i === 1 ? ' checked' : ''}>`).join('')}
        <div class="hw-tabs">${c.story.steps.map(([key, tab]) => `<label for="hw-${key}">${tab}</label>`).join('')}</div>
        ${c.story.steps.map(([key, , words, alt], i) => `<figure class="hw-p">
          <picture><source media="(max-width: 640px)" srcset="/img/shots/hero-${key}-${c.lang}-m.webp" width="900" height="990"><img src="/img/shots/hero-${key}-${c.lang}.webp" width="1496" height="1020" ${i === 1 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="${esc(alt)}"></picture>
          <figcaption>${words}</figcaption>
        </figure>`).join('')}
        <p class="hw-n"><a href="#demos">${c.story.go}${icon('arrow')}</a><span>${c.sample}</span></p>
      </div>`;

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

  return `${head(s, { path: '/', title: c.title, desc: c.desc, ld: jsonLd(c, s, url), inlineScript, cspHash, og: c.og })}
<body class="home">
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
          <a class="s-btn ghost" id="heroWa" href="${waLink(s.waHello)}" target="_blank" rel="noopener">${waSvg}${s.waTalk}</a>
        </div>
      </div>
      ${salaryStory(c)}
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
          <div class="dbar" id="dbar"></div>
          <div class="dhood" id="dhood"></div>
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

${mario(s)}<script src="/app.js?v=00000000" defer></script>
</body>
</html>
`;
}
