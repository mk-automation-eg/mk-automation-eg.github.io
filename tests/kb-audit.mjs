// Knowledge consistency: the rules about project history hold in every record Mario can read (the site pages and the
// reviewed records). A delivered project is never called a prototype or never deployed; vehicle tracking and field
// sales always carry their history (reached production, taken out on 12 November 2026, not running today); the
// questions still open with the owner stay open (both Odoo versions for the accounting project, the factory's later
// modules not claimed as in use today). Each failure names the record, so it can be fixed at its source.
import KB from '../worker/kb.js';
import { downgraded, notLiveGaps } from '../worker/guard.js';
import { SYSTEM } from '../worker/persona.js';

const failed = [];
const check = (ok, what) => { if (!ok) failed.push(what); };
const recs = KB.records;
const byId = (id) => recs.find((r) => r.id === id);

// counts by kind, as reported (website pages, verified project records, owner-confirmed, services, general know-how)
const counts = recs.reduce((m, r) => ((m[r.status] = (m[r.status] || 0) + 1), m), {});
console.log('knowledge records:', recs.length, JSON.stringify(counts));

// 1. no record calls a delivered project a prototype, a demo only or never deployed (the booking bot is the one prototype)
for (const r of recs) {
  if (r.case === 'rasa-bot' || /rasa-bot/.test(r.id)) continue;
  const bad = downgraded(`${r.title}. ${r.text}`);
  check(!bad.length, `${r.id} calls delivered work a prototype or never deployed: "${(bad[0] || '').slice(0, 90)}"`);
}

// 2. vehicle tracking and field sales: the history is in their own records and in the persona
for (const id of ['mfg-erp.vehicle-gps-tracking', 'mfg-erp.field-sales']) {
  const r = byId(id);
  check(r, `${id} is missing`);
  if (!r) continue;
  check(/reached production/i.test(r.text) && /12 November 2026/.test(r.text) && /not running today/i.test(r.text), `${id} must say it reached production, was taken out on 12 November 2026 and is not running today`);
}
check(!recs.some((r) => notLiveGaps(r.text).length && r.case === 'mfg-erp'), 'a factory-project record mentions vehicle tracking or field sales without their history');

// 3. open owner questions stay open
const acc = recs.filter((r) => r.case === 'web-apps' && /accounting/.test(r.id)).map((r) => r.text).join(' ');
check(/19/.test(acc) && /20/.test(acc), 'the accounting project keeps both Odoo versions (19 on the page, 20 today) until the owner confirms');
check(/odoo version: the case study page s/i.test(SYSTEM) || /Odoo version/i.test(SYSTEM), 'the persona tells Mario how to answer the accounting Odoo version');
const mfgLine = (SYSTEM.match(/- mfg-erp,[^\n]*/) || [''])[0];
const inUse = (mfgLine.match(/In use today:([^;]*?)(?:added in a later phase|$)/i) || ['', ''])[1];
check(mfgLine && !/purchasing|quality|outsourc/i.test(inUse), 'the factory project does not list purchasing, outsourced runs or quality as in use today');

// 4. every delivered project in the persona has records behind it, and no record names a client
const cases = [...SYSTEM.matchAll(/^- ([a-z-]+), (?:reached production|open source|prototype)/gm)].map((m) => m[1]);
for (const c of cases) check(recs.some((r) => r.case === c || r.id.startsWith(c + '.')), `${c} is in the persona's projects but has no knowledge record`);
check(cases.length >= 8, 'the persona lists the delivered projects');

if (failed.length) { console.error(failed.map((f) => '✗ kb audit: ' + f).join('\n')); process.exit(1); }
console.log('✓ knowledge audit passed');
