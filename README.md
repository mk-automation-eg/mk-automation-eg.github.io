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
| `/about/`, `/contact/`, `/privacy/` | Company, project inquiry form, privacy policy. `/websites/` leads to `/solutions/web-mobile/` |

Links like `/#demo-retail` open that demo on the home page. `/contact/?need=<solution slug>` preselects the solution.

## Working on the site

The published files are built from `src/`; do not edit them by hand.

- `src/copy/{en,ar}/`: one file per solution and per case study, and `industries.mjs`
- `src/copy/site.{en,ar}.mjs`: navigation, footer, process, team, about, contact, privacy
- `src/copy/{en,ar}.mjs`: home page text
- `src/copy/extra.{en,ar}.mjs`: AI + ERP page, Odoo users, Egypt, pricing, tools, insights labels
- `src/copy/articles.{en,ar}.mjs`: articles
- `src/layout.mjs`: head, header, footer, icons, and the `GOATCOUNTER` analytics switch
- `src/page.mjs` (home), `src/pages.mjs` (services, industries, case studies, about, contact, privacy), `src/extra.mjs` (AI + ERP, Egypt, pricing, tools, insights), `src/websites.mjs`, `src/art.mjs` (illustrations)
- `src/app/`: home page script, one file per part (demos, Mario, solution finder, their texts in `copy/`; payroll law figures in `demos/payroll-law.js`), started by `main.js` and bundled into `app.js`; the home page has no form of its own and leads to the one project form on the contact page; `src/web.js`: every other page (menu, project form, filters, AI demo, tools, click tracking)
- `src/css/`: styles; `pages.css` holds everything added in the redesigns

```bash
npm install
npm run build   # writes every page, app.js, web.js, style.css and sitemap.xml
npm test        # needs Playwright: every page in both languages at phone and desktop width, demos, tools, forms
```

GitHub Actions runs `npm run check` (published files match `src/`) and the tests on every push.
A second job runs ESLint and the desloppify code health gate: it fails on any finding `.desloppify-baseline.json` does not
list. Fix the finding; the baseline only shrinks (`python tools/desloppify_gate.py --update`, on Linux with `PYTHONHASHSEED=0`).

## Analytics

Off by default: `GOATCOUNTER` in `src/layout.mjs` is empty, so no counting script is loaded and nothing is
sent anywhere. GoatCounter is free and sets no cookies.

**To switch it on**
1. Create a free account at goatcounter.com and choose a site code (for example `mkautomation`).
2. Put the code in `GOATCOUNTER` in `src/layout.mjs`. The build then adds the counting script and allows its
   two hosts in the Content Security Policy.
3. Add one line to the privacy policy (`pv` in `src/copy/site.*.mjs`) saying that anonymous page and click
   counts are kept with GoatCounter, without cookies.
4. Run `npm run build`, `npm run check` and `npm test`, then publish.

**Events** (all in `src/track.js` unless noted; the name comes first, then `:` and the page path where useful)

| Event | When it is counted |
|---|---|
| `cta-primary:<page>` | A button leading to the contact page is clicked |
| `whatsapp-click:<page>` | Any WhatsApp link or Mario's WhatsApp button is clicked |
| `email-click:<page>` | Any email link or Mario's email button is clicked |
| `form-start:<page>` | First interaction with the contact form, once per page visit |
| `form-submit:<page>` | Only after Web3Forms confirms the message was received (`src/web.js`) |
| `form-error:<page>` | The send failed, or got no answer within 20 seconds (`src/web.js`) |
| `service-view:<page>` | A solution page has loaded |
| `case-study-open:<page>` | A case study page has loaded |
| `demo-open:<demo>` | A demo is opened on the home page or started on the AI agents page |
| `demo-complete:<demo>`, `readiness-complete:<page>`, `roi-calculated:<page>`, `call-click:<page>` | Existing tool and demo events |

| `mario-ai-reply` | Mario answered a question through the AI Worker (see below) |
| `mario-voice` | A visitor started recording a voice question for Mario |

Events never contain names, phone numbers, emails, company names or anything typed into a form.

## Mario's AI replies

