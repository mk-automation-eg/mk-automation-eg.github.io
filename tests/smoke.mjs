// Smoke test for the published site: serves the folder locally and checks both
// languages on phone and desktop widths. Run with `npm test` after `npm run build`.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };

const server = createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (/[\\/]$/.test(p)) p += 'index.html'; // normalize() turns '/' into '\' on Windows
  try {
    const body = await readFile(join(root, p));
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);

const browser = await chromium.launch();
// tests never reach the real GoatCounter or Mario's real Worker: the counting script is an empty file (the analytics
// test mocks it) and the Worker answers with no reply, so Mario uses his built-in replies and nothing is sent
const MARIO_HOST = 'https://mk-mario.mk-automation.workers.dev';
const noCounter = async (c) => {
  await c.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await c.route(MARIO_HOST + '/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{}' }));
};
const openContext = browser.newContext.bind(browser);
browser.newContext = async (o) => { const c = await openContext(o); await noCounter(c); return c; };
browser.newPage = async (o) => { const c = await browser.newContext(o); const p = await c.newPage(); p.on('close', () => c.close()); return p; };
for (const path of ['/', '/ar/']) {
  for (const width of [320, 390, 1366]) {
    const where = `${path} @${width}`;
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(base)) errors.push('failed ' + r.url()); });
    page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    await page.route('https://api.web3forms.com/**', async (r) => {
      await r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
    });
    await page.goto(base + path, { waitUntil: 'load' });

    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > width) fail(where, `page scrolls sideways (${sw}px)`);
    const off = await page.evaluate(() => {
      const [logo, wrap] = ['.s-header .s-logo', '.s-header .s-wrap'].map((q) => document.querySelector(q).getBoundingClientRect());
      return Math.abs(document.dir === 'rtl' ? wrap.right - logo.right : logo.left - wrap.left);
    });
    if (off > 1) fail(where, `the logo stands ${Math.round(off)}px away from the edge of the header`);

    const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !document.getElementById(h.slice(1))));
    if (missing.length) fail(where, 'links to missing ids ' + [...new Set(missing)].join(' '));

    const h1 = await page.locator('h1').count();
    if (h1 !== 1) fail(where, `${h1} h1 elements`);

    // every demo opens and draws something
    const tabs = await page.$$eval('#tabs [role=tab]', (t) => t.map((b) => b.dataset.k));
    if (tabs.length < 13) fail(where, `only ${tabs.length} demos in the picker`);
    for (const k of tabs) {
      await page.click(`#tabs [role=tab][data-k="${k}"]`);
      await page.waitForTimeout(260);
      const ok = await page.evaluate((k) => {
        const t = document.querySelector(`#tabs [data-k="${k}"]`);
        return t.getAttribute('aria-selected') === 'true' && document.querySelector('#dstage').children.length > 0;
      }, k);
      if (!ok) fail(where, `demo ${k} did not open`);
      const dw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (dw > width) fail(where, `demo ${k} makes the page scroll sideways (${dw}px)`);
    }
    // clicking every button in the operations demo must not throw
    await page.click('#tabs [role=tab][data-k="ops"]');
    await page.waitForTimeout(300);
    for (let i = 0; i < 12; i++) {
      const b = await page.$('#dstage button:not([disabled]):not([data-a="reset"]):not(.done)');
      if (!b) break;
      await b.click().catch(() => {});
      await page.waitForTimeout(150);
    }

    if (width === 390) {
      // one project form on the site: the home page has none of its own and leads to the contact page,
      // and what the visitor wrote to Mario arrives there as the description
      if (await page.locator('form[action*="web3forms"]').count()) fail(where, 'home page has its own project form');
      if (!(await page.getAttribute('#contact .hp-final .s-btn.primary', 'href')).endsWith('/contact/')) fail(where, 'home contact button does not lead to the contact page');
      // Mario steps aside on phones while the hero is on screen or the reader scrolls down; open him directly
      await page.evaluate(() => document.querySelector('#mbtn').click());
      await page.waitForSelector('#mchips [data-act]'); // his greeting has finished
      await page.fill('#mtext', 'zzqx 4711 qwv');
      await page.press('#mtext', 'Enter');
      await page.click('#mchips [data-act="contact:-1"]');
      await page.waitForURL('**/contact/');
      if (!(await page.inputValue('#cDesc')).includes('zzqx 4711 qwv')) fail(where, 'what the visitor wrote to Mario did not reach the contact form');
      if (await page.evaluate(() => sessionStorage.getItem('mk-desc'))) fail(where, 'Mario note kept after it was used');
    }

    if (errors.length) fail(where, 'errors: ' + [...new Set(errors)].join(' | '));
    await page.close();
  }
}
// the retired website examples page leads to the web solution page
for (const pre of ['', '/ar']) {
  const page = await browser.newPage();
  await page.goto(`${base}${pre}/websites/`);
  await page.waitForURL(`${base}${pre}/solutions/web-mobile/`, { timeout: 5000 }).catch(() => fail(pre + '/websites/', 'does not lead to the web solution page'));
  await page.close();
}

// inner pages: no errors, one h1, no sideways scroll, every page in both languages
const slugs = ['custom-software', 'erp-odoo', 'ai-agents', 'business-automation', 'web-mobile', 'business-intelligence', 'system-integration'];
const industries = ['retail', 'healthcare', 'manufacturing', 'logistics', 'hospitality', 'services', 'education', 'enterprise'];
const cases = ['crm', 'retail-pos', 'retail-erp', 'hr-payroll', 'accounting', 'mfg-erp', 'mgmt-agent', 'order-agents', 'smb-erp', 'web-apps', 'rag-engine', 'odoobot', 'rasa-bot'];
const inner = ['/solutions/', ...slugs.map((s) => `/solutions/${s}/`), '/industries/', ...industries.map((d) => `/industries/${d}/`), '/projects/', ...cases.map((c) => `/projects/${c}/`), '/about/', '/contact/', '/privacy/',
  '/solutions/ai-agents-for-erp/', '/egypt/', '/pricing/', '/tools/erp-readiness/', '/tools/roi-calculator/', '/insights/',
  ...['odoo-community-vs-enterprise', 'whatsapp-ai-agents-vs-chatbots', 'estimating-custom-software-cost', 'when-you-need-a-custom-erp', 'ai-agents-inside-odoo', 'replacing-excel-with-erp', 'odoo-multi-branch'].map((a) => `/insights/${a}/`)];
