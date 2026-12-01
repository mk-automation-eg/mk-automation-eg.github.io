# Company-centric transformation: scorecard (1 December 2026)

Scored after the work on branch `company-centric-website-transformation`. Scores are out of 10 and are not
inflated: each one names the evidence and what still holds it back.

## Measured checks (local build, before publishing)

| Check | Result |
|---|---|
| Smoke test (all 92 pages, EN and AR, 320 px and 1366 px, demos, tools, both forms) | Passed |
| Accessibility, axe WCAG 2.1 AA and best practice, 90 pages, desktop light and phone dark | 0 issues |
| Sideways scroll at 360 px and 390 px, 90 pages | None |
| Internal links | 4,741 checked, none broken |
| Owner rules scan (dashes, "not X but Y", hype, client names and other confidential details, keys) | All clear |
| Lighthouse mobile, performance / accessibility / best practices / SEO | Home EN 98/100/100/100, home AR 90/100/100/100, About 98, About AR 97, Contact 96, ERP page 100 |

## Scores

| # | Area | Score | Evidence | What holds it back |
|---|---|---|---|---|
| 1 | Brand positioning | 8.5 | One positioning line used on home and About; ERP + AI + automation + custom engineering is the clear offer; primary customers named. | No outside proof yet (testimonials, company LinkedIn). |
| 2 | Brand identity | 8 | Same logo, colours, type and tone on all 92 pages; brand name complete everywhere. | Visuals are illustrations, not real product screens. |
| 3 | Homepage experience | 8 | 18 sections cut to 10; hero says what, who, value and next step; problems link to solutions. | The demo lab makes the phone page long. |
| 4 | Arabic copywriting | 8 | Rewritten in Egyptian business Arabic with the owner's examples; titles and articles in simple standard Arabic for search. | Not yet read by a native Egyptian reviewer; a few loanwords to confirm. |
| 5 | English copywriting | 8.5 | Shorter, business-first, no hype, rules scan clean. | Some service pages remain long. |
| 6 | User experience | 8 | Clear paths: problem to solution to case study to contact; shorter contact form. | No search on the site; HR buyers must find HR inside the ERP page. |
| 7 | User interface | 7.5 | Consistent components, strong contrast, no overflow. | No authentic screenshots; some sections still card-heavy. |
| 8 | Business value communication | 8.5 | Problems in business language; "At a glance" tables on every service page. | Few measured client outcomes to show. |
| 9 | Buyer persona coverage | 7.5 | Owners, operations, finance, IT and sales each have a page and CTA that fits. | No HR-specific page; persona routing is implicit. |
| 10 | Company credibility | 7 | Honest classification, measured numbers, open-source evidence, engineering section. | Personal Gmail address, no testimonials, no company profiles elsewhere. |
| 11 | Company-centric positioning | 8 | Company is the subject on home and About; the founder appears as leadership and as the honest attribution of past projects. | Most evidence still traces back to one person, which is the truth today. |
| 12 | Portfolio quality | 7.5 | 9 case studies with challenge, previous workflow, solution, features, integrations, architecture, technologies, status. | Illustrations instead of screenshots; outcomes are mostly counts. |
| 13 | Service presentation | 8.5 | Every service page answers who, problem, deliverables, how, features, integrations, examples, FAQ, related, CTA. | Long pages on phones. |
| 14 | Conversion optimisation | 8 | One primary CTA everywhere ("Tell us about your project"), contextual CTAs per service, WhatsApp. | No analytics yet to measure (GoatCounter is off). |
| 15 | Lead generation | 8 | Short form with optional details, validation, states, privacy note, spam protection; real delivery verified on 30 November. | Delivery after this change was tested with a mocked endpoint only. |
| 16 | Mobile experience | 8 | No overflow at 320 to 390 px; buttons and forms sized for thumbs. | Home page is long on phones. |
| 17 | SEO | 9 | Lighthouse SEO 100 on all tested pages; canonical, hreflang, sitemap, structured data validated in the build. | Rankings depend on time and external links. |
| 18 | GEO | 8 | llms.txt, entity data, answer-first pages, articles with sources, search crawlers allowed. | No external profiles or citations yet. |
| 19 | Accessibility | 9 | axe 0 issues on 90 pages in two modes; Lighthouse 100; reduced motion respected; visible focus. | Not tested with a screen reader by a person. |
| 20 | Technical reliability | 9 | Build guards for missing values, metrics and structured data; CI checks; spam protection tested. | Arabic home performance is 90, at the edge of the target, because Arabic text layout is heavy. |

## What would move the scores most

1. Real screenshots of delivered systems (with client data blurred) for case studies and the hero.
2. Two or three genuine client testimonials, with permission.
3. A business email address and a company LinkedIn page.
4. A native Egyptian review of the Arabic copy.
5. Turning on GoatCounter to measure which pages lead to inquiries.