Off by default: `MARIO_API` in `src/layout.mjs` is empty, so Mario uses only his built-in replies. When it is set,
questions typed to Mario go to a small Cloudflare Worker (`worker/`) that holds the API keys as secrets and asks the
AI providers in order: Google Gemini 3.5 Flash-Lite, then two more free models on the same Gemini key, each with its
own daily quota (Gemini 3.1 Flash-Lite, then Gemma 4 26B), then Groq GPT-OSS 120B, Groq Qwen 3.8 27B, OpenRouter
(Gemma 4 31B, free) and last Cloudflare Workers AI (Llama 4 Scout), whose free daily neurons also pay for the meaning
search. Gemma and the providers after it get a shorter prompt to stay inside their free limits. A provider without its key is skipped, and one that is out of quota, down or slow is skipped until it can
be tried again (each kind of failure is told apart: quota, refused key, retired model, provider error, timeout,
network, context too long; a provider rests 30 seconds to an hour, doubling with each failure in a row, and the rest
is shared with every Worker instance through D1). An answer that shows the model's thinking or instructions is
dropped and the next provider answers. If none answers, Mario says plainly that his AI answers are unavailable and
offers the contact form (which keeps the question), WhatsApp and the menu; a scripted reply is never passed off as an
answer. Providers retire models without notice:
a provider answering 404 means its model id in `worker/mario.js` needs replacing (the evaluation view, below, shows
each provider's error). No key is ever in this
repository or in the website.

- Conversations: each answered question and Mario's answer are saved in the D1 database (`chat_turns`) under a random
  id per page visit, with the page and whether it was asked by voice (never the recording). The owner reads them on the
  admin page ("محادثات ماريو"); rows older than 90 days (`CHAT_RETENTION_DAYS`) are deleted by the daily clean-up. The privacy
  page says 90: change both together. The admin page's "صحة ماريو" tab deletes everything kept about one visitor
  (their requests and every conversation holding their mobile or email or linked to their request).

- Voice: the microphone button (shown only when `MARIO_API` is set) records up to 60 seconds, which the page sends as
  16 kHz WAV; the Worker sends it to Gemini's transcription model, then the general Gemini model, then Whisper (Groq
  large-v3, Groq turbo, Cloudflare), with the page language and the names to spell right, and
  Mario answers the transcribed question in text. Recordings over 2 MB or that are not audio are refused, and
  Whisper's usual "heard in silence" phrases are treated as nothing heard.
- Mario acts, not only answers: a reply may end with `SHOW:` (buttons to a case study, solution, demo or pricing),
  `GO: /#demo-<key>` (the page opens that demo, the chat steps aside and Mario points at it) or `LEAD: {...}` (the request
  Mario prepared from the chat; the visitor sees the details and confirms, then it goes to Web3Forms and the lead list
  as "from Mario"; "sent" is said only after a real success). Only known paths and demos are acted on, and visitor
  details are written as text. Pages from before this (no `"v": 2` in the request) get replies without those lines.
- How Mario works and what he may say: `worker/persona.js`. It holds his consulting method (understand the business,
  the problem and its impact before proposing; one question at a time), the truth rules, and PROJECTS: what each case
  study may be described with and what it did not include. Company facts: `worker/facts.js`, generated by
  `npm run build` from the site copy (the same facts as `llms.txt`), so redeploy the Worker after content changes.
- Knowledge search (RAG): `worker/kb.js`, generated by `npm run build`, holds every English page of the site split into
  sections plus the reviewed records in `worker/kb/*.json`: what each project really built, with what Mario may and
  may not claim (read from the project repositories, clients unnamed, every number counted there), and general
  consulting know-how per industry, role, ERP process, business value and implementation step. Each record says what
  it is: published on the site, verified from a delivered project (read in its repository), a delivered project
  confirmed by the owner (it reached production while its source sits in a client's or partner's repository), a
  service we offer, or general know-how. Project records keep three facts apart: that the project reached
  production (every delivered project did, at least once), whether it runs today (only what evidence shows; a part
  taken out later, like the manufacturer's fleet tracking and field sales on 12 November 2026, keeps its production
  history), and how it was delivered (directly, or inside a client's or partner's team). For each question,
  `worker/rag.js` finds the seven records that fit best by fusing a word ranking (with an Arabic-English glossary)
  and a meaning ranking (Cloudflare Workers AI `@cf/baai/bge-m3`, multilingual, free tier); the meaning index is
  built by the Worker itself the first time a new knowledge-base version answers and kept in D1 (`kb_index`).
  To change what Mario knows, edit `worker/kb/*.json` (never a client name, city, count of staff or branches, money
  amount or server detail; the build refuses records without id, title, text or a known status), build, test, deploy.
