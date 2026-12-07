// The admin page in a real browser, served by the Worker code on a local server (database mocked): a wrong password
// is refused, the right one opens the page, saving a lead works, and sign-out ends the session. This catches browser
// behaviour the Worker tests cannot see, such as which Origin header a form or fetch actually sends.
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import worker from '../worker/mario.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };

const rows = [{ id: 1, created_at: new Date().toISOString(), source: 'form', name: 'Test Owner', company: 'Test Co', phone: '+20 100 000 0000', status: 'new', note: null }];
// Mario's health counters for the health tab: voice (one in three unclear today, so the alert shows), fixed replies,
// guard checks and provider use; nothing here is conversation text
const today = new Date().toISOString().slice(0, 10);
const EVENTS = [['voice:ok', 4], ['voice:empty', 2], ['voice:unavailable', 1], ['voice:by:groq-whisper-v3', 6], ['fail:groq-whisper-v3:quota', 3], ['fail:groq-whisper-turbo:timeout', 1],
  ['ok:approved-answer', 2], ['ok:approved-answer:budget', 3], ['ok:gemini', 40], ['check:brevity', 5], ['check:gender', 2], ['check:wording', 1], ['check:price', 1], ['rewritten', 6], ['lat:<3s', 40]]
  .map(([name, n]) => ({ day: today, name, n, tin: 0, tout: 0, ms: 0 }));
const QUOTA = [{ k: `p:workers-ai:${today}`, n: 12 }, { k: `p:openrouter:${today}`, n: 45 }, { k: `p:workers-ai-whisper:${today}`, n: 3 }];
const DB = {
  prepare(sql) {
    const st = { sql, args: [], bind(...a) { st.args = a; return st; } };
    st.run = async () => { if (sql.startsWith('UPDATE leads')) { rows[0].status = st.args[0]; rows[0].note = st.args[1]; } return {}; };
    st.all = async () => ({ results: sql.includes('FROM leads') ? rows : [] });
    st.first = async () => ({ n: 0 });
    return st;
  },
  batch: async (list) => list.map((st) => ({ results: /FROM events/.test(st.sql) ? EVENTS : /FROM counters/.test(st.sql) ? QUOTA : [] })),
};
const PW = 'a-long-test-password-only-for-tests';
const env = { ALLOWED_ORIGINS: 'https://example.invalid', DB, ADMIN_PASSWORD: PW, GEMINI_API_KEY: 'not-a-real-key', GROQ_API_KEY: 'not-a-real-key' };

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
  // the health tab: skeletons while it loads, then the voice, fixed-replies, checks, quota and owner-decisions cards
  await page.route('**/admin/api/health', async (r) => { await new Promise((ok) => setTimeout(ok, 700)); await r.continue(); });
  await page.click('#t-health');
  check(await page.locator('#hbody .sk').count() >= 5 && await page.locator('#dels .sk').count() === 1, 'the health tab shows skeletons of its cards while it loads');
  await page.locator('#hdecisions').waitFor({ timeout: 5000 }).catch(() => {});
  const text = async (sel) => (await page.locator(sel).textContent().catch(() => '')) || '';
  const voice = await text('#hvoice');
  check(/اتفهمت النهارده/.test(voice) && /groq-whisper-v3 · سمع 6/.test(voice) && /3 عطل/.test(voice) && /أعلى من 20٪/.test(voice), 'the voice card shows understood, unclear, unavailable, each provider and the unclear-rate alert');
  const fixed = await text('#hfixed');
  check(fixed.includes('ردود ثابتة (الليميت خلص)') && /5\s*النهارده/.test(fixed) && /3 منهم بعد ما الميزانية/.test(fixed), 'the fixed-replies card counts the reviewed replies, the daily-budget ones included');
  const checks = await text('#hchecks');
  check(['odoo-partner', 'capability', 'project-detail', 'price', 'brevity', 'gender', 'wording'].every((id) => checks.includes(' · ' + id)) && checks.includes('رد طويل') && checks.includes('صيغة المؤنث'), 'every owner rule shows with its Arabic name and count');
  const quota = await text('#hquota');
  check(/openrouter · من 45 في اليوم/.test(quota) && /workers-ai · من 30 في اليوم/.test(quota) && /staging/.test(quota) && /1,620/.test(quota), "the quota card shows each provider's use against its cap and Workers AI's shared neurons");
  const decisions = await text('#hdecisions');
  check(/مش بنقدمها/.test(decisions) && /عن طريق شركة شريكة/.test(decisions) && /قرارك/.test(decisions) && /2026/.test(decisions) && !(await page.locator('#hdecisions input, #hdecisions button, #hdecisions select').count()), 'the owner decisions show in Arabic with their date, read-only');
  const html = await page.content();
  check(!/not-a-real-key|a-long-test-password/.test(html), 'no key or password reaches the page');
  if (process.env.SHOTS) {
    mkdirSync(process.env.SHOTS, { recursive: true });
    await page.screenshot({ path: process.env.SHOTS + '/admin-health-390.png', fullPage: true });
    for (const w of [768, 1024, 1440]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.screenshot({ path: process.env.SHOTS + '/admin-health-' + w + '.png', fullPage: true });
    }
    await page.setViewportSize({ width: 390, height: 844 });
  }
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
