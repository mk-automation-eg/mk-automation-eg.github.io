# Company-centric transformation: audit and plan (December 2026)

Audit of the site at commit 5f99897 against the "Complete Brand, Marketing, UX, Content & Conversion
Transformation" brief. Severity: Critical blocks the main task or breaks trust; High hurts conversion or
positioning; Medium makes the site weaker; Low is polish.

## Findings

| # | Area | Finding | Severity | Action |
|---|---|---|---|---|
| 1 | Positioning | The home page hero stats and trust line were about the founder ("ERP systems delivered by our founder", "Founder-led delivery"). The company read like a personal portfolio. | High | Home stats now describe the company's verifiable work (case studies in production, live demos, Odoo versions, tests across portfolio projects). The founder appears once on the home page, as the honest attribution of the client projects. |
| 2 | Homepage | 18 sections with repeated ideas: problem finder and problem list, approach pillars and a seven-card services grid, evidence, team, why, packages, process and tools all on one page. | High | Cut to 10 sections: hero, problems, four solution areas, the Odoo Community advantage, the AI + ERP flagship, live demos, three case studies, four focus industries, why us, contact. Evidence and process moved to About; packages and tools stay on their own pages. |
| 3 | Arabic | Arabic was formal standard Arabic, often a close translation of the English ("ناقش مشروعك", "ما الذي ترغب في تحسينه"). | High | Rewritten in Egyptian business Arabic for marketing pages, with simplified standard Arabic for titles, meta descriptions, the privacy policy and articles (search terms and citability). |
| 4 | About | Built around the founder card; said "we are a small team", which the owner chose not to state. | High | New order: who we are, our story, what we build, how we understand your business, engineering approach, how we work (process), leadership, vision, contact. No team-size claims. |
| 5 | Attribution | "Our founder led..." repeated in FAQs, industry pages, why items and evidence. | Medium | Kept where attribution is needed for honesty (projects page intro, story, leadership); elsewhere reworded to "one example in our portfolio". |
| 6 | Navigation | Order Solutions, Industries, Work, Pricing, Insights, About; primary CTA "Discuss your project". | Medium | Order follows the brief (About before Insights and Pricing); CTA "Tell us about your project" / "احكي لنا عن مشروعك"; secondary "See our work" / "شوف شغلنا". |
| 7 | Contact | The project form showed nine fields at once. | Medium | Name, email, company, phone, need and description first; country, industry, budget and timeline under "More details (optional)". Spam protection, validation, loading and success states already in place. |
| 8 | Mario links | Two Mario chat buttons pointed at sections that no longer exist (#process) or never existed (#solutions). | Medium | They now open /about/#process and the ERP page. |
| 9 | Metrics | A new "client case studies in production" figure was needed. | Low | Added `liveCases` to `src/copy/metrics.mjs`; the build now fails if it differs from the number of projects marked live. |
| 10 | Process | "A team that stays available" implied a team. | Low | "Support after launch". |

Checked and already in place (no change needed): service pages answer who it is for, the problem, what you
receive, how it works, features, integrations, examples, FAQ, related services and a contextual CTA (the "At
a glance" table plus the page sections); pricing explains cost drivers, hosting, maintenance, AI model usage,
WhatsApp fees and third-party licences without inventing prices; projects are classified as in production,
open source or prototype; spam protection on both forms; robots, sitemap, hreflang, canonical and JSON-LD.

## Brand and content strategy

- **Positioning:** "We understand how businesses work, find what slows them down, and build the systems that
  help them run better." ERP + AI + business automation + custom engineering, for growing businesses with
  real operational complexity in Egypt, then the Gulf.
- **Primary customers:** multi-branch retail and supermarkets, manufacturing, distribution, growing
  companies, hospitality and services. Smaller businesses and startups are welcome but not the headline.
- **Voice:** English clear, practical, technically credible. Arabic: Egyptian business Arabic, short
  sentences, recognisable technical terms, no slang-heavy or government phrasing.
- **Personas served:** owner/CEO (home, problems, case studies), operations (ERP, automation, industries),
  finance (ERP, BI, pricing), HR (ERP page HR and payroll content, HR demo), IT (About engineering approach,
  case study architecture, open-source evidence), sales and service (AI agents, WhatsApp demos). Served
  through existing pages and contextual CTAs, not separate persona pages.
- **Progressive disclosure:** business value on the home page, solution details on service pages, technical
  evidence on case studies and the About engineering section.

## Not done, and why

- Real product screenshots, client testimonials and a business email address need the owner.
- A separate demos page was not created: the demo lab stays on the home page because it is the strongest
  proof and moving it would need a rewrite of the demo engine.
- Persona-specific landing pages were not created, as the brief asks.
