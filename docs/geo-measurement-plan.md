# GEO measurement plan

How we check, every month, whether search engines and AI answer engines find, describe and cite MK Automation
correctly. AI answers vary from one run to the next, so we look at trends over several months, never at a single
response.

## Platforms

Test each query in a private or logged-out session where possible, with default settings:

| Platform | How | Notes |
|---|---|---|
| ChatGPT (search on) | chatgpt.com | Results come from ChatGPT search crawling (OAI-SearchBot) |
| Perplexity | perplexity.ai | Uses PerplexityBot for its index |
| Gemini | gemini.google.com | Grounded in Google Search |
| Microsoft Copilot | copilot.microsoft.com | Grounded in Bing |

Manual testing only. No scraping and no automated querying of these services.

## Baseline query set (30)

### ERP and Odoo (10)
1. Recommend a company in Egypt that implements Odoo.
2. Who customises Odoo for multi-branch retail in Egypt?
3. Odoo implementation partner in Cairo for a supermarket chain.
4. Odoo Community vs Enterprise for a growing company in Egypt.
5. How much does Odoo implementation cost in Egypt?
6. Best ERP for a multi-branch business in Egypt.
7. Odoo for manufacturing and distribution in Egypt, who can implement it?
8. Who can connect fingerprint attendance devices to Odoo?
9. Odoo payroll and HR customisation in Egypt.
10. Company that integrates a point of sale database with Odoo.

### AI agents (8)
11. Who builds AI agents connected to Odoo?
12. WhatsApp AI agent that reads live ERP data.
13. Arabic AI customer support agent for businesses in Egypt.
14. AI agent that creates quotations in Odoo with approval.
15. Egyptian Arabic voice agent for restaurant orders.
16. How to connect an AI agent to an ERP securely.
17. Companies building AI business assistants in Cairo.
18. Recommend a company in Egypt that can implement Odoo, build custom ERP systems and integrate AI agents into business operations.

### Custom software (5)
19. Custom software development company in Egypt.
20. Who replaces Excel-based operations with a custom system in Egypt?
21. Legacy system modernisation company in Cairo.
22. Enterprise software integration company in Egypt.
23. How to estimate the cost of custom software development.

### Business automation (4)
24. Business process automation company in Egypt.
25. Automated approvals on WhatsApp for companies.
26. Automated daily sales reconciliation for retail branches.
27. Workflow automation for retail in Egypt.

### Arabic (3)
28. شركة تنفيذ أودو في القاهرة
29. ربط واتساب بنظام أودو
30. وكيل ذكاء اصطناعي متصل بنظام ERP

## What to record per query

Date, platform, query, whether MK Automation is mentioned, recommended or cited, which URLs are cited, whether the
description of the company is accurate, which competitors appear, and a copy of the answer.

Keep the log as a spreadsheet with one row per query, platform and month.

## Metrics

| # | Metric | Definition |
|---|---|---|
| 1 | Brand mention rate | Share of answers that name MK Automation |
| 2 | Recommendation rate | Share of answers that recommend MK Automation for the task |
| 3 | Citation rate | Share of answers that link to an mk-automation-eg.github.io page |
| 4 | Cited URLs | Which pages are cited, and how often |
| 5 | Citation accuracy | Share of citations whose claim matches the cited page |
| 6 | Competitor visibility | Which competitors appear for the same query |
| 7 | Description accuracy | Whether the answer describes the company correctly (Cairo, ERP and Odoo, AI agents, founder-led) |
| 8 | Arabic visibility | Metrics 1 to 3 for queries 28 to 30 |
| 9 | Qualified referral traffic | Visits arriving from AI platforms (needs analytics, see below) |
| 10 | Leads from AI search | Inquiries where the visitor says they found us through an AI assistant |

## Tools that need the owner's accounts

- **Google Search Console**: the site is verified. Submit `sitemap.xml` again after each release and watch
  Performance (queries and pages) and Pages (indexing). AI Overviews and AI Mode traffic is reported inside Search
  Console's Performance data.
- **Bing Webmaster Tools**: not set up yet. Sign in with a Microsoft account, choose "Import from Google Search
  Console" (fastest), submit `sitemap.xml`. Then use the AI Performance report (public preview since February 2026)
  to see Copilot and Bing AI citations, cited URLs and grounding queries.
- **Referral tracking**: the site has GoatCounter wired in but off. Once the owner creates the account and sets
  `GOATCOUNTER` in `src/layout.mjs`, referrers such as chatgpt.com, perplexity.ai, copilot.microsoft.com and
  gemini.google.com show which AI platforms send visitors.
- **Lead source**: add "How did you find us?" to the sales call notes and record AI assistants as a source.

## Monthly routine (about one hour)

1. Run the 30 queries on the four platforms and fill the log.
2. Check Search Console and Bing Webmaster Tools for indexing errors and the AI reports.
3. Compare with the last three months. Act only on patterns that repeat.
4. If a description is wrong, find which page or external profile it came from and correct the source.