for (const path of [...inner, ...inner.map((p) => '/ar' + p)]) {
  for (const width of [320, 1366]) {
    const where = `${path} @${width}`;
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // the mocked Web3Forms failure is deliberate; the browser logs it as a console error
    page.on('console', (m) => { if (m.type() === 'error' && !(m.location().url || '').startsWith('https://api.web3forms.com')) errors.push(m.text()); });
    page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    let sent = null, failMode = false;
    await page.route('https://api.web3forms.com/**', async (r) => {
      sent = (r.request().postDataBuffer() || '').toString();
      // like the real Web3Forms API, allow the cross-origin read; tests never reach the real endpoint
      await r.fulfill({ status: failMode ? 500 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: failMode ? '{"success":false}' : '{"success":true}' });
    });
    await page.goto(base + path, { waitUntil: 'load' });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > width) fail(where, `page scrolls sideways (${sw}px)`);
    const h1 = await page.locator('h1').count();
    if (h1 !== 1) fail(where, `${h1} h1 elements`);
    if (width === 320) {
      await page.click('#menuBtn');
      if (!(await page.isVisible('#nav a'))) fail(where, 'phone menu does not open');
    }
    if (path.endsWith('/projects/')) {
      await page.selectOption('#fSol', 'ai-agents');
      const shown = await page.$$eval('#pjList .pj', (c) => c.filter((x) => !x.hidden).length);
      if (!shown || shown === (await page.locator('#pjList .pj').count())) fail(where, `solution filter shows ${shown} projects`);
    }
    if (path.endsWith('/ai-agents-for-erp/') && width === 1366) {
      // play the quotation demo to the end, including the confirmation
      await page.click('.cd-tab[data-cd="cd-quote"]');
      for (let k = 0; k < 10; k++) {
        const next = page.locator('#cd-quote .cd-next');
        if (await next.isVisible()) { await next.click(); continue; }
        const ok = page.locator('#cd-quote .cd-m.in .cd-ok:not([disabled])');
        if (await ok.count()) { await ok.first().click(); continue; }
        break;
      }
      const shown = await page.locator('#cd-quote .cd-m.in').count(), total = await page.locator('#cd-quote .cd-m').count();
      if (shown !== total) fail(where, `quotation demo stopped at message ${shown} of ${total}`);
    }
    if (path.endsWith('/erp-readiness/') && width === 1366) {
      const qs = await page.locator('.rd-q').count();
      for (let i = 0; i < qs; i++) await page.check(`input[name="q${i}"][value="${i % 3}"]`);
      await page.click('#rdForm button[type=submit]');
      if (!(await page.isVisible('#rdOut')) || !(await page.locator('#rdAreas li').count())) fail(where, 'readiness results not shown');
    }
    if (path.endsWith('/roi-calculator/') && width === 1366) {
      await page.fill('#roi-emp', '2'); await page.fill('#roi-tasks', '10'); await page.fill('#roi-min', '6'); await page.fill('#roi-days', '20'); await page.fill('#roi-cost', '50');
      const m = (await page.textContent('#roiM')).replace(/[^0-9]/g, '');
      if (m !== '40') fail(where, `calculator shows ${m} monthly hours, expected 40`);
    }
    if (path.endsWith('/contact/') && width === 1366) {
      const ar = path.startsWith('/ar/');
      // an empty form shows an error next to each of the five required fields, none for the optional email, and sends nothing
      await page.click('#pjForm button[type=submit]');
      for (const id of ['eCName', 'eCPhone', 'eCNeed', 'eCDesc']) if (!(await page.textContent('#' + id))) fail(where, `no error next to ${id.slice(2)}`);
      if (await page.textContent('#eCEmail')) fail(where, 'optional email shows an error when empty');
      if (sent !== null) fail(where, 'empty form was sent');
      // optional fields: the exact branch ranges and the "not sure" service option exist
      const opts = await page.evaluate(() => [...document.querySelectorAll('#cBranches option')].map((o) => o.value).filter(Boolean));
      const wantBranches = ar ? ['1', '2-5', '6-19', '20 أو أكتر'] : ['1', '2-5', '6-19', '20+'];
      if (JSON.stringify(opts) !== JSON.stringify(wantBranches)) fail(where, 'branch ranges are ' + JSON.stringify(opts));
      if (!(await page.locator('#cNeed option[value="not-sure"]').count())) fail(where, 'no "not sure yet" service option');
      // a failed send keeps what was typed and offers WhatsApp with the same details
      await page.fill('#cName', 'Smoke test');
      await page.fill('#cCompany', 'Test Co');
      await page.fill('#cPhone', '+20 100 000 0000');
      await page.selectOption('#cNeed', 'not-sure');
      await page.fill('#cDesc', 'Testing the project form');
      while (await page.evaluate(() => performance.now()) < 3000) await page.waitForTimeout(200);
      failMode = true;
      await page.click('#pjForm button[type=submit]');
      await page.waitForSelector('#pjStatus.bad', { timeout: 5000 }).catch(() => fail(where, 'no error message on a failed send'));
      if ((await page.inputValue('#cName')) !== 'Smoke test' || (await page.inputValue('#cDesc')) !== 'Testing the project form') fail(where, 'typed details were lost after a failed send');
      const wa = await page.getAttribute('#pjStatus a.fs-wa', 'href').catch(() => null);
      if (!wa || !wa.startsWith('https://wa.me/') || !decodeURIComponent(wa).includes('Testing the project form')) fail(where, 'no WhatsApp fallback with the details: ' + wa);
      // a confirmed send with only the five required fields succeeds; empty optional fields are not sent
      failMode = false; sent = null;
      await page.evaluate(() => { document.querySelector('#pjStatus').hidden = true; });
      await page.click('#pjForm button[type=submit]');
      await page.waitForSelector('#pjStatus.ok', { timeout: 5000 }).catch(() => fail(where, 'no success message'));
      let body = null; try { body = JSON.parse(sent); } catch { fail(where, 'form is not sent as JSON'); }
      if (body) {
        for (const k of ['access_key', 'name', 'company', 'phone', 'solution', 'message']) if (!body[k]) fail(where, `sent without ${k}`);
        if (body.solution !== 'not-sure') fail(where, 'service choice not sent');
        for (const k of ['email', 'branches', 'current_system', 'timeline', 'industry']) if (k in body) fail(where, `empty optional ${k} was sent`);
      }
      if ((await page.inputValue('#cName')) !== '') fail(where, 'form not cleared after a confirmed send');
    }
    if (errors.length) fail(where, 'errors: ' + [...new Set(errors)].join(' | '));
    await page.close();
  }
}