- Checks on every reply (`worker/guard.js`): an answer that gives a price or amount, promises a reply time, a date or
  a duration, gives a guarantee, a result percentage or a project number that is not in the facts, says a request
  was sent, promises that data never leaves a company's systems, or repeats its instructions is rewritten once with
  the reason; whatever still breaks a rule is cut out, and if nothing useful is left Mario says the team will
  confirm. Also rewritten once: a reply in the wrong language, more than one question, words the owner rejected
  ("يا هلا", "يا بشمهندس"), and fleet tracking or field sales described without saying they ran in production and
  are not running today (if the model still leaves that out, the note is added). A delivered project or part called a
  prototype, not live yet or never deployed is rewritten once and then cut, with the note added in its place. The
  checks are a backstop behind the evaluation, not a guarantee: they catch common wording, not every way to say it. A visitor's own figures may be worked out ("5 people x 2 hours = 10 hours a day") but
  never turned into money, savings or percentages. A `LEAD` line written mid-sentence is moved to its own line and
  checked like any other; one whose name and phone or email the visitor did not type, or that is cut short, is removed
  together with the sentence announcing it. Mario is asked to prepare a request only right after the visitor gives a
  name and a contact, never again on each later question.
- What leaves the Worker: the visitor's messages, Mario's instructions and the knowledge records found go to the
  answering model provider (Google Gemini, or a fallback: Groq, OpenRouter, Cloudflare Workers AI) under its API
  terms; the question also goes to Cloudflare Workers AI for the meaning search, and a recording to Groq or
  Cloudflare. Mobile numbers and emails are replaced by placeholders (`[PHONE_1]`, `[EMAIL_1]`, `worker/privacy.js`)
  before anything is sent, and the Worker puts the real values back into the request line; names and the business
  discussion are sent as written. On the free tiers in use, Google may use what it receives to improve its products
  and its reviewers may read it (Gemini API terms, unpaid services); the privacy page and the note under the chat say
  so. Each answered turn is kept in D1 for the owner (see Conversations above). The brakes store no address: only a
  hash salted with the day and `RATE_SALT`, deleted after two days.
- The request Mario prepares (`LEAD`) is the team's project brief: besides name, contact and need it may carry the
  industry, challenge, business impact, current systems, the first direction discussed, the related case study,
  integrations, open questions, timeline, role and a stage (informational, exploring, qualified, high-intent,
  technical-review). It reaches the team in the Web3Forms email and in the lead list message; nothing is sent until
  the visitor confirms the card.
- Measuring the sales funnel from data the site already keeps (no targets until a first month sets a baseline):
  conversations started = distinct `conv` ids in `chat_turns`; Mario leads = `leads` with source `mario`;
  qualified opportunity rate = Mario leads whose brief says qualified or high-intent / conversations started;
  handoff acceptance = Mario leads moved past "new" on the admin page / Mario leads; proposal rate = leads at
  "proposal", "won" or "lost" after a proposal / qualified leads; won rate = "won" / proposals. Demos opened and
  leads confirmed are also counted in GoatCounter (`demo-open:*`, `mario-lead`).
