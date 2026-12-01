// The admin page in a real browser, served by the Worker code on a local server (database mocked): a wrong password
// is refused, the right one opens the page, saving a lead works, and sign-out ends the session. This catches browser
// behaviour the Worker tests cannot see, such as which Origin header a form or fetch actually sends.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import worker from '../worker/mario.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };

const rows = [{ id: 1, created_at: new Date().toISOString(), source: 'form', name: 'Test Owner', company: 'Test Co', phone: '+20 100 000 0000', status: 'new', note: null }];
const DB = {
  prepare(sql) {
    const st = { args: [], bind(...a) { st.args = a; return st; } };
    st.run = async () => { if (sql.startsWith('UPDATE leads')) { rows[0].status = st.args[0]; rows[0].note = st.args[1]; } return {}; };
    st.all = async () => ({ results: sql.includes('FROM leads') ? rows : [] });
    st.first = async () => ({ n: 0 });
    return st;
  },
  batch: async () => [],
};
const PW = 'a-long-test-password-only-for-tests';
const env = { ALLOWED_ORIGINS: 'https://example.invalid', DB, ADMIN_PASSWORD: PW };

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
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(5000);
try {
  await page.goto(base + '/admin');
  check(new URL(page.url()).pathname === '/admin/login', 'the admin page should send a stranger to sign in');
  await page.fill('#pw', 'wrong password, long enough');
  await page.click('button[type=submit]');
  check((await page.textContent('.err') || '').includes('الباسورد غلط'), 'a wrong password should be refused with its own message');
  await page.fill('#pw', PW);
  await page.click('button[type=submit]');
  await page.locator('.lead').first().waitFor({ timeout: 5000 }).catch(() => {});
  check(new URL(page.url()).pathname === '/admin' && (await page.locator('.lead').count()) === 1, 'the right password should open the admin page with the leads');
  await page.selectOption('.lead select', 'won');
  await page.click('.lead .save');
  await page.waitForTimeout(500);
  check(rows[0].status === 'won', 'saving a lead from the admin page should work in a real browser');
  await page.click('.out');
  await page.waitForURL('**/admin/login', { timeout: 5000 }).catch(() => {});
  const after = await page.request.get(base + '/admin/api/leads');
  check(new URL(page.url()).pathname === '/admin/login' && after.status() === 403, 'sign-out should end the session');
} catch (e) {
  failures.push('stopped early: ' + e.message.split('\n')[0]);
} finally {
  await browser.close();
  server.close();
}

if (failures.length) { console.error(failures.map((f) => '✗ admin browser: ' + f).join('\n')); process.exit(1); }
console.log('✓ admin browser checks passed');