// contact form, case by case, in both languages, against a mocked Web3Forms (the real endpoint is never called)
for (const [pre, width] of [['', 1366], ['/ar', 1366], ['/ar', 390], ['', 390]]) {
  const where = `${pre}/contact/ form @${width}`;
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let mode = 'ok', calls = 0, body = null;
  await page.route('https://api.web3forms.com/**', async (r) => {
    calls++; body = JSON.parse(r.request().postData() || '{}');
    if (mode === 'offline') return r.abort('internetdisconnected');
    if (mode === 'slow') await new Promise((res) => setTimeout(res, 600));
    await r.fulfill({ status: mode === 'down' ? 500 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: mode === 'down' ? '{"success":false}' : '{"success":true}' });
  });
  await page.goto(`${base}${pre}/contact/?need=erp-odoo`, { waitUntil: 'load' });
  // a valid ?need= preselects the service; the visitor can still change it
  if ((await page.inputValue('#cNeed')) !== 'erp-odoo') fail(where, 'service not preselected from the link');
  const valid = { '#cName': 'Form Test', '#cCompany': 'Test Co', '#cPhone': '+20 100 000 0000', '#cDesc': 'Testing every case of the form' };
  const fillValid = async () => { for (const [k, v] of Object.entries(valid)) await page.fill(k, v); await page.selectOption('#cNeed', 'not-sure'); };
  const submit = async () => { await page.click('#pjForm button[type=submit]'); await page.waitForTimeout(250); };
  while (await page.evaluate(() => performance.now()) < 3000) await page.waitForTimeout(200);
  // each required field missing on its own: an error next to it, focus moves there, nothing is sent
  for (const [sel, err] of [['#cName', 'eCName'], ['#cPhone', 'eCPhone'], ['#cNeed', 'eCNeed'], ['#cDesc', 'eCDesc']]) {
    await fillValid();
    if (sel === '#cNeed') await page.selectOption(sel, ''); else await page.fill(sel, '');
    await submit();
    if (!(await page.textContent('#' + err))) fail(where, `no error when ${sel} is empty`);
    if ((await page.getAttribute(sel, 'aria-invalid')) !== 'true') fail(where, `${sel} not marked invalid`);
    if (!(await page.evaluate((s) => document.activeElement === document.querySelector(s), sel))) fail(where, `focus not moved to ${sel}`);
  }
  // the company name is optional: left empty, it is never marked as an error
  await fillValid(); await page.fill('#cCompany', ''); await page.fill('#cPhone', '12ab'); await submit();
  if ((await page.getAttribute('#cCompany', 'aria-invalid')) === 'true') fail(where, 'empty company marked invalid');
  // a wrong phone and a wrong optional email are caught; the email error opens "More details"
  await fillValid(); await page.fill('#cPhone', '12ab'); await submit();
  if (!(await page.textContent('#eCPhone'))) fail(where, 'short phone number accepted');
  await fillValid(); await page.click('#pjForm details.more summary'); await page.fill('#cEmail', 'not-an-email');
  await page.click('#pjForm details.more summary'); await submit();
  if (!(await page.textContent('#eCEmail')) || !(await page.evaluate(() => document.querySelector('#cEmail').closest('details').open))) fail(where, 'invalid email accepted or hidden');
  if (calls) fail(where, `an invalid form was sent ${calls} times`);
  // no connection: failure message, details kept, WhatsApp fallback carries them
  await page.fill('#cEmail', ''); mode = 'offline'; await submit();
  await page.waitForSelector('#pjStatus.bad', { timeout: 5000 }).catch(() => fail(where, 'no error message when offline'));
  if ((await page.inputValue('#cDesc')) !== valid['#cDesc']) fail(where, 'details lost when offline');
  const wa = await page.getAttribute('#pjStatus a.fs-wa', 'href').catch(() => null);
  if (!wa || !decodeURIComponent(wa).includes(valid['#cDesc'])) fail(where, 'no WhatsApp fallback when offline');
  // a double click sends once; the button is disabled while sending; success only after the endpoint confirms
  mode = 'slow'; calls = 0;
  await page.fill('#cEmail', 'test@example.com');
  for (const [sel, v] of [['#cIndustry', 1], ['#cBranches', 2], ['#cSystem', 1], ['#cTime', 1]]) await page.selectOption(sel, { index: v });
  await page.dblclick('#pjForm button[type=submit]');
  if (!(await page.isDisabled('#pjForm button[type=submit]'))) fail(where, 'button not disabled while sending');
  if (await page.locator('#pjStatus.ok').isVisible()) fail(where, 'success shown before the endpoint answered');
  await page.waitForSelector('#pjStatus.ok', { timeout: 5000 }).catch(() => fail(where, 'no success message'));
  if (calls !== 1) fail(where, `double click sent ${calls} requests`);
  for (const k of ['email', 'industry', 'branches', 'current_system', 'timeline']) if (!body || !body[k]) fail(where, `optional ${k} not sent when filled`);
  if (body && body.solution !== 'not-sure') fail(where, 'the visitor’s own service choice was overridden');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  if (sw > width) fail(where, `page scrolls sideways (${sw}px)`);
  // an unknown ?need= is ignored
  await page.goto(`${base}${pre}/contact/?need=%22%3E%3Cb%3Ex`, { waitUntil: 'load' });
  if ((await page.inputValue('#cNeed')) !== '') fail(where, 'unknown service in the link was selected');
  if (errors.length) fail(where, 'errors: ' + [...new Set(errors)].join(' | '));
  await page.close();
}

