// The visitor journey in a real browser against the staging Worker: a staging build of the site (built outside the
// repository with MARIO_API pointing at staging, no Web3Forms key and no analytics) is served on 127.0.0.1:8797.
// Web3Forms is intercepted (a mock success), so no email reaches the team; the request then goes to the staging
// Worker and is checked and deleted through the staging admin API. Writes tests/evidence/staging-journey.json.
//   STAGING_SITE=<built copy> MARIO_URL=... STAGING_ADMIN_PASSWORD=... NODE_PATH=<playwright> node tests/staging-journey.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, extname } from 'node:path';

const ROOT = process.env.STAGING_SITE, URL_ = process.env.MARIO_URL, PW = process.env.STAGING_ADMIN_PASSWORD;
if (!ROOT || !URL_ || !PW || !/staging/.test(URL_)) { console.error('set STAGING_SITE, MARIO_URL (staging) and STAGING_ADMIN_PASSWORD'); process.exit(2); }
const { chromium } = createRequire(process.env.NODE_PATH + '/')('playwright');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(ROOT, p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
}).listen(8797, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const SITE = 'http://127.0.0.1:8797';

const results = [];
const report = (what, ok, detail = '') => { results.push({ what, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${what}${detail ? ': ' + detail : ''}`); };
const browser = await chromium.launch();
const run = Date.now().toString().slice(-6);
let mocked = 0, external = [];
const ctxFor = async (viewport) => {
  const ctx = await browser.newContext({ viewport });
  await ctx.route('https://api.web3forms.com/**', (r) => { mocked++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"success":true}' }); });
  // anything else outside this page, the staging Worker and fonts is recorded and blocked
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|mk-mario-staging\.|api\.web3forms\.com|fonts\.(?:googleapis|gstatic)\.com)/, (r) => { external.push(new URL(r.request().url()).host); return r.abort(); });
  return ctx;
};

// 1. Arabic, phone width: Mario with no model available on staging says so, offers to retry, the form and WhatsApp
let ctx = await ctxFor({ width: 390, height: 844 });
let page = await ctx.newPage();
await page.goto(SITE + '/ar/', { waitUntil: 'load' });
report('the Arabic page is right-to-left', (await page.getAttribute('html', 'dir')) === 'rtl');
await page.click('#mbtn');
await page.locator('.mchip[data-act="n:build"]').waitFor({ timeout: 8000 });
let t = Date.now();
await page.fill('#mtext', 'عندي 3 فروع والمخزون مش مظبوط (اختبار)');
await page.press('#mtext', 'Enter');
const down = await page.waitForFunction(() => [...document.querySelectorAll('#mmsgs .mm:not(.me)')].some((m) => m.textContent.includes('مشكلة تقنية مؤقتة')), null, { timeout: 25000 }).then(() => true).catch(() => false);
report('with no model available, Mario says so plainly (Arabic)', down, `${Date.now() - t} ms`);
await page.locator('#mchips [data-act="retry"]').waitFor({ timeout: 8000 }).catch(() => {});
report('retry, the form and WhatsApp are offered', (await page.locator('#mchips [data-act="retry"]').count()) === 1 && (await page.locator('#mchips [data-act="contact:-1"]').count()) === 1 && (await page.locator('#mchips a[href^="https://wa.me/"]').count()) === 1);
await page.click('#mchips [data-act="retry"]');
await page.waitForTimeout(4000);
report('retry asks again and stays honest', (await page.locator('#mmsgs .mm:not(.me)').filter({ hasText: 'مشكلة تقنية مؤقتة' }).count()) >= 2);
await page.click('#mchips [data-act="contact:-1"]');
await page.waitForURL('**/contact/');
report('the question goes with the visitor to the form', (await page.inputValue('#cDesc')).includes('المخزون مش مظبوط'));
// 2. the contact form, independent of the AI: Web3Forms mocked, the request saved by the staging Worker
await page.fill('#cName', `Synthetic Journey ${run}`);
await page.fill('#cCompany', 'Synthetic Co');
await page.fill('#cPhone', `0100003${run.slice(-4)}`);
await page.selectOption('#cNeed', 'not-sure');
while (await page.evaluate(() => performance.now()) < 3500) await page.waitForTimeout(200);
t = Date.now();
// the form saves the request to the Worker after Web3Forms answers, without making the visitor wait: wait for it here
const saved = page.waitForResponse((r) => r.url().endsWith('/lead'), { timeout: 15000 }).catch(() => null);
await page.click('#pjForm button[type=submit]');
const sent = await page.waitForSelector('#pjStatus.ok', { timeout: 15000 }).then(() => true).catch(() => false);
report('the contact form sends with the AI unavailable (Web3Forms mocked)', sent && mocked === 1, `${Date.now() - t} ms`);
const leadRes = await saved;
report('the form request reaches the staging Worker', Boolean(leadRes && leadRes.status() === 200), leadRes ? `status ${leadRes.status()}` : 'no request');
await ctx.close();

// 3. English, desktop: the same honesty in English, left-to-right
ctx = await ctxFor({ width: 1280, height: 900 });
page = await ctx.newPage();
await page.goto(SITE + '/', { waitUntil: 'load' });
report('the English page is left-to-right', (await page.getAttribute('html', 'dir')) !== 'rtl');
await page.click('#mbtn');
await page.locator('.mchip[data-act="n:build"]').waitFor({ timeout: 8000 });
await page.fill('#mtext', 'We run 3 branches and stock never matches (test)');
await page.press('#mtext', 'Enter');
report('with no model available, Mario says so plainly (English)', await page.waitForFunction(() => [...document.querySelectorAll('#mmsgs .mm:not(.me)')].some((m) => m.textContent.includes('temporary technical problem')), null, { timeout: 25000 }).then(() => true).catch(() => false));
await ctx.close();
await browser.close();
server.close();

// 4. the request reached the staging Worker; then it is deleted
const BASE = new URL(URL_).origin;
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=' + encodeURIComponent(PW) });
const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
const leads = await (await fetch(BASE + '/admin/api/leads', { headers: { cookie } })).json().catch(() => ({}));
const got = (leads.leads || []).find((l) => String(l.name).includes(run));
// sent from the form Mario passed the visitor to, so it is marked as from Mario; the retried question is in it once
report('the form request is in the staging request list, marked as from Mario, the question once', Boolean(got && got.source === 'mario' && got.message.split('المخزون مش مظبوط').length === 2), got ? got.source : 'not found (is the admin sign-in locked out from an earlier run?)');
if (got) await fetch(BASE + '/admin/api/forget', { method: 'POST', headers: { cookie, origin: BASE, 'x-mk-admin': '1', 'content-type': 'application/json' }, body: JSON.stringify({ contact: `0100003${run.slice(-4)}` }) });
report('nothing reached outside services (analytics, email, other hosts)', external.length === 0, external.length ? [...new Set(external)].join(', ') : 'none');

const summary = { at: new Date().toISOString(), url: URL_.replace(/\/\/[^.]+-mk-mario/, '//<version>-mk-mario'), passed: results.filter((x) => x.ok).length, of: results.length, results };
mkdirSync(new URL('./evidence/', import.meta.url), { recursive: true });
writeFileSync(new URL('./evidence/staging-journey.json', import.meta.url), JSON.stringify(summary, null, 1));
console.log(`${summary.passed}/${summary.of} passed`);
process.exit(summary.passed === summary.of ? 0 : 1);
