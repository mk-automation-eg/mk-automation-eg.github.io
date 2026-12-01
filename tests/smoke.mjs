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
      for (const id of ['eCName', 'eCCompany', 'eCPhone', 'eCNeed', 'eCDesc']) if (!(await page.textContent('#' + id))) fail(where, `no error next to ${id.slice(2)}`);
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
  await page.click('#demos .hp-demos a[data-demo="retail"]'); await settle();
  await expectOnce('demo-open:retail', 'home demo card');
  await page.click('#tabs .tab[data-k="hr"]'); await settle();
  await expectOnce('demo-open:hr', 'home demo tab');
  await page.focus('#fName'); await page.focus('#fProblem'); await settle();
  await expectOnce('form-start:/', 'home form');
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
  if (!all.every((x) => /^[a-z-]+(:[\w/-]+)?$/.test(x))) fail('analytics', 'unexpected event names: ' + all.join(', '));
  await ctx.close();
  // live counting stays off while the owner has not set a GoatCounter code
  for (const p of ['index.html', 'ar/index.html', 'contact/index.html']) if (/goatcounter\.com|gc\.zgo\.at/.test(await readFile(join(root, p), 'utf8'))) fail(p, 'GoatCounter is switched on without an owner code');
}

// home: five steps, five questions closed by default, each opening and closing from the keyboard
for (const path of ['/', '/ar/']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + path, { waitUntil: 'load' });
  if ((await page.locator('#how .hp-how li').count()) !== 5) fail(path, 'how-we-work strip does not have 5 steps');
  const faq = page.locator('#faq .s-faq details');
  if ((await faq.count()) !== 5) fail(path, `${await faq.count()} home questions, expected 5`);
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

// Mario: with the AI Worker switched on he answers from it and keeps the conversation; when it fails he falls back
// to his built-in replies. The Worker is mocked; MARIO_API stays empty in the published site until the owner sets it.
for (const path of ['/', '/ar/']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true });
  let mode = 'ok', got = null;
  await ctx.route('https://mario.test/**', (r) => {
    got = JSON.parse(r.request().postData());
    return mode === 'ok'
      ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply: 'رد تجريبي <b>من غير HTML</b>' }) })
      : r.fulfill({ status: 503, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"error":"unavailable"}' });
  });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  if (await page.getAttribute('#mario', 'data-api')) fail(path, 'Mario AI is switched on in the published build');
  await page.evaluate(() => { document.getElementById('mario').dataset.api = 'https://mario.test/chat'; });
  await page.click('#mbtn');
  await page.fill('#mtext', 'عندي 5 فروع ومحتاج نظام مخزون');
  await page.press('#mtext', 'Enter');
  await page.waitForFunction(() => [...document.querySelectorAll('#mmsgs .mm:not(.me):not(.typing)')].some((m) => m.textContent.includes('رد تجريبي')), null, { timeout: 8000 }).catch(() => fail(path, 'Mario did not show the AI reply'));
  if (!got || got.messages.at(-1).content !== 'عندي 5 فروع ومحتاج نظام مخزون') fail(path, 'Mario did not send the question');
  if (await page.locator('#mmsgs b').count()) fail(path, 'Mario rendered HTML from the AI reply');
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
  await ctx.close();
}

// Mario hears: a fake microphone records, the mocked Worker writes it down, and the words go to Mario as a question.
// Without MARIO_API (the published default) the microphone button stays hidden.
{
  const page0 = await browser.newPage();
  await page0.goto(base + '/', { waitUntil: 'load' });
  if (!(await page0.locator('#mmic').isHidden())) fail('/', 'microphone shown while Mario AI is off');
  await page0.close();
  const micBrowser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = await micBrowser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true, permissions: ['microphone'] });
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
  await page.click('#mmic');
  await page.waitForTimeout(1500);
  if ((await page.getAttribute('#mmic', 'aria-pressed')) !== 'true') fail('/ar/ voice', 'microphone does not show it is recording');
  await page.click('#mmic');
  await page.waitForFunction(() => [...document.querySelectorAll('#mmsgs .mm')].some((m) => m.textContent.includes('خليني أفهم منك')), null, { timeout: 8000 }).catch(() => fail('/ar/ voice', 'no answer after speaking'));
  if (!heard || !heard.url.endsWith('/transcribe?lang=ar') || !/^audio\//.test(heard.type || '') || heard.size < 100) fail('/ar/ voice', 'recording not sent as audio: ' + JSON.stringify(heard));
  if (!asked || asked.messages.at(-1).content !== 'عايز نظام يربط الفروع') fail('/ar/ voice', 'spoken words were not sent to Mario as the question');
  if (!(await page.locator('#mmsgs .mm.me', { hasText: 'عايز نظام يربط الفروع' }).count())) fail('/ar/ voice', 'the visitor does not see what Mario heard');
  await ctx.close();
  await micBrowser.close();
}

// every WhatsApp link on a solution or industry page opens with that page's own message; home and contact keep the general one
const waTexts = (html) => [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => { const u = new URL(m[1].replace(/&amp;/g, '&')); return [u.pathname, u.searchParams.get('text')]; });
for (const [lang, pre] of [['en', ''], ['ar', '/ar']]) {
  const s = (await import(new URL(`../src/copy/site.${lang}.mjs`, import.meta.url))).default;
  const pages = [...s.solutions.map((x) => [`${pre}/solutions/${x.slug}/`, x.wa]), ...s.industries.map((d) => [`${pre}/industries/${d.id}/`, d.wa]), [pre + '/', null], [pre + '/contact/', s.waHello]];
  const seen = new Set();
  for (const [p, want] of pages) {
    const links = waTexts(await readFile(join(root, p, 'index.html'), 'utf8'));
    if (!links.length) fail(p, 'no WhatsApp link');
    if (new Set(links.map(([n]) => n)).size !== 1) fail(p, 'WhatsApp links go to different numbers');
    if (want === null) { if (!links.some(([, x]) => x === s.waHello)) fail(p, 'home lost the general WhatsApp message'); continue; }
    const texts = links.map(([, x]) => x).filter(Boolean);
    if (!texts.length || texts.some((x) => x !== want)) fail(p, 'WhatsApp message is not the page’s own: ' + JSON.stringify([...new Set(texts)]));
    if (!p.endsWith('/contact/')) { if (seen.has(want)) fail(p, 'WhatsApp message reused from another page'); seen.add(want); }
  }
}

await browser.close();
server.close();

if (failures.length) {
  console.error(failures.map((f) => '✗ ' + f).join('\n'));
  process.exit(1);
}
console.log('✓ all checks passed');