// analytics: a mocked GoatCounter records every event; each action must count exactly once and carry no personal data
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  await ctx.addInitScript(() => {
    const read = () => JSON.parse(sessionStorage.getItem('__gc') || '[]');
    window.goatcounter = { count: (o) => { const a = read(); a.push(o.path); sessionStorage.setItem('__gc', JSON.stringify(a)); } };
    // keep WhatsApp and email links from leaving the page during the test
    addEventListener('click', (e) => { if (e.target.closest('a[href^="mailto:"], a[href^="https://wa.me/"]')) e.preventDefault(); }, true);
  });
  let failMode = false;
  await ctx.route('https://api.web3forms.com/**', (r) => r.fulfill({ status: failMode ? 500 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: failMode ? '{"success":false}' : '{"success":true}' }));
  const page = await ctx.newPage();
  const events = async () => page.evaluate(() => JSON.parse(sessionStorage.getItem('__gc') || '[]'));
  const count = (list, name) => list.filter((x) => x === name).length;
  const expectOnce = async (name, where) => { const n = count(await events(), name); if (n !== 1) fail('analytics ' + where, `${name} counted ${n} times`); };
  const settle = () => page.waitForTimeout(300);

  await page.goto(base + '/', { waitUntil: 'load' });
  await page.click('#tabs .tab[data-k="retail"]'); await settle();
  await expectOnce('demo-open:retail', 'home demo tab');
  await page.click('#tabs .tab[data-k="hr"]'); await settle();
  await expectOnce('demo-open:hr', 'home demo tab');
  // the HR demo: the month cannot be confirmed while a payslip is flagged, and an approved permission reaches the net
  {
    const hr = page.locator(".hrx"), net = () => hr.locator(".hx-tot .s3 b").innerText(), tap = (q) => hr.locator(q).first().click();
    const before = await net();
    await tap("[data-act=whyCut]");
    if (!(await hr.locator(".hx-say").isVisible())) fail("HR demo", "the first screen's button does not open the explanation");
    await tap("[data-act=go][data-v=run]");
    await tap("[data-act=confirm]");
    if (!(await hr.locator(".hx-note.warn").count())) fail("HR demo", "confirmed with a payslip still flagged");
    await tap("[data-act=go][data-v=att]"); await tap("[data-act=permit]"); await tap("[data-act=go][data-v=run]"); await tap("[data-act=recalc]");
    if ((await net()) === before) fail("HR demo", "an approved permission did not change the net");
    await tap("[data-act=slip]");
    if ((await hr.locator(".hx-why li small").count()) !== (await hr.locator(".hx-why li").count()) || !(await hr.locator(".hx-why li").count())) fail("HR demo", "a deduction has no reason and legal basis");
    await tap("[data-v=calc]");
    for (const i of [0, 1, 2, 4, 5, 6, 3]) { await tap(`[data-act=explain][data-v="${i}"]`); const said = await hr.locator(".hx-say").innerText(); if (/[{}]|undefined|NaN/.test(said) || said.length < 40) fail("HR demo", `payslip line ${i} is not explained: ${said}`); }
    await tap("[data-act=reviewed]"); await tap("[data-act=confirm]");
    if (!(await hr.locator(".hx-note.good").count())) fail("HR demo", "the month was not confirmed after the review");
  }
  await page.click('#heroWa'); await settle();
  await expectOnce('whatsapp-click:/', 'home WhatsApp');
  await page.click('#hero .s-btn.primary'); await page.waitForURL('**/contact/'); await page.waitForLoadState('load');
  await expectOnce('cta-primary:/', 'home main button');

  await page.focus('#cName'); await page.focus('#cCompany'); await settle();
  await expectOnce('form-start:/contact/', 'contact form');
  await page.fill('#cName', 'Analytics Person'); await page.fill('#cCompany', 'Secret Co'); await page.fill('#cPhone', '+20 111 222 3333');
  await page.selectOption('#cNeed', 'erp-odoo'); await page.fill('#cDesc', 'Private challenge text');
  while (await page.evaluate(() => performance.now()) < 3000) await page.waitForTimeout(200);
  failMode = true; await page.click('#pjForm button[type=submit]'); await page.waitForSelector('#pjStatus.bad'); await settle();
  await expectOnce('form-error:/contact/', 'contact form failure');
  if (count(await events(), 'form-submit:/contact/')) fail('analytics contact form', 'form-submit counted on a failed send');
  failMode = false; await page.click('#pjForm button[type=submit]'); await page.waitForSelector('#pjStatus.ok'); await settle();
  await expectOnce('form-submit:/contact/', 'contact form success');
  await page.click('.s-reach a[href^="mailto:"]'); await settle();
  await expectOnce('email-click:/contact/', 'contact email');

  await page.goto(base + '/ar/solutions/erp-odoo/', { waitUntil: 'load' }); await settle();
  await expectOnce('service-view:/ar/solutions/erp-odoo/', 'service page');
  await page.goto(base + '/projects/retail-erp/', { waitUntil: 'load' }); await settle();
  await expectOnce('case-study-open:/projects/retail-erp/', 'case study');
  await page.goto(base + '/solutions/ai-agents-for-erp/', { waitUntil: 'load' });
  await page.click('.cd-next >> visible=true'); await settle();
  const ai = (await events()).filter((x) => x.startsWith('demo-open:') && !['demo-open:retail', 'demo-open:hr'].includes(x));
  if (ai.length !== 1) fail('analytics AI page demo', `demo-open counted ${ai.length} times`);

  const all = await events();
  const leaks = all.filter((x) => /Analytics Person|Secret Co|111 222|Private challenge|@/.test(x));
  if (leaks.length) fail('analytics', 'personal data in events: ' + leaks.join(', '));
  if (!all.every((x) => /^[a-z-]+(:[\w/-]+)*$/.test(x))) fail('analytics', 'unexpected event names: ' + all.join(', '));
  // field speed: graded LCP and CLS reach the counter when a page is hidden, as grades only
  for (const v of ["lcp", "cls"]) if (!all.some((x) => new RegExp(`^vital:${v}:(good|needs-work|poor):/`).test(x))) fail("analytics", `no ${v} grade sent`);
  await ctx.close();
  // live counting is on with the owner's GoatCounter code, and the privacy page says so
  for (const p of ['index.html', 'ar/index.html', 'contact/index.html']) if (!(await readFile(join(root, p), 'utf8')).includes('data-goatcounter="https://mkautomation.goatcounter.com/count"')) fail(p, 'GoatCounter script missing');
  for (const p of ['privacy/index.html', 'ar/privacy/index.html']) if (!(await readFile(join(root, p), 'utf8')).includes('GoatCounter')) fail(p, 'privacy page does not mention GoatCounter');
}

// Mario is on the inner pages too: he shows once the page is ready, opens, answers, and offers a demo as a button
for (const [path, width] of [['/solutions/', 1366], ['/ar/projects/', 1366], ['/ar/pricing/', 390], ['/ar/contact/', 390]]) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  let asked = 0;
  await ctx.route(MARIO_HOST + '/**', (r) => { asked++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply: 'Try it here.\nGO: /#demo-retail' }) }); });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(path, 'Mario on an inner page: ' + e.message));
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForSelector('#mario:not([hidden])', { timeout: 8000 }).catch(() => fail(path, 'Mario did not appear'));
  if (path === '/ar/contact/' && await page.evaluate(() => document.getElementById('mario').classList.contains('away'))) await page.evaluate(() => document.getElementById('mario').classList.remove('away'));
  await page.click('#mbtn');
  await page.fill('#mtext', 'I run shops');
  await page.press('#mtext', 'Enter');
  await page.locator('#mchips [data-act="demo:retail"]').waitFor({ timeout: 8000 }).catch(() => fail(path, 'Mario did not offer the demo as a button'));
  // asked while Mario was still greeting: the greeting's buttons must not replace the demo button
  await page.waitForTimeout(1500);
  if (!(await page.locator('#mchips [data-act="demo:retail"]').count())) fail(path, 'the greeting replaced the demo button');
  if (asked !== 1) fail(path, `one question reached Mario ${asked} times`);
  if (new URL(page.url()).pathname !== path) fail(path, 'the visitor was moved to another page in the middle of the chat');
  await page.click('#mchips [data-act="demo:retail"]');
  await page.waitForURL('**/#demo-retail', { timeout: 8000 }).catch(() => fail(path, 'the demo button did not open the demo'));
  await ctx.close();
}

// industry pages wrap their sections in a box of their own: the lower ones wait for layout there too, the hero does not
for (const path of ['/industries/manufacturing/', '/ar/industries/manufacturing/']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + path, { waitUntil: 'load' });
  const cv = await page.$$eval('.ind-page > section', (x) => x.map((e) => getComputedStyle(e).contentVisibility));
  if (cv.length < 2 || cv[0] !== 'visible' || cv.slice(1).some((v) => v !== 'auto')) fail(path, 'section layout order is ' + cv.join());
  await page.close();
}

