// The Sales Intelligence Center in a real browser (Chromium through Playwright), served by the Worker code on a local
// server with a real SQLite database: the tab loads its numbers and table, filters change them, a request opens in the
// side panel, a correction and a note are saved and logged, Escape closes the panel and gives focus back, a visitor's
// markup stays text, the page fits a 390 px phone, and a database failure shows an error instead of zeros.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/mario.js';
import { clearCache } from '../worker/intel.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
let down = false;
const exec = (sql, args) => {
  if (down) throw new Error('D1_ERROR: network connection lost');
  if (/^\s*SELECT/i.test(sql) || /RETURNING/i.test(sql)) return { results: db.prepare(sql).all(...args) };
  const r = db.prepare(sql).run(...args);
  return { results: [], meta: { changes: Number(r.changes) } };
};
const DB = {
  prepare(sql) { const st = { sql, args: [] }; st.bind = (...a) => ((st.args = a), st); st.all = async () => exec(sql, st.args); st.run = st.all; st.first = async () => exec(sql, st.args).results[0] ?? null; return st; },
  async batch(list) { if (down) throw new Error('D1_ERROR'); db.exec('BEGIN'); try { const o = list.map((s) => exec(s.sql, s.args)); db.exec('COMMIT'); return o; } catch (e) { db.exec('ROLLBACK'); throw e; } },
};
const ago = (n) => new Date(Date.now() - n * 864e5).toISOString();
const add = db.prepare('INSERT INTO leads (created_at, source, name, company, phone, email, need, message, details, page, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
add.run(ago(1), 'mario', '<img src=x onerror="window.__xss=1">', 'Mona Foods', '01155667788', null, 'erp-odoo', 'Odoo for 3 branches\n\nStage: high-intent\nIndustry: food trading\nChallenge: stock differs between branches\nBusiness impact: 10 hours a week\nCurrent systems: Excel\nTimeline: next month\nRole: owner\nFirst direction: Odoo inventory\n\n- عندي 3 فروع', 'Mario chat ' + 'c'.repeat(16), '/', 'ar');
for (let i = 0; i < 30; i++) add.run(ago(2 + (i % 20)), i % 2 ? 'form' : 'mario', 'Lead ' + i, 'Co ' + i, '0100000' + String(1000 + i), null, i % 3 ? 'custom-software' : 'web-mobile', i % 2 ? 'We need a booking website for our clinic' : 'CRM\n\nChallenge: follow-up\nIndustry: clinic', null, '/', i % 2 ? 'en' : 'ar');
db.prepare("INSERT INTO chat_turns (conv, at, lang, question, answer) VALUES ('v1', ?, 'ar', 'بكام أودو؟', 'a')").run(ago(1));

const PW = 'a-long-test-password-only-for-tests';
let env = { ALLOWED_ORIGINS: 'https://example.invalid', DB, ADMIN_PASSWORD: PW, SALES_INTEL: '1', RATE_SALT: 'x'.repeat(40) };
const server = createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request(`http://localhost:${server.address().port}${req.url}`, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), env);
  const headers = {};
  r.headers.forEach((v, k) => { headers[k] = v; });
  res.writeHead(r.status, headers);
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const browser = await chromium.launch();
const errors = [];
try {
  for (const [w, h] of [[1366, 900], [390, 844]]) {
    clearCache();
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.setDefaultTimeout(6000);
    page.on('pageerror', (e) => errors.push(`${w}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${w}: ${m.text()}`); });
    await page.goto(base + '/admin');
    await page.fill('#pw', PW);
    await page.click('button[type=submit]');
    await page.waitForURL('**/admin');
    await page.click('#t-intel');
    await page.locator('#ik .kpi').nth(11).waitFor();
    const kpis = await page.locator('#ik .kpi').allTextContents();
    check(kpis.some((t) => t.includes('31') && t.includes('طلبات اتبعتت')), `${w}: the dashboard shows 31 submitted requests (${kpis.slice(0, 3).join(' | ')})`);
    await page.locator('#itable tbody tr').first().waitFor();
    check((await page.locator('#itable tbody tr').count()) === 25 && (await page.textContent('#ipager')).includes('صفحة 1 من 2'), `${w}: the table shows 25 of 31 requests on page 1 of 2`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${w}: the page does not scroll sideways`);
    // SHOTS=<folder> keeps screenshots for the report
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/intel-${w}.png`, fullPage: true });
    // a filter
    await page.selectOption('#if select[name=lang]', 'en');
    await page.click('#if button[type=submit]');
    await page.waitForFunction(() => [...document.querySelectorAll('#ik .kpi')].some((k) => k.textContent.includes('طلبات اتبعتت') && k.querySelector('b').textContent === '15'));
    check((await page.locator('#itable tbody tr').count()) === 15, `${w}: the language filter narrows the table to 15`);
    await page.click('#if button[type=reset]');
    await page.waitForFunction(() => [...document.querySelectorAll('#ik .kpi')].some((k) => k.textContent.includes('طلبات اتبعتت') && k.querySelector('b').textContent === '31'));
    // the side panel
    await page.fill('#iq', 'mona');
    await page.waitForFunction(() => document.querySelectorAll('#itable tbody tr').length === 1);
    const opener = page.locator('#itable .linkbtn').first();
    check((await opener.textContent()).startsWith('<img'), `${w}: a visitor's markup is shown as text`);
    await opener.click();
    await page.locator('#dbody .facts').waitFor();
    check(await page.evaluate(() => window.__xss === undefined), `${w}: a visitor's markup never runs`);
    const panel = await page.locator('#drawer').boundingBox();
    check(panel && panel.width <= w + 1, `${w}: the side panel fits the screen`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/intel-lead-${w}.png` });
    check((await page.textContent('#dbody')).includes('أولوية عالية') && (await page.textContent('#dbody')).includes('صاحب قرار'), `${w}: the panel shows the priority with its reasons`);
    await page.fill('#dbody input[name=requirements]', 'Arabic invoices ' + w);
    await page.click('#dbody .facts + button');
    await page.waitForFunction((x) => document.querySelector('#dbody') && document.querySelector('#dbody').textContent.includes('Arabic invoices ' + x + ' ←') === false && document.querySelector('#dbody').textContent.includes('← Arabic invoices ' + x), w);
    check(db.prepare("SELECT COUNT(*) AS n FROM lead_audit WHERE field = 'requirements' AND after = ?").get('Arabic invoices ' + w).n === 1, `${w}: the correction is saved and logged once`);
    await page.fill('#dbody textarea', 'Called the owner ' + w);
    await page.locator('#dbody button', { hasText: 'سجّل' }).dblclick();
    await page.waitForFunction((x) => document.querySelector('#dbody').textContent.includes('Called the owner ' + x), w);
    check(db.prepare('SELECT COUNT(*) AS n FROM lead_activity WHERE text = ?').get('Called the owner ' + w).n === 1, `${w}: a double click saves the note once`);
    await page.locator('#itable .linkbtn').first().waitFor();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#drawer').open && document.activeElement !== document.querySelector('#drawer'));
    check(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('linkbtn')), `${w}: closing the panel gives focus back to the request`);
    // a database failure: an error message, never zeros
    down = true; clearCache();
    await page.click('#if button[type=submit]');
    await page.locator('#igrid .err').waitFor();
    check((await page.locator('#ik .kpi').count()) === 0, `${w}: when the database fails, no numbers are shown`);
    down = false;
    await page.close();
  }
  // the switch off: no tab
  env = { ...env, SALES_INTEL: '' };
  const p = await browser.newPage();
  await p.goto(base + '/admin'); await p.fill('#pw', PW); await p.click('button[type=submit]'); await p.waitForURL('**/admin');
  check((await p.locator('#t-intel').count()) === 0, 'with the switch off the tab is not there');
  await p.close();
} catch (e) {
  failures.push('stopped early: ' + e.message.split('\n')[0]);
} finally {
  await browser.close();
  server.close();
}
const real = errors.filter((e) => !/Failed to load resource.*(503|429)/.test(e));
check(!real.length, 'no script errors in the page: ' + real.join(' | '));
if (failures.length) { console.error('✗ sales intelligence browser checks failed:\n  - ' + failures.join('\n  - ')); process.exit(1); }
console.log('✓ sales intelligence browser checks passed');
