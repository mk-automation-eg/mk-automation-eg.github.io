// What Mario knows about the work behind the case studies, read from the project repositories on 2026-12-01 and
// written so it is safe to say in public: clients are described, never named, and every number was counted in the
// repository (tests by counting test functions or from the last green CI run). Update it when a project changes.
export default `### Odoo 19 ERP for a supermarket chain (case study /projects/retail-erp/)
- Problem: a growing multi-branch supermarket chain ran attendance, payroll and branch sales outside one system; point of sale figures were matched with the books separately.
- Built: 16 custom Odoo 19 Community modules: HR, fingerprint attendance, shifts, overtime, the monthly close, payroll on the open-source OCA engine, leave, travel allowances, expense approval, recruitment, one company per branch, dashboards, analytics, reports and an HR handbook inside the system. A small agent in each branch reads the fingerprint terminals and sends the punches to Odoo, with no VPN or fixed IP and the terminals kept off the internet. A sales sync from the point of sale database writes a day only when it matches the point of sale's own shift totals. A nightly competitor-price collector. "Smart Sales" screens down to the invoice and a morning brief for top management that writes itself every day.
- Value: payroll comes from the fingerprint punches instead of spreadsheets; sales are checked against the point of sale before anyone sees them; each branch manager sees only their branch, and management gets yesterday's picture every morning without asking anyone.
- Proof: 4,207 automated tests; the last CI run passed all 4,027 Odoo tests.

### Odoo 19 ERP for a manufacturer and distributor (case study /projects/mfg-erp/)
- Problem: production, supply chain, quality, the delivery fleet and HR were run in separate tools.
- Built: 16 custom Odoo 19 Community modules: HR with access per role, fingerprint attendance, leave, travel allowances, expense approval by the manager then HR; payroll with advances, deductions, the legal cap on penalties, insurance and tax files and end-of-service settlement; recruitment with a jobs site; supply chain and subcontracting; quality control per batch (results, quarantine release, rejections); vehicle tracking with alerts for speeding, driving after hours or a silent tracker; field sales where rep visits are checked against the phone's location, with targets and commissions.
- Value: one system from the factory to the van to the payslip; quality decisions recorded per batch; managers see where vehicles and reps are and get alerts when something goes wrong; payroll follows attendance and company rules automatically.
- Proof: 2,761 automated tests; changes reach production only through a green CI run and a staging release on a copy of production data.

### HR and careers system for a group of companies' head office (no case study page)
- Problem: the management team of a group of companies needed HR, attendance, leave, payroll and hiring on the newest Odoo, small now and able to grow later.
- Built: Odoo 20 Community, 7 custom modules plus 3 open-source OCA modules; approvals that follow each employee's manager; a fingerprint agent; a bilingual careers site listing jobs across the group's companies, with CV autofill and interview invitations by email.
- Value: HR on the current Odoo with no per-user Enterprise subscription; candidates apply online; more modules can be added later.
- Proof: 2,254 automated tests; the last CI run passed 2,187 with none failing; in production.

### Egyptian accounting and tax reports for a group of companies (part of case study /projects/web-apps/)
- Problem: a trading group needed full accounting on Odoo Community (its own chart of accounts, VAT and withholding returns, bank reconciliation, financial statements), most of which Community lacks.
- Built: 11 custom modules: a chart of accounts on the Egyptian localisation; financial statements, cash flow, ledgers and aged balances with drill-down and Excel/PDF export; the VAT return (Form 10) and withholding statement (Form 41); bank statement import with automatic matching; fixed assets; budgets against actual; deferred revenue and expenses; payment reminders; each accountant limited to their own financial year.
- Value: tax forms and statements build themselves from posted entries instead of being retyped into spreadsheets; bank lines match invoices automatically; no Enterprise subscription needed.
- Proof: 128 automated tests, including one that runs a whole year's accounting cycle.

### Bilingual corporate website for a food trading company (part of case study /projects/web-apps/)
- Built: a fast static website in Arabic and English (Next.js, React, TypeScript, Tailwind) with right-to-left and left-to-right layouts, animations, a 3D product showroom, SEO and structured data, and a simple contact form; no server or database to maintain.
- Value: presents the company and its brands well and is cheap to host.

### OdooBot: an AI assistant inside Odoo (case study /projects/odoobot/, open source)
- Problem: Odoo's built-in bot is a scripted FAQ, and simple requests take many clicks.
- Built: an Odoo 16 module that replaces it with an AI model. Users type in Arabic, English or a mix; it finds the real customer and product and asks when two records look alike; it shows the total with tax as Odoo computes it and saves only after a "yes", with the user's own access rights; if the price changed in between, nothing is saved.
- Value: quotations and records from one chat message; nothing written without confirmation; the bot can never do more than the user is allowed to.
- Proof: the last CI run passed 59 unit tests and 63 Odoo tests.

### Enterprise RAG engine (case study /projects/rag-engine/, open source)
- Problem: staff need answers from company documents and a sales database together, without seeing what they are not allowed to see.
- Built: hybrid search (vector plus full text) with access control inside the query, a reranker, read-only questions to the database behind four safety layers, and an agent that grades its evidence, cites its sources and checks its claims before answering, with local Arabic and English models.
- Value: answers come with their sources, nothing leaks between departments, and it refuses rather than guesses when the evidence is missing.
- Proof: a 62-question test set with the right passage in the top five for every question and 0 access leaks; a quality gate blocks any change that makes answers worse (faithfulness 0.964, answer relevancy 0.911, refusal accuracy 1.000).

### Restaurant reservation assistant (case study /projects/rasa-bot/, prototype)
- Built: a chat assistant that books, looks up and cancels tables in Arabic (including dialect) and English, understands dialect numbers, dates and times, asks only for what is missing and never double-books a table.
- Value: it tested conversation design before the production agents; not a client system.
- Proof: 92 tests passing, 5 of 5 end-to-end conversations, intent accuracy 0.918 on held-out examples.`;