// home: a short page (the buyer journey in seven sections, no labels above the headings, the first section drawn
// at once and no section hidden; the ones below may wait for layout until they come near), three questions closed by default, each opening and closing from the keyboard
for (const path of ['/', '/ar/']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + path, { waitUntil: 'load' });
  const ids = await page.$$eval('main > section', (x) => x.map((e) => e.id));
  if (ids.join() !== 'hero,services,demos,work,odoo,faq,contact') fail(path, 'home sections are ' + ids.join());
  if (await page.locator('main .s-kicker, main .s-eyebrow').count()) fail(path, 'a label sits above a home heading');
  if (await page.$$eval('main > section', (x) => x.some((e) => getComputedStyle(e).contentVisibility === 'hidden' || (getComputedStyle(e).contentVisibility === 'auto' && e.id === 'hero')))) fail(path, 'a home section is hidden, or the hero is drawn only when it comes near');
  const faq = page.locator('#faq .s-faq details');
  if ((await faq.count()) !== 3) fail(path, `${await faq.count()} home questions, expected 3`);
  if (await page.locator('#faq .s-faq details[open]').count()) fail(path, 'a home question is open by default');
  await page.focus('#faq summary');
  await page.keyboard.press('Enter');
  if (!(await faq.first().evaluate((d) => d.open))) fail(path, 'Enter does not open a question');
  await page.keyboard.press('Space');
  if (await faq.first().evaluate((d) => d.open)) fail(path, 'Space does not close a question');
  // "3 of 6": the stories shown, and a link to the section that really holds all the client case studies
  const shown = await page.locator('#work .story').count();
  const all = page.locator('#work .pg-all a');
  const total = (await all.textContent()).match(/\d+/)[0];
  if (!(await page.textContent('#work .s-head p:not(.s-kicker)')).includes(`${shown}`) || !(await all.getAttribute('href')).endsWith('/projects/#live')) fail(path, 'work section does not say how many of the case studies it shows');
  await all.click(); await page.waitForURL('**/projects/#live');
  const live = await page.locator('#live .pj').count();
  if (String(live) !== total) fail(path, `projects page holds ${live} client case studies, the home page says ${total}`);
  await page.close();
}

// Mario: with the AI Worker switched on he answers from it and keeps the conversation; when it fails he says so and
// offers the team. The Worker is mocked; the published site points at the real one.
for (const path of ['/', '/ar/']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true });
  let mode = 'ok', got = null;
  await ctx.route('https://mario.test/**', (r) => {
    got = JSON.parse(r.request().postData());
    return mode === 'ok'
      ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply: 'رد تجريبي <b>من غير HTML</b>\nSHOW: /projects/retail-erp/ /#demo-retail /projects/x"><img/ https://evil.test/' }) })
      : r.fulfill({ status: 503, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"error":"unavailable"}' });
  });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  if ((await page.getAttribute('#mario', 'data-api')) !== MARIO_HOST + '/chat') fail(path, 'Mario AI is not switched on in the published build');
  await page.evaluate(() => { document.getElementById('mario').dataset.api = 'https://mario.test/chat'; });
  await page.click('#mbtn');
  await page.locator('.mchip[data-act="ask:1"]').waitFor({ timeout: 8000 }); // the greeting has finished typing
  await page.fill('#mtext', 'عندي 5 فروع ومحتاج نظام مخزون');
  await page.press('#mtext', 'Enter');
  await page.waitForFunction(() => [...document.querySelectorAll('#mmsgs .mm:not(.me):not(.typing)')].some((m) => m.textContent.includes('رد تجريبي')), null, { timeout: 8000 }).catch(() => fail(path, 'Mario did not show the AI reply'));
  if (!got || got.messages.at(-1).content !== 'عندي 5 فروع ومحتاج نظام مخزون') fail(path, 'Mario did not send the question');
  if (await page.locator('#mmsgs b').count()) fail(path, 'Mario rendered HTML from the AI reply');
  // "SHOW:" becomes buttons for known pages only, and the line itself is never shown
  const pre = path === '/ar/' ? '/ar' : '';
  if (await page.locator('#mmsgs').getByText('SHOW:').count()) fail(path, 'Mario showed the SHOW line');
  // only an in-page demo becomes a button; nothing in the AI reply sends the visitor off to a page or the form
  await page.locator('.mchip[data-act="demo:retail"]').waitFor({ timeout: 8000 }).catch(() => fail(path, 'no button for the matching demo'));
  if (await page.locator(`#mchips .mchip[data-act^="go:"], #mchips .mchip[data-act^="contact:"]`).count()) fail(path, 'an AI reply offered a button that leaves the chat');
  void pre;
  if (await page.locator('.mchip img, .mchip[data-act*="evil"], .mchip[data-act*="/x"]').count()) fail(path, 'Mario made a button from an unknown path');
  await page.fill('#mtext', 'وكام بياخد وقت؟');
  await page.press('#mtext', 'Enter');
  await page.waitForTimeout(1500);
  if (!got || got.messages.length !== 3 || got.messages[1].role !== 'assistant') fail(path, 'Mario did not keep the conversation');
  mode = 'down';
  const before = await page.locator('#mmsgs .mm:not(.me)').count();
  await page.fill('#mtext', 'demo');
  await page.press('#mtext', 'Enter');
  await page.waitForTimeout(2500);
  if ((await page.locator('#mmsgs .mm:not(.me):not(.typing)').count()) <= before) fail(path, 'Mario gave no answer when the AI was down');
  // Mario 3.0: no scripted reply passed off as an answer; he says the AI is down, and the team is one tap away
  // with the question kept for the form
  const down = path === '/ar/' ? 'مشكلة تقنية مؤقتة' : 'temporary technical problem';
  await page.waitForFunction((d) => [...document.querySelectorAll('#mmsgs .mm:not(.me)')].some((m) => m.textContent.includes(d)), down, { timeout: 8000 }).catch(() => fail(path, 'Mario did not say plainly that the AI is down'));
  if (!(await page.locator('#mchips [data-act="contact:-1"]').count()) || !(await page.locator('#mchips a[href^="https://wa.me/"]').count())) fail(path, 'with the AI down, the form and WhatsApp were not offered');
  if (!(await page.locator('#mchips [data-act="retry"]').count())) fail(path, 'with the AI down, there is no button to try again');
  await page.click('#mchips [data-act="retry"]');
  await page.locator('#mmsgs .mm:not(.me)').filter({ hasText: down }).nth(1).waitFor({ timeout: 8000 }).catch(() => fail(path, 'retry did not ask again'));
  await page.click('#mchips [data-act="contact:-1"]');
  await page.waitForURL('**/contact/').catch(() => fail(path, 'the form button did not open the contact page'));
  const desc = await page.inputValue('#cDesc').catch(() => '');
  if (!desc.includes('demo')) fail(path, 'the question asked while the AI was down did not reach the form');
  if (desc.split('demo').length > 2) fail(path, 'a retried question reached the form twice');
  await ctx.close();
}

