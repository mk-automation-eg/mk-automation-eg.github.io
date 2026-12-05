# MK Automation design system

The site is a dark, precise software company: deep navy surfaces, one cyan accent, real product screens as the proof.
Every colour, radius and font comes from `src/css/tokens.css`. This page says what each group is for and when to use it.

## Principles

- **Product first.** The hero, the case studies and the demo lab show the systems working (ERP, WhatsApp agent,
  dashboards) on sample data. Pictures never invent a client, a quote or a result, and each one says what it is.
- **One idea per section.** A heading that says the point, one short line under it, then the thing itself.
- **No labels above headings.** The heading carries the meaning; small tracked-caps labels are not used.
- **One accent.** Cyan (`--c-brand`) means "you can act here": links, the primary button, focus. Teal is its quiet
  partner for ticks and "in production" states. WhatsApp green appears only on WhatsApp actions.

## Colour

| Token | Use |
| --- | --- |
| `--c-bg`, `--c-bg2` | Page background; `bg2` for alternating sections (`.s-sec.alt`) |
| `--c-panel`, `--c-panel2` | Cards, tables, the demo lab frame; `panel2` for a raised or selected surface |
| `--c-line`, `--c-stroke`, `--c-stroke2` | Hairlines; `stroke` at rest, `stroke2` for inputs and hover |
| `--c-text`, `--c-dim` | Headings and body; secondary text (both pass 4.5:1 on every surface) |
| `--c-brand`, `--c-brand2` | Actions, links, focus ring; `brand2` is the darker end of the primary button |
| `--c-teal` | Ticks, "reached production", success |
| `--c-wa` | WhatsApp buttons only |
| `--p-*` | Product-screen palette: colours the demo screens borrow from WhatsApp, Odoo, a POS and paper receipts. Named by value because they belong to those apps, not to MK. Never use them for site chrome. |

Transparency is written as `color-mix(in srgb, var(--c-brand) 12%, transparent)`, so a tint always follows its token.

## Type

- Headings: **Alexandria** 700 (Latin and Arabic). Body: **IBM Plex Sans** / **IBM Plex Sans Arabic** 400 and 600.
- Scale: `--t-h1` clamp(38–64px), `--t-h2` clamp(30–46px), `--t-h3` 20px, body `--t-body` 16.5px, small 14.5px.
- Headings are one weight and one colour, with `text-wrap: balance`. No accented or gradient word.
- Arabic uses the same scale; line height stays 1.7 for body.

## Space and layout

- Container: `.s-wrap`, `min(1180px, 100% - 40px)`, centred. Wider screens grow the gutters, not the content.
- Section rhythm: 96px top and bottom (`--s-24`), 64px on phones; `.tight` sections 64px / 48px.
- Spacing scale for new rules: `--s-1` to `--s-24` (4px steps). Older rules keep their measured values.
- Grids: 3 columns on desktop, 2 at ≤1080px, 1 at ≤720px. Four related cards sit 2 × 2; five or more steps
  become a one-column timeline, so no row is left half empty.

## Shape and depth

- Radius: `--r-sm` 10px (inputs, chips), `--r-md` 14px (small cards), `--r-lg` 18px (cards, panels),
  `--r-pill` only for tags and toggles.
- Shadows: `--sh-card` for floating product screens, `--sh-pop` for Mario's panel. Flat cards use a hairline, not a shadow.

## Buttons

| Kind | Class | When |
| --- | --- | --- |
| Primary | `.s-btn.primary` | The one main action of a section (usually "Tell us about your project"). One per view. |
| Secondary | `.s-btn.ghost` | The alternative (see our work, WhatsApp). |
| Header | `.s-btn.light` | The header's contact button. |
| Small | add `.sm` | Inside cards and the demo lab. |

States, on every button: hover lifts 1px; pressed (`:active`) sits 1px down; focus shows a 2px cyan outline at once;
disabled (`:disabled` or `aria-disabled="true"`) turns to `--c-panel2` with dim text and a not-allowed cursor;
working (`aria-busy="true"`) shows a progress cursor. Minimum height 50px (42px small), so touch targets pass.

## Cards, tables, forms, badges, navigation

- **Cards:** `--c-panel`, 1px `--c-stroke`, `--r-lg`, 22–28px padding. Never a card inside a card.
- **Tables:** header row in `--c-dim` 600, rows split by `--c-stroke`; on phones the comparison table stacks with
  `data-label` captions.
- **Forms:** labels above fields, 50px inputs, focus = cyan outline plus border. Errors in words under the field,
  success and failure in a live region (`#pjStatus`).
- **Badges:** small rounded tags for status ("Reached production", "Open source"), sentence case, body face.
- **Navigation:** sticky header with the wordmark, five links, the language switch and one contact button; a menu
  button under 860px. Footer: brand, two link lists and contact; on phones the lists sit side by side.

## Motion

- Only `transform` and `opacity` animate. Demo bars grow with `scaleX/scaleY` from a `--v` value.
- Every animation has a `prefers-reduced-motion: reduce` fallback, and every section's text is in the HTML, visible
  without JavaScript. Only long sections far below the fold (`#odoo`, `#faq`, `#contact` on home) use `content-visibility: auto`.
- Mario greets once a visit, after the hero is scrolled past, and steps aside on phones while the contact form is on screen.

## Arabic and English

- One template renders both; `dir="rtl"` flips layout through logical properties (`inset-inline`, `margin-inline`).
- Numbers and Latin product names inside Arabic text sit in `<bdi>`.
- Both languages carry the same sections in the same order; the smoke test compares their structure.

## Checks before a page ships

`npm run check`, `npm test`, sloplint on the changed pages with the CSS in `src/css/`, screenshots at 390, 768,
1024 and 1440 in both languages, and Lighthouse (mobile) on home, /projects/, /pricing/ and an industry page.