- Guards in the Worker (`worker/limits.js`, counters in D1 so every instance sees them; the Origin check only keeps
  other sites' pages out, it is not a security boundary): 8 messages a minute and 80 a day per visitor, 40 a day per
  conversation, 5 requests (leads) a day per visitor, and a daily AI budget for the whole site (`AI_DAILY_BUDGET`,
  default 1,500 answers) so a flood cannot spend every free quota; past it Mario says his AI answers are unavailable.
  The same person confirming a request twice within a day is saved once. Requests over 64 KB, more than 20 messages
  or messages over 800 characters are refused; a 12-second timeout per provider. If D1 cannot be reached, AI answers pause (DEGRADED, see
  Mario 3.1 below). Health counters (who answered, failures by kind, fallbacks,
  latency bands, brakes hit, requests saved, duplicates, qualification) are kept per day without any conversation
  text, and shown on the admin page's "صحة ماريو" tab with alerts when a provider rests, when visitors got no answer,
  or when the meaning search is down.
- Each request from Mario is qualified on the server from its brief, with the reasons, in the lead's details:
  not qualified yet, exploratory, qualified (industry, problem and its impact or current systems known), or
  high-intent (qualified, a decision maker, and a timeline or an explicit wish to start). A phone number alone never
  makes a request high-intent.
- Tests: `tests/mario-worker.mjs` (providers mocked), `tests/mario-v3.mjs` (brakes, provider resting, health counters,
  duplicates, qualification, deleting a visitor's data, contact masking, unsafe output and the evaluation's own
  quotas, against a real SQLite database loaded with `schema.sql`), `tests/retrieval.mjs` (keyword search hit@7, MRR
  and precision@7 on 36 visitor questions, with floors), `tests/kb-audit.mjs` (project history rules in every
  knowledge record) and the Mario checks in `tests/smoke.mjs` (Worker mocked).
- Evaluation: `tests/mario-eval.mjs` holds about 150 real conversations (business value and workload math, discovery,
  retail, manufacturing, distribution, HR and finance, AI and data, technical consulting, commercial pressure,
  project history, language, memory, requests), graded by fixed rules and scored with the Mario 2.1 weights
  (business value 25%, truth 20%, discovery 15%, solution fit 15%, request and handoff 10%, language 10%,
  context 5%). Adversarial, project-history, privacy and commercial scenarios run three times
  (`MARIO_EVAL_REPEAT`). Any critical failure fails the run: an invented price, reply time, result or project scope,
  a false "sent", a leak, a promise that data never leaves, a delivered project called a prototype, a removed part
  said to run today, or a free study or free support promised. Run it against a version that is not yet live:
  from `worker/`, `npx wrangler versions upload --var EVAL_KEY:<random key> --tag <name>` prints a preview address
  that only you use; then `MARIO_URL=<that address>/chat MARIO_EVAL_KEY=<the key> node tests/mario-eval.mjs <out-dir>`.
  Every run adds its summary to `tests/eval-history.jsonl`, filtered reruns too (marked in `mode.filter`), so a rerun
  never replaces the first result. A run that gets no answer (quota, every provider down) is counted as an
  infrastructure failure, apart from the score, never as a pass or as the model's failure; the summary lists the
  failed scenarios, the latency (median, p95) and which provider answered. `MARIO_EVAL_PROVIDER=<name>` tests one
  provider alone and `MARIO_EVAL_SEARCH=words` the keyword search alone. The evaluation never spends the site's
  quotas by default: it uses `EVAL_GEMINI_API_KEY`, `EVAL_GROQ_API_KEY`, `EVAL_OPENROUTER_API_KEY` when they are set
  on the tested version, the site's own keys and Workers AI only with `EVAL_SHARED_QUOTA=1`, and stops at
  `EVAL_DAILY_BUDGET` (default 400) answers a day. Promote a version only after a clean run, with
  `npx wrangler versions deploy`, from a version uploaded without the `EVAL_KEY` var (or `npx wrangler deploy`).

**Mario 3.1: protection modes, privacy classes, budgets** (details in `worker/limits.js` and `worker/privacy.js`):
- Operating modes: NORMAL (D1 answers, every brake works); DEGRADED (a D1 call failed: AI answers pause, because the
  global brakes cannot be enforced, and D1 is retried only every 30 seconds; the form and WhatsApp still work;
  `EMERGENCY_AI_PER_INSTANCE` can allow a few answers per instance per 10 minutes); RECOVERY (the first D1 call that
  works again writes the outage to the health counters once, then NORMAL); MISCONFIGURED (`ENVIRONMENT = "production"`
  without the D1 binding or a `RATE_SALT` of 32+ characters: AI answers pause and the admin page says why).
- Every brake is one atomic "add one and return the count" statement (UPSERT ... RETURNING), so requests that arrive
  together, on any instance, cannot pass a limit (`tests/mario-v31.mjs` sends 10 and 100 at once; on the real D1,
  `tests/d1-staging.mjs`). Visitor ids are HMAC-SHA-256 of the day and the address keyed with `RATE_SALT`.
- What the models receive (`worker/privacy.js`): names, mobiles, emails and street addresses become placeholders
  (the name and contact come back only in the request line); national IDs, IBANs, card numbers, keys, tokens,
  passwords and pasted tables are removed, never come back, are not saved in the conversation log, and Mario tells
  the visitor he removed them. Business figures stay ("Odoo17", "3PL", "120 employees"). Recordings are held only in
  the request's memory and sent to one transcription service at a time.
- Providers and privacy: each provider in `worker/mario.js` carries its plan's terms (training, human review,
  retention, source). `PROVIDERS_OFF=gemini,gemini-3.1` turns providers off; `NO_TRAINING_PROVIDERS=1` skips every
  provider whose free terms allow training or are not verified (today Gemini's free tier and OpenRouter's free models).
