// Smoke test for the published site: serves the folder locally and checks both
// languages on phone and desktop widths. Run with `npm test` after `npm run build`.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };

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
for (const path of ['/', '/ar/']) {
  for (const width of [320, 390, 1366]) {
    const where = `${path} @${width}`;
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(base)) errors.push('failed ' + r.url()); });
    page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    let sent = null;
    await page.route('https://api.web3forms.com/**', async (r) => {
      sent = JSON.parse(r.request().postData() || '{}');
      await r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
    });
    await page.goto(base + path, { waitUntil: 'load' });

    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > width) fail(where, `page scrolls sideways (${sw}px)`);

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
      // the honeypot stops bots, a person's message is sent with all fields
      await page.evaluate(() => { document.querySelector('#fHoney').value = 'http://spam.example'; });
      await page.fill('#fName', 'Smoke test');
      await page.fill('#fPhone', '+201000000000');
      await page.fill('#fProblem', 'Testing the form');
      await page.click('#send');
      await page.waitForTimeout(400);
      if (sent) fail(where, 'form sent although the hidden bot field was filled');
      await page.reload({ waitUntil: 'load' });
      await page.fill('#fName', 'Smoke test');
      await page.fill('#fPhone', '+201000000000');
      await page.fill('#fEmail', 'test@example.com');
      await page.fill('#fProblem', 'Testing the form');
      // sends in the first 3 seconds after loading are treated as bots
      while (await page.evaluate(() => performance.now()) < 3000) await page.waitForTimeout(200);
      await page.click('#send');
      await page.waitForTimeout(800);
      if (!sent) fail(where, 'form did not send');
      else for (const f of ['access_key', 'name', 'phone', 'email', 'message', 'subject'])
        if (!sent[f]) fail(where, `form sent without ${f}`);
      const okShown = await page.evaluate(() => { const s = document.querySelector('#fStatus'); return s && !s.hidden && s.classList.contains('ok'); });
      if (!okShown) fail(where, 'no success message after sending');
    }

    if (errors.length) fail(where, 'errors: ' + [...new Set(errors)].join(' | '));
    await page.close();
  }
}
// websites page: every sample site, both devices, and the sample cart
for (const path of ['/websites/', '/ar/websites/']) {
  for (const width of [320, 390, 1366]) {
    const where = `${path} @${width}`;
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
    page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    await page.goto(base + path, { waitUntil: 'load' });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > width) fail(where, `page scrolls sideways (${sw}px)`);
    const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !document.getElementById(h.slice(1))));
    if (missing.length) fail(where, 'links to missing ids ' + [...new Set(missing)].join(' '));
    for (const dev of ['phone', 'desktop']) {
      await page.click(`.ws-dev [data-dev="${dev}"]`);
      for (const biz of await page.$$eval('.ws-tab', (t) => t.map((b) => b.dataset.biz))) {
        await page.click(`.ws-tab[data-biz="${biz}"]`);
        const ok = await page.evaluate((biz) => {
          const shown = [...document.querySelectorAll('#wsPanel .ws-site')].filter((s) => !s.hidden);
          const screen = document.querySelector('.ws-screen');
          return shown.length === 1 && shown[0].dataset.biz === biz && shown[0].getBoundingClientRect().width <= screen.clientWidth + 1;
        }, biz);
        if (!ok) fail(where, `sample ${biz} on ${dev} not shown or wider than its screen`);
      }
    }
    await page.click('.ws-tab[data-biz="shop"]');
    await page.click('#wsPanel .ws-site[data-biz="shop"] .w-add');
    const count = await page.textContent('#wsPanel .ws-site[data-biz="shop"] .w-count');
    if (count !== '1') fail(where, `cart shows ${count} after adding one item`);
    if (errors.length) fail(where, 'errors: ' + [...new Set(errors)].join(' | '));
    await page.close();
  }
}

// inner pages: no errors, one h1, no sideways scroll, every page in both languages
const slugs = ['custom-software', 'erp-odoo', 'ai-agents', 'business-automation', 'web-mobile', 'business-intelligence', 'system-integration'];
const industries = ['retail', 'healthcare', 'manufacturing', 'logistics', 'hospitality', 'services', 'education', 'enterprise'];
const cases = ['retail-erp', 'mfg-erp', 'mgmt-agent', 'order-agents', 'smb-erp', 'web-apps', 'rag-engine', 'odoobot', 'rasa-bot'];
const inner = ['/solutions/', ...slugs.map((s) => `/solutions/${s}/`), '/industries/', ...industries.map((d) => `/industries/${d}/`), '/projects/', ...cases.map((c) => `/projects/${c}/`), '/about/', '/contact/', '/privacy/',
  '/solutions/ai-agents-for-erp/', '/egypt/', '/pricing/', '/tools/erp-readiness/', '/tools/roi-calculator/', '/insights/',
  ...['odoo-community-vs-enterprise', 'whatsapp-ai-agents-vs-chatbots', 'estimating-custom-software-cost', 'when-you-need-a-custom-erp', 'ai-agents-inside-odoo', 'replacing-excel-with-erp', 'odoo-multi-branch'].map((a) => `/insights/${a}/`)];
for (const path of [...inner, ...inner.map((p) => '/ar' + p)]) {
  for (const width of [320, 1366]) {
    const where = `${path} @${width}`;
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    let sent = null;
    await page.route('https://api.web3forms.com/**', async (r) => {
      sent = (r.request().postDataBuffer() || '').toString();
      // like the real Web3Forms API, allow the cross-origin read
      await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"success":true}' });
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
      await page.click('#pjForm button[type=submit]');
      if (!(await page.textContent('#eCName'))) fail(where, 'empty form shows no error');
      if (sent !== null) fail(where, 'empty form was sent');
      await page.fill('#cName', 'Smoke test');
      await page.fill('#cEmail', 'test@example.com');
      await page.fill('#cDesc', 'Testing the project form');
      while (await page.evaluate(() => performance.now()) < 3000) await page.waitForTimeout(200);
      await page.click('#pjForm button[type=submit]');
      await page.waitForSelector('#pjStatus.ok', { timeout: 5000 }).catch(() => fail(where, 'no success message'));
      if (!sent || !sent.includes('Smoke test')) fail(where, 'form data not sent');
      if (sent && !sent.trim().startsWith('{')) fail(where, 'form is not sent as JSON');
    }
    if (errors.length) fail(where, 'errors: ' + [...new Set(errors)].join(' | '));
    await page.close();
  }
}

await browser.close();
server.close();

if (failures.length) {
  console.error(failures.map((f) => '✗ ' + f).join('\n'));
  process.exit(1);
}
console.log('✓ all checks passed');