// phones: the menu and Mario's sheet hold the page still and take the focus
for (const path of ['/', '/ar/', '/contact/', '/ar/projects/']) {
  const where = `${path} phone`;
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + path, { waitUntil: 'load' });
  const locked = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === 'hidden');
  await page.click('#menuBtn');
  if (!(await locked())) fail(where, 'open menu: the page scrolls');
  if (!(await page.evaluate(() => document.activeElement.closest('#nav')))) fail(where, 'open menu does not take the focus');
  await page.keyboard.press('Escape');
  if ((await locked()) || !(await page.evaluate(() => document.activeElement.id === 'menuBtn'))) fail(where, 'Escape does not close the menu');
  await page.click('#menuBtn');
  await page.mouse.click(195, 800);
  if (await locked()) fail(where, 'a tap outside does not close the menu');
  if (await page.locator('#mbtn').count()) {
    await page.click('#mbtn');
    await page.waitForTimeout(500);
    if (!(await locked())) fail(where, 'open Mario: the page scrolls');
    for (let k = 0; k < 14; k++) {
      await page.keyboard.press('Tab');
      if (!(await page.evaluate(() => document.activeElement.closest('#mpanel')))) { fail(where, 'Tab leaves the Mario sheet'); break; }
    }
    if (!(await page.isVisible('#mactWa')) || !(await page.isVisible('#mactCt'))) fail(where, 'Mario has no way to the team');
    await page.keyboard.press('Escape');
    if (await locked()) fail(where, 'the page stays locked after Mario closes');
  }
  await page.close();
}

// Mario stays with the reader on phones: visible while they scroll down, floating along, then still again
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(base + '/ar/', { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(150);
  const during = await page.evaluate(() => { const m = document.getElementById('mario'); return { away: m.classList.contains('away'), scrolling: m.classList.contains('scrolling') }; });
  if (during.away) fail('/ar/ mario scroll', 'Mario hid while the reader scrolled down');
  if (!during.scrolling) fail('/ar/ mario scroll', 'Mario did not float along while the page scrolled');
  await page.waitForTimeout(800);
  if (await page.evaluate(() => document.getElementById('mario').classList.contains('scrolling'))) fail('/ar/ mario scroll', 'Mario kept floating after scrolling stopped');
  if (await page.isHidden('#mbtn')) fail('/ar/ mario scroll', 'Mario is not on screen after scrolling down');
  await ctx.close();
}

// Mario acts: "GO:" opens the matching demo and points at it; "LEAD:" shows the request to confirm, nothing is sent
// before the visitor agrees, and "sent" is said only after a real success (Web3Forms and the Worker are mocked)
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true });
  let reply = '', sentForm = null, sentLead = null, formOk = true;
  await ctx.route('https://mario.test/**', (r) => {
    if (r.request().url().endsWith('/lead')) { sentLead = JSON.parse(r.request().postData()); return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }); }
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply }) });
  });
  await ctx.route('https://api.web3forms.com/**', (r) => { sentForm = JSON.parse(r.request().postData()); return r.fulfill({ status: formOk ? 200 : 500, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ success: formOk }) }); });
  const page = await ctx.newPage();
  await page.goto(base + '/ar/', { waitUntil: 'load' });
  await page.evaluate(() => { document.getElementById('mario').dataset.api = 'https://mario.test/chat'; });
  const ask = async (q, text) => { reply = text; await page.fill('#mtext', q); await page.press('#mtext', 'Enter'); };
  await page.click('#mbtn');
  await page.locator('.mchip[data-act="ask:1"]').waitFor({ timeout: 8000 });
  await ask('وريني نظام المصانع', 'تعالى أوريك، هفتحلك العرض دلوقتي.\nGO: /#demo-factory');
  await page.waitForTimeout(4500);
  if ((await page.locator('#tabs .tab[aria-selected="true"]').getAttribute('data-k')) !== 'factory') fail('/ar/ mario go', 'Mario did not open the factory demo');
  await page.waitForTimeout(2000);
  const [demosTop, pad] = await page.evaluate(() => [document.getElementById('dpanel').getBoundingClientRect().top, (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(document.getElementById('dpanel')).scrollMarginTop) || 0)]);
  if (Math.abs(demosTop - pad) > 60) fail('/ar/ mario go', `the opened demo is not on screen after Mario opened it (top ${Math.round(demosTop)}px, expected ${pad}px)`);
  if (!(await page.isHidden('#mpanel'))) fail('/ar/ mario go', 'the chat did not step aside');
  if (!(await page.locator('#mbub').textContent()).includes('جرّب السيستم هنا') || await page.isHidden('#mbub')) fail('/ar/ mario go', 'Mario did not point at the demo');
  if (await page.locator('#mmsgs').getByText('GO:').count()) fail('/ar/ mario go', 'the GO line was shown');
  // the same lines written at the end of a sentence, with a page path in GO, are taken out too and open nothing
  await page.click('#mbtn');
  await ask('طب والمصانع؟', 'تحب أوريك؟ SHOW: /projects/mfg-erp/ GO: /solutions/web-mobile/');
  await page.waitForTimeout(3500);
  if (await page.locator('#mmsgs').getByText(/SHOW:|GO:/).count()) fail('/ar/ mario go', 'an inline SHOW or GO line was shown');
  if (await page.isHidden('#mpanel')) fail('/ar/ mario go', 'a GO with a page path moved the visitor');
  await ask('ابعتلهم', 'جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"أحمد","company":"سباكة برو","phone":"٠١٠١٢٣٤٥٦٧٨","need":"web-mobile","summary":"تطبيق لطلب السباكين"}');
  await page.locator('.mlead').waitFor({ timeout: 8000 }).catch(() => fail('/ar/ mario lead', 'no request card to confirm'));
  if (sentForm || sentLead) fail('/ar/ mario lead', 'the request was sent before the visitor confirmed it');
  if (!(await page.locator('.mlead').textContent()).includes('01012345678')) fail('/ar/ mario lead', 'the phone number was not shown in Latin digits');
  await page.click('.mlead .mchip >> nth=0');
  await page.waitForTimeout(3500);
  if (!sentForm || sentForm.phone !== '01012345678' || !sentForm.access_key) fail('/ar/ mario lead', 'the request did not reach Web3Forms with the details');
  if (!sentLead || sentLead.source !== 'mario' || !/^Mario chat /.test(sentLead.details)) fail('/ar/ mario lead', 'the request was not saved in the lead list as from Mario');
  if (!(await page.locator('#mmsgs').textContent()).includes('طلبك وصل للفريق')) fail('/ar/ mario lead', 'Mario did not confirm the real success');
  const cards = await page.locator('.mlead').count();
  await ask('ابعت تاني', 'تمام.\nLEAD: {"name":"x","phone":"123"}');
  await page.waitForTimeout(3500);
  if ((await page.locator('.mlead').count()) !== cards) fail('/ar/ mario lead', 'a request without a usable name and phone was offered');
  // an email instead of a mobile works too, and the team gets what Mario learned about the project
  sentForm = sentLead = null;
  await ask('ممكن على الإيميل', 'جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"سارة","phone":"","email":"sara@example.com","need":"erp-odoo","summary":"نظام ERP لسلسلة فروع","industry":"retail","challenge":"stock between branches","systems":"Excel","impact":"5 people x 2 hours a day","case":"retail-erp","stage":"qualified"}');
  await page.locator('.mlead').nth(cards).waitFor({ timeout: 8000 }).catch(() => fail('/ar/ mario lead', 'no card for an email-only request'));
  if (!(await page.locator('.mlead').nth(cards).textContent()).includes('sara@example.com')) fail('/ar/ mario lead', 'the email was not shown to confirm');
  await page.click(`.mlead >> nth=${cards} >> .mchip >> nth=0`);
  await page.waitForTimeout(3500);
  if (!sentForm || sentForm.email !== 'sara@example.com' || !/Stage: qualified[\s\S]*Challenge: stock between branches[\s\S]*Business impact: 5 people x 2 hours a day[\s\S]*Related case study: retail-erp/.test(sentForm.message)) fail('/ar/ mario lead', 'the email request or its project brief did not reach the team');
  if (!sentLead || sentLead.email !== 'sara@example.com' || sentLead.phone !== '') fail('/ar/ mario lead', 'the email request was not saved in the lead list');
  await ctx.close();
}