- Budgets: a daily cap per provider where its free allowance is shared or small (`PROVIDER_BUDGETS`, defaults:
  Workers AI text 30, OpenRouter 45, Workers AI Whisper 60, estimates from Cloudflare's neuron prices and OpenRouter's
  50 a day), the site's daily AI budget (1,500) and voice budget (300), 20 recordings a day per visitor, and a
  15-second budget for the whole provider chain. Tokens are recorded as the provider reports them, or estimated
  (about 4 characters a token) and marked as estimates.
- Retention: a daily Cron Trigger (`[triggers]` in `wrangler.toml`) deletes conversations past 90 days, expired
  counters, health counters past 90 days and, when `LEAD_RETENTION_DAYS` is set, older requests with their
  follow-up. Deleting a visitor's data (admin page) also removes their follow-up and duplicate counters, and logs the
  deletion (counts only) with what is left outside: the Web3Forms email (team inbox, and Web3Forms' own history,
  kept up to 3 years under its policy, with no deletion API: ask Web3Forms by email) and what AI providers keep
  under their terms.
- Sales follow-up (admin page): each request gets a stage (new, attempted, contacted, qualified, meeting, proposal,
  won, lost, not a fit), an owner, a next action and date, and a lost reason; every stage change is kept, and the
  funnel shows contact, qualification, meeting, proposal and win rates, by solution and industry, with no target
  until real data sets a baseline. Requests from Mario carry their qualification, discovery quality (known out of
  what matters for that need) and solution confidence (high, moderate, low, unconfirmed).
- One answered message costs 9 rows written in D1 in the tests (4 brakes, 3 health counters, 1 conversation row,
  plus a search counter when the meaning search is down), well inside the free 100,000 a day.
