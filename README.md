# MK Automation

Website of MK Automation: Odoo ERP, HR and operations systems, clinic systems and WhatsApp AI agents for companies in Egypt.

Live at https://mk-automation-eg.github.io (English) and https://mk-automation-eg.github.io/ar/ (Arabic).

## Working on the site

The published files (`index.html`, `ar/index.html`, `app.js`, `style.css`) are built from `src/`:

- `src/copy/en.mjs`, `src/copy/ar.mjs`: all page text
- `src/page.mjs`: the page template shared by both languages
- `src/app.js`: live demos, Mario and the contact form
- `src/css/`: styles

```bash
npm install
npm run build   # writes the published files
npm test        # checks both languages on phone and desktop, every demo and the contact form
```

GitHub Actions runs `npm run check` and the tests on every push.
