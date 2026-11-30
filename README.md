# MK Automation

Website of MK Automation, a software solutions company in Cairo: custom software, Odoo ERP, AI agents, business automation, web and mobile apps, dashboards and system integration.

Live at https://mk-automation-eg.github.io (English) and https://mk-automation-eg.github.io/ar/ (Arabic).

## Pages

Every page exists in English and in Arabic under `/ar/`.

| Path | Page |
|---|---|
| `/` | Home: hero, solutions, 13 live demos, projects, industries, why us, process, FAQ, quick contact form |
| `/solutions/` | All seven solutions |
| `/solutions/<slug>/` | `custom-software`, `erp-odoo`, `ai-agents`, `business-automation`, `web-mobile`, `business-intelligence`, `system-integration` |
| `/industries/` | Eight industries with challenges, solutions and an example workflow |
| `/projects/` | Projects with filters by industry, solution and technology |
| `/about/` | Company, beliefs, how we work, founder |
| `/contact/` | Full project inquiry form (accepts `?need=<solution slug>`) |
| `/websites/` | Website offer with interactive sample sites |

Links like `/#demo-retail` open that demo on the home page.

## Working on the site

The published files are built from `src/`; do not edit them by hand.

- `src/copy/site.en.mjs`, `src/copy/site.ar.mjs`: navigation, footer, solutions, industries, projects, process, about and contact text
- `src/copy/en.mjs`, `src/copy/ar.mjs`: home page text; `src/copy/websites.*.mjs`: websites page text
- `src/layout.mjs`: head, header, footer and icons shared by every page
- `src/page.mjs`: home page; `src/pages.mjs`: inner pages; `src/websites.mjs`: websites page
- `src/app.js`: home page script (live demos, Mario, quick form); `src/web.js`: script for every other page (menu, project form, project filters, sample sites)
- `src/css/`: styles (`pages.css` holds the inner pages)

```bash
npm install
npm run build   # writes every page, app.js, web.js, style.css and sitemap.xml
npm test        # needs Playwright: every page in both languages, phone and desktop, demos, forms and filters
```

GitHub Actions runs `npm run check` (published files match `src/`) and the tests on every push.

## Content rules

- Never publish client names. Describe projects by industry only.
- Only measured numbers. Every figure on the site must be checkable.
- Keep the Google verification file `googleaa99a802c42dc869.html` and the `google-site-verification` meta tag.

## Deploying

GitHub Pages publishes the `main` branch as it is. Build, run the tests, commit the source and the built files together, and push to `main`. After adding pages, submit `sitemap.xml` again in Google Search Console.