// Mario 3.2, consent end to end: a double click sends once, "edit" sends nothing, a failed network is never reported
// as sent, and a page refresh before confirming sends nothing
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true });
  let reply = '', forms = 0, leads = 0, down = false;
  await ctx.route('https://mario.test/**', (r) => {
    if (r.request().url().endsWith('/lead')) { leads++; return down ? r.abort('failed') : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }); }
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply }) });
  });
  await ctx.route('https://api.web3forms.com/**', (r) => { forms++; return down ? r.abort('failed') : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"success":true}' }); });
  const page = await ctx.newPage();
  const open = async () => {
    await page.goto(base + '/ar/', { waitUntil: 'load' });
    await page.evaluate(() => { document.getElementById('mario').dataset.api = 'https://mario.test/chat'; });
    await page.click('#mbtn');
    await page.locator('.mchip[data-act="ask:1"]').waitFor({ timeout: 8000 });
  };
  const ask = async (q, text) => { reply = text; await page.fill('#mtext', q); await page.press('#mtext', 'Enter'); };
  const LEAD = 'جهّزتلك الطلب، أكّده تحت.\nLEAD: {"name":"منى","company":"","phone":"01155667788","need":"erp-odoo","summary":"مخزون الفروع"}';
  await open();
  await ask('اسمي منى ورقمي 01155667788', LEAD);
  await page.locator('.mlead').waitFor({ timeout: 8000 });
  await page.dblclick('.mlead .mchip >> nth=0').catch(() => {});
  await page.click('.mlead .mchip >> nth=0', { timeout: 500 }).catch(() => {});
  await page.waitForTimeout(3000);
  if (forms !== 1 || leads !== 1) fail('/ar/ mario consent', `repeated clicks on confirm sent the request ${forms} / ${leads} times`);
  forms = leads = 0;
  await ask('لا استنى', LEAD);
  await page.locator('.mlead').nth(1).waitFor({ timeout: 8000 });
  await page.click('.mlead >> nth=1 >> .mchip >> nth=1');
  await page.waitForTimeout(1500);
  if (forms || leads) fail('/ar/ mario consent', 'choosing to edit sent the request');
  if (await page.locator('.mlead').count() !== 1) fail('/ar/ mario consent', 'the card stayed after choosing to edit');
  down = true;
  await ask('ابعته', LEAD);
  await page.locator('.mlead').nth(1).waitFor({ timeout: 8000 });
  await page.click('.mlead >> nth=1 >> .mchip >> nth=0');
  await page.waitForTimeout(4000);
  const said = await page.locator('#mmsgs').textContent();
  if (said.split('طلبك وصل للفريق').length > 2 || !said.includes('مقدرتش أبعته')) fail('/ar/ mario consent', 'a failed send was reported as sent, or the failure was not said');
  if (!(await page.locator('#mchips a[href^="https://wa.me/"]').count())) fail('/ar/ mario consent', 'after a failed send, WhatsApp was not offered');
  down = false; forms = leads = 0;
  await ask('تاني', LEAD);
  await page.locator('.mlead').nth(2).waitFor({ timeout: 8000 });
  await open(); // the visitor refreshes the page before confirming
  await page.waitForTimeout(1500);
  if (forms || leads) fail('/ar/ mario consent', 'a refresh before confirming sent the request');
  await ctx.close();
}

// Mario hears: a fake microphone records, the mocked Worker writes it down, and the words go to Mario as a question.
// With MARIO_API set, the published site shows the microphone button.
{
  const page0 = await browser.newPage();
  await page0.goto(base + '/', { waitUntil: 'load' });
  if (await page0.$eval('#mmic', (b) => b.hidden)) fail('/', 'microphone hidden while Mario AI is on');
  await page0.close();
  const micBrowser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = await micBrowser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true, permissions: ['microphone'] });
  await noCounter(ctx);
  let heard = null, asked = null;
  await ctx.route('https://mario.test/**', async (r) => {
    const req = r.request();
    if (req.url().includes('/transcribe')) {
      heard = { url: req.url(), type: req.headers()['content-type'], size: (req.postDataBuffer() || Buffer.alloc(0)).length };
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ text: 'عايز نظام يربط الفروع' }) });
    }
    asked = JSON.parse(req.postData());
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply: 'أكيد، خليني أفهم منك عدد الفروع.' }) });
  });
  const page = await ctx.newPage();
  await page.goto(base + '/ar/', { waitUntil: 'load' });
  await page.evaluate(() => { document.getElementById('mario').dataset.api = 'https://mario.test/chat'; document.getElementById('mmic').hidden = false; });
  await page.click('#mbtn');
  // cancel uploads nothing
  await page.click('#mmic');
  await page.waitForTimeout(1200);
  await page.click('#mrecX');
  await page.waitForTimeout(600);
  if (heard || (await page.inputValue('#mtext'))) fail('/ar/ voice', 'a cancelled recording was sent');
  // a silent microphone: nothing is uploaded and the box stays empty
  await page.evaluate(() => {
    window.realMic = navigator.mediaDevices.getUserMedia;
    navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
  });
  await page.click('#mmic');
  await page.waitForTimeout(1500);
  await page.click('#mrecOk');
  await page.waitForTimeout(1500);
  if (heard || (await page.inputValue('#mtext'))) fail('/ar/ voice', 'silence was sent as speech');
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = window.realMic.bind(navigator.mediaDevices); });
  await page.click('#mmic');
  await page.waitForTimeout(1500);
  if ((await page.getAttribute('#mmic', 'aria-pressed')) !== 'true') fail('/ar/ voice', 'microphone does not show it is recording');
  if (await page.isVisible('#mform') || !(await page.textContent('#mrecS')).trim()) fail('/ar/ voice', 'the recording row does not take the place of the box');
  await page.click('#mrecOk');
  // what was heard goes straight to Mario, as when talking to someone (owner, 11 December 2026)
  await page.waitForFunction(() => [...document.querySelectorAll('#mmsgs .mm')].some((m) => m.textContent.includes('خليني أفهم منك')), null, { timeout: 8000 }).catch(() => fail('/ar/ voice', 'no answer after speaking'));
  if (!heard || !heard.url.endsWith('/transcribe?lang=ar') || heard.type !== 'audio/wav' || heard.size < 16000) fail('/ar/ voice', 'recording not sent as audio: ' + JSON.stringify(heard));
  if (!asked || asked.messages.at(-1).content !== 'عايز نظام يربط الفروع' || asked.voice !== true) fail('/ar/ voice', 'what was heard was not sent to Mario as a voice question');
  if (!(await page.locator('#mmsgs .mm.me', { hasText: 'عايز نظام يربط الفروع' }).count())) fail('/ar/ voice', 'the visitor does not see what was sent');
  // heard wrong: the words go back to the box to be corrected
  await page.click('.mfix');
  if ((await page.inputValue('#mtext')) !== 'عايز نظام يربط الفروع') fail('/ar/ voice', 'a transcript cannot be put back in the box');
  await ctx.close();
  await micBrowser.close();
}


