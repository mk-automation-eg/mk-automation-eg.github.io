# MK Automation

Website of MK Automation: custom software solutions and business automation. Odoo ERP on Community,
Arabic AI agents connected to the ERP, automation, integration, dashboards, websites and apps.

Live at https://mk-automation-eg.github.io (English) and https://mk-automation-eg.github.io/ar/ (Arabic).

## Pages

Every page exists in English and in Arabic under `/ar/`, and the language switch leads to the same page.

| Path | Page |
|---|---|
| `/` | Home: hero, solution finder, AI + ERP flagship, problems, approach, capabilities, Odoo Community advantage, existing Odoo users, industries, featured case studies, engineering evidence, live demos, team, why us, packages, process, free tools, contact |
| `/solutions/` and `/solutions/<slug>/` | Seven services, each with its own problems, capabilities, delivery steps and FAQ |
| `/solutions/ai-agents-for-erp/` | Flagship: AI agents connected to the ERP, with two scripted Arabic demos and the security controls |
| `/industries/` and `/industries/<id>/` | Industries we have delivered in, then industries we can build for |
| `/projects/` and `/projects/<id>/` | Case studies (production and open source, with filters) and the list of live demos |
| `/egypt/` | ERP and AI for Egyptian businesses |
| `/pricing/` | Packages, what drives cost, separated cost items, engagement models, free 30-minute call |
| `/tools/erp-readiness/`, `/tools/roi-calculator/` | Free tools; both run in the browser and send nothing |
| `/insights/` and `/insights/<slug>/` | Articles |
| `/about/`, `/contact/`, `/privacy/`, `/websites/` | Company, project inquiry form, privacy policy, website examples |

Links like `/#demo-retail` open that demo on the home page. `/contact/?need=<solution slug>` preselects the solution.

## Working on the site

The published files are built from `src/`; do not edit them by hand.

- `src/copy/site.{en,ar}.mjs`: navigation, footer, solutions, industries, case studies, process, team, about, contact, privacy
- `src/copy/{en,ar}.mjs`: home page text
- `src/copy/extra.{en,ar}.mjs`: AI + ERP page, Odoo users, Egypt, pricing, tools, insights labels
- `src/copy/articles.{en,ar}.mjs`: articles
- `src/layout.mjs`: head, header, footer, icons, and the `GOATCOUNTER` analytics switch
- `src/page.mjs` (home), `src/pages.mjs` (services, industries, case studies, about, contact, privacy), `src/extra.mjs` (AI + ERP, Egypt, pricing, tools, insights), `src/websites.mjs`, `src/art.mjs` (illustrations)
- `src/app.js`: home page script (demos, Mario, quick form, solution finder); `src/web.js`: every other page (menu, project form, filters, AI demo, tools, click tracking)
- `src/css/`: styles; `pages.css` holds everything added in the redesigns

```bash
npm install
npm run build   # writes every page, app.js, web.js, style.css and sitemap.xml
npm test        # needs Playwright: every page in both languages at phone and desktop width, demos, tools, forms
```

GitHub Actions runs `npm run check` (published files match `src/`) and the tests on every push.

## Analytics

Off by default. To switch on cookie-free counts, create a free GoatCounter account, put its site code in
`GOATCOUNTER` in `src/layout.mjs`, update the privacy policy text, and rebuild. Clicks marked with
`data-track`, WhatsApp clicks, demo starts and completions, the readiness tool, the calculator and form sends
are then counted as events.

## Content rules

- Never publish client names. Projects are credited as led by the founder.
- Only measured numbers; every figure must be checkable. Label demos and illustrations as sample data.
- Do not list a capability as available unless it is built and tested.
- Keep the Google verification file `googleaa99a802c42dc869.html` and the `google-site-verification` meta tag.

## Deploying

GitHub Pages publishes the `main` branch as it is. Build, run the tests, commit the source and the built
files together, and push to `main`. After adding pages, submit `sitemap.xml` again in Google Search Console.