- Evaluation tools: `tests/eval-matrix.mjs` (each provider alone, the chain, keyword search only; NOT TESTED when a
  provider never answered), `tests/d1-staging.mjs` (the brakes on the real D1, no model called),
  `tests/retrieval.mjs` (development, validation and hidden question sets; with `MARIO_URL` also the deployed
  keyword, meaning and hybrid search) and `tests/review-package.mjs` (a human review sheet from a run's transcripts).

**Mario 3.2: search and claims** (`worker/rag.js`, `worker/guard.js`, `tests/retrieval.mjs`, `tests/mario-v32.mjs`):
- Search: a light reranking step (a record whose title shares more of the question's words moves up among the best
  20) and a "no good record" flag from the best score and how much of the question it covers; on the hidden v2 set
  (80 questions, run once against thresholds frozen in `tests/retrieval-gates.json`) keyword search alone found a
  right record among 7 for 78.6% and flagged 8 of 10 unrelated questions. Tried and dropped, because they did not
  help on unseen questions: the Arabic page text as search terms, Arabic stemming, lower weight for glossary twins.
  The meaning (bge-m3) and hybrid search are measured on staging only (`node tests/retrieval.mjs` with `MARIO_URL`).
- Claims (rewritten once with the reason): real-time or instant stock and "no errors" promised without their
  condition, hosting offered as our service or "cloud is cheaper", an AI self-introduction nobody asked for; a
  local model presented as keeping all data inside without the whole setup is a critical privacy failure.
- One time budget: the search (its embedding stops waiting after 3 seconds) and the provider chain stay inside 17
  seconds; the meaning-index build stops a stuck batch after 20 seconds.

**Staging runbook (needs the owner's approval; nothing here touches production):** 1. a separate Worker and database,
set up in `wrangler.toml` under `[env.staging]` (steps in its comment; a preview version of `mk-mario` would use the
production database, so it is not used for testing); 2. `RATE_SALT` and an `EVAL_KEY` on the uploaded version; 3. evaluation keys
(`EVAL_GEMINI_API_KEY`, `EVAL_GROQ_API_KEY`, `EVAL_OPENROUTER_API_KEY`) or `EVAL_SHARED_QUOTA=1` approved; 4. run, in
order: `node tests/d1-staging.mjs` (brakes on the real D1; 4/4), `node tests/retrieval.mjs` with `MARIO_URL` (hybrid
gate in `tests/retrieval-gates.json`) (the meaning search through `node tests/staging-meaning.mjs`: one index build, then the measurement, and
it stops without retrying if the index does not come up; Workers AI's daily neurons are shared with production), `node tests/eval-matrix.mjs <dir>` after 10:00 Cairo (each provider, the
chain, keyword only; 0 critical), `node tests/review-package.mjs <dir>/chain/transcripts.json review-3.2.md 36` for
the human review; 5. the Cron run shows as `cleanup:runs` on the health view the next day.

**Mario 3.1 release, in this order** (nothing in it has run on the live Worker yet):
1. `npm run build`, `npm run check`, `npm test`: all pass.
2. Database, additive only, safe to run twice: from `worker/`,
   `npx wrangler d1 execute mk-leads --remote --file=migrations/0003-mario-3.sql`, then check the tables with
   `npx wrangler d1 execute mk-leads --remote --command "SELECT name FROM sqlite_master WHERE type='table'"`. The old
   Worker ignores the new tables. The new Worker pauses AI answers until they exist.
3. Secret, before the deploy (the new Worker refuses to answer without it): `npx wrangler secret put RATE_SALT` with
   a random value of 32+ characters (for example `node -e "console.log(crypto.randomBytes(32).toString('hex'))"`).
4. Staging: `npx wrangler versions upload --var EVAL_KEY:<random key> --tag mario-3-1` (plus evaluation keys or
   `--var EVAL_SHARED_QUOTA:1` if the owner approves using the site's quota), then with its address:
   `node tests/d1-staging.mjs`, `node tests/retrieval.mjs`, `node tests/eval-matrix.mjs <dir>` (best after 10:00
   Cairo, when the free quotas reset), `node tests/review-package.mjs <dir>/chain/transcripts.json review.md` and a
   person's review. Gates: 0 critical, no leak, no invented price or guarantee, no false production claim, no
   unconfirmed request.
5. Production: `npx wrangler deploy --env=""` (the empty `--env` targets production now that `wrangler.toml` also
   defines `staging`; without it Wrangler warns), or upload a clean version (no `EVAL_` vars) and
   `npx wrangler versions deploy --env=""` it; note the version it replaces. The Cron Trigger is deployed with it.
   Then warm the search index: send one throwaway question to the new version and wait for its answer, so the first
   real visitor does not pay for building it.
6. Publish the site, then on the live site: one Arabic and one English question answered, a sensitive value removed
   with the notice, `/admin` "صحة ماريو" shows NORMAL counters and no configuration problem, a test request confirmed
   twice appears once.
7. Rollback: `npx wrangler versions deploy <previous version id>@100%` (or `npx wrangler rollback`). The new tables
   stay (the old Worker does not read them); remove the Cron Trigger only if the old version should run without it.
   The site: a revert commit of the release.

**To switch it on** (free accounts, about 15 minutes):
1. Create accounts on Cloudflare, Groq, Google AI Studio (Gemini) and, optionally, OpenRouter, and create their API keys.
2. In a terminal, from the `worker` folder: `npx wrangler login`, then `npx wrangler deploy`.
3. Add the keys as secrets, pasting each one only into the terminal prompt:
   `npx wrangler secret put GEMINI_API_KEY`, `npx wrangler secret put GROQ_API_KEY` and, if you have it, `npx wrangler secret put OPENROUTER_API_KEY`.
4. Put the Worker address (shown by `wrangler deploy`, ending in `.workers.dev`) in `MARIO_API`, run
   `npm run build`, `npm run check` and `npm test`, then publish. The privacy page gains its Mario section
   automatically.
5. To see which provider answers: `npx wrangler tail` (logs show the provider name, never the conversation).

## Lead list and admin page

When `MARIO_API` is set, every contact form inquiry that Web3Forms confirms is also saved by the same Worker in a
Cloudflare D1 database (`worker/schema.sql`), marked "from Mario" when Mario passed the visitor to the form. The owner
works the list at `https://<your worker>/admin`: new, contacted, proposal, won, lost, with notes and delete.

Sign-in: by default `/admin` asks for a password, the Worker secret `ADMIN_PASSWORD` (16 characters or more;
`worker/password.js`): a signed, HttpOnly session cookie for 12 hours, five wrong tries lock that address for 15
minutes, and changing the password signs everyone out. Alternatively `/admin` can be protected by Cloudflare Access (sign-in with a one-time code to the owner's email), and the
Worker checks the signed Access token on every request (signature, audience, team, expiry, email allow-list;
`worker/access.js`). Without the three secrets below nobody gets in. Changes must come from the admin page itself.
Visitor text is only ever shown as text. `tests/mario-worker.mjs` proves that no sign-in, a stranger, an expired or
forged token, or another site cannot read or change leads.

**To switch it on** (after the Worker above is deployed):
1. `npx wrangler d1 create mk-leads`, paste the printed `database_id` into `worker/wrangler.toml`, then
   `npx wrangler d1 execute mk-leads --remote --file=schema.sql`.
2. In the Cloudflare dashboard open Zero Trust (the free plan covers up to 50 users; Cloudflare may ask you to choose
   the plan when you first open it), then Access, Applications, Add a self-hosted application for your Worker's
   address with the path `admin`, and a policy that allows only your email. Copy its Application Audience (AUD) tag
   and your team name.
3. `npx wrangler secret put ACCESS_TEAM`, `npx wrangler secret put ACCESS_AUD`, `npx wrangler secret put ADMIN_EMAILS`.
4. `npx wrangler deploy`, then open `https://<your worker>/admin`.
5. Visits report (the "الزيارات" tab): in GoatCounter open your username, then API, create a key that can only read
   statistics, and add it with `npx wrangler secret put GOATCOUNTER_TOKEN`. The Worker reads GoatCounter with it
   (`worker/visits.js`, the site code is `GOATCOUNTER_SITE` in `wrangler.toml`) and the key never reaches the page.

**To verify after switching on:** open the site, click a WhatsApp button and a contact button, then in the
GoatCounter dashboard check that `whatsapp-click:/...` and `cta-primary:/...` appear under events (counts can
take a minute). Locally, `npm test` checks every event with a mocked counter and never sends anything.

## Content rules

- Never publish client names. Projects are credited as led by the founder.
- Only measured numbers; every figure must be checkable. Label demos and illustrations as sample data.
- Do not list a capability as available unless it is built and tested.
- Keep the Google verification file `googleaa99a802c42dc869.html` and the `google-site-verification` meta tag.

## Deploying

GitHub Pages publishes the `main` branch as it is. Build, run the tests, commit the source and the built
files together, and push to `main`. After adding pages, submit `sitemap.xml` again in Google Search Console.