// WhatsApp, every page the build wrote (found on disk): one number, the one in src/layout.mjs, and always an
// opening message. Home and contact use the general one; each solution, industry and case study page has its own,
// in the page's language, used by every WhatsApp link on that page.
const { WA } = await import(new URL('../src/layout.mjs', import.meta.url));
const skipDirs = new Set(['node_modules', '.git', '.github', 'src', 'tests', 'docs', 'brand', 'fonts', 'img', 'showcase', 'websites']);
const routes = (dir = '') => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? (skipDirs.has(e.name) ? [] : routes(dir + e.name + '/')) : e.name === 'index.html' ? ['/' + dir] : []);
const allRoutes = routes();
const inSitemap = ((await readFile(join(root, 'sitemap.xml'), 'utf8')).match(/<loc>/g) || []).length;
if (allRoutes.length !== inSitemap) fail('routes', `${allRoutes.length} pages on disk, ${inSitemap} in the sitemap`);
const waTexts = (html) => [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => { const u = new URL(m[1].replace(/&amp;/g, '&')); return [u.pathname, u.searchParams.get('text')]; });
const hello = {};
for (const lang of ['en', 'ar']) hello[lang] = (await import(new URL(`../src/copy/site.${lang}.mjs`, import.meta.url))).default.waHello;
const own = new Map();
for (const p of allRoutes) {
  const lang = p.startsWith('/ar/') ? 'ar' : 'en';
  if (/linkedin\.com|\/\/github\.com/.test(await readFile(join(root, p, 'index.html'), 'utf8'))) fail(p, 'links to a GitHub or LinkedIn profile (the owner, 24 December 2026: none on the company site)');
  const links = waTexts(await readFile(join(root, p, 'index.html'), 'utf8'));
  if (!links.length) { fail(p, 'no WhatsApp link'); continue; }
  if (links.some(([n]) => n !== '/' + WA)) fail(p, 'a WhatsApp link goes to another number');
  const texts = links.map(([, x]) => x);
  if (texts.some((x) => !x)) fail(p, 'a WhatsApp link opens without a message');
  if (texts.some((x) => x && /[\u0600-\u06FF]/.test(x) !== (lang === 'ar'))) fail(p, 'a WhatsApp message is not in the page language');
  const bare = p.replace(/^\/ar/, '');
  if (bare === '/' || bare === '/contact/') { if (texts.some((x) => x !== hello[lang])) fail(p, 'home and contact must use the general WhatsApp message'); continue; }
  if (/^\/(solutions|industries|projects)\/[^/]+\/$/.test(bare)) {
    if (new Set(texts).size !== 1 || texts[0] === hello[lang]) fail(p, 'WhatsApp message is not the page’s own: ' + JSON.stringify([...new Set(texts)]));
    if (own.has(texts[0])) fail(p, 'WhatsApp message reused from ' + own.get(texts[0]));
    own.set(texts[0], p);
  }
}

// content: one project form, no unconfirmed promises, Arabic and English pages built alike
const claims = [/reply within|respond within|within \d+ (hours?|working days?)|response times?/i, /is always yours|stays yours|belongs to (you|the client)|software you own/i,
  /hosting you choose|your own server|chosen hosting/i, /support after (launch|go-live)|after go-live|support period|support agreement/i,
  /ملكك|ملكاً للعميل|استضافة (تختارها|يختارها)|دعم بعد التشغيل|ويدعموه|ويدعموها|أوقات رد|مواعيد الرد|خلال \d+ ساع/];
// the two promises the owner made for the ERP offer (2026-12-24), in these words only
const confirmed = /the system stays yours|follow-up after go-live/gi;
for (const p of allRoutes) {
  if (/\/insights\/./.test(p)) continue; // articles give general advice, not company commitments
  const html = await readFile(join(root, p, 'index.html'), 'utf8');
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(confirmed, '');
  for (const re of claims) { const m = text.match(re); if (m) fail(p, `unconfirmed promise "${m[0]}"`); }
  if (/[\u2013\u2014]/.test(text)) fail(p, 'dash in published copy');
  const forms = (html.match(/action="https:\/\/api\.web3forms\.com/g) || []).length;
  if (forms !== (/^(\/ar)?\/contact\/$/.test(p) ? 1 : 0)) fail(p, `${forms} project forms`);
  if (!p.startsWith('/ar/')) {
    const twin = await readFile(join(root, 'ar', p, 'index.html'), 'utf8').catch(() => null);
    if (!twin) { fail(p, 'no Arabic twin'); continue; }
    const shape = (h) => ['<details', '<h2', 'wa.me/', 'name="', 'class="s-btn primary'].map((k) => h.split(k).length - 1).join(',');
    if (shape(html) !== shape(twin)) fail(p, `Arabic twin differs in structure (${shape(html)} vs ${shape(twin)})`);
  }
}
if (allRoutes.filter((p) => p.startsWith('/ar/')).length * 2 !== allRoutes.length) fail('routes', 'English and Arabic page counts differ');

// client quotes and logos: nothing on the page until the owner adds approved ones; an approved one then shows
{
  const trust = (await import('../src/copy/trust.mjs')).default;
  const home = await readFile(join(root, 'index.html'), 'utf8');
  if (!trust.quotes.length && !trust.logos.length && home.includes('hp-trust')) fail('/', 'an empty client quotes block is on the page');
  const { renderPage } = await import('../src/page.mjs');
  const [en, siteEn, extraEn] = await Promise.all(['en', 'site.en', 'extra.en'].map((x) => import(`../src/copy/${x}.mjs`).then((m) => m.default)));
  trust.quotes.push({ text: { en: 'Sample approved words', ar: 'كلام موافق عليه' }, name: 'Sample Name', role: { en: 'Owner', ar: 'صاحب الشركة' }, approved: '2026-12-05' });
  const shown = renderPage(en, siteEn, extraEn, { inlineScript: '', cspHash: '' });
  trust.quotes.pop();
  if (!shown.includes('Sample approved words') || !shown.includes('<figure class="hp-quote">')) fail('/', 'an approved client quote does not show');
}

await browser.close();
server.close();

if (failures.length) {
  console.error(failures.map((f) => '✗ ' + f).join('\n'));
  process.exit(1);
}
console.log('✓ all checks passed');
