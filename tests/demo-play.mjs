// The visitor's own company and the demos that play by themselves, in a real browser: a name typed in the hero reaches
// the screens as plain text, every demo plays to its result, and the visitor's first touch stops it.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.endsWith('/') ? path + 'index.html' : path;
  try {
    const body = await readFile(join(process.cwd(), file));
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0, '127.0.0.1');
await new Promise((ready) => server.once('listening', ready));
const site = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const open = async (path, width = 1366) => {
  const context = await browser.newContext({ viewport: { width, height: 844 } });
  await context.route((url) => !url.href.startsWith(site), (route) => route.abort());
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${path}: ${error.message}`));
  await page.goto(site + path);
  return page;
};
const result = (page) => page.waitForSelector('#dbar a', { timeout: 40000 }).then(() => true, () => false);

const demos = ['hr', 'ops', 'retail', 'factory', 'clinic', 'loyalty', 'phone', 'odoo', 'cs', 'rest', 'book', 'mgr'];
const playAll = async (path, width, keys) => {
  const page = await open(path + '#for=Nour%20%26%20Co', width);
  await page.evaluate(() => document.querySelector('#demos').scrollIntoView());
  await page.waitForSelector('#dbar button');
  for (const key of keys) {
    await page.click(`.tab[data-k="${key}"]`);
    await page.waitForSelector(`.tab[data-k="${key}"][aria-selected="true"]`);
    await page.waitForTimeout(400);
    await page.click('[data-play="play"]');
    check(await result(page), `${path} ${width}px: the ${key} demo did not reach its result`);
    check((await page.innerText('#dbar a')).includes('Nour & Co'), `${path} ${key}: the result does not name the company`);
  }
  await page.context().close();
};

const visitor = async () => {
  const page = await open('/ar/');
  await page.fill('#tryName', '<img src=x onerror=alert(1)>');
  await page.click('[data-b="factory"]');
  check((await page.innerText('.erp-bar b')).includes('<img src=x'), 'the company name is not in the hero');
  await page.click('#tryit [type="submit"]');
  await page.waitForSelector('[data-play="stop"]');
  check(await page.$eval('.tab[data-k="factory"]', (tab) => tab.getAttribute('aria-selected') === 'true'), 'a factory did not get the factory demo');
  check(!(await page.$('#rig img[src="x"], #dstage img[src="x"], #dbar img[src="x"]')), 'markup in the company name became an element');
  await page.waitForTimeout(400);
  await page.locator('#dinfo').click({ position: { x: 5, y: 5 } });
  await page.waitForSelector('[data-play="play"]', { timeout: 2000 }).catch(() => failures.push('a touch did not stop the demo'));
  await page.goto(site + '/ar/contact/');
  check((await page.inputValue('#cCompany')).startsWith('<img'), 'the company name did not reach the contact form');
  await page.context().close();
};

// reaching the demos starts the first one, and it neither scrolls the page nor takes the focus
const arrival = async (hash) => {
  const page = await open('/' + hash, 390);
  await page.evaluate(() => document.querySelector('#demos').scrollIntoView());
  await page.waitForSelector('#dbar button');
  for (let i = 0; i < 20 && !(await page.$('[data-play="stop"]')); i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => scrollY);
  check(await result(page), `${hash || 'first visit'}: the demo did not start by itself`);
  check((await page.evaluate(() => scrollY)) === before, `${hash || 'first visit'}: the demo moved the page`);
  check(await page.evaluate(() => document.activeElement === document.body), `${hash || 'first visit'}: the demo took the focus`);
  await page.context().close();
};

await Promise.all([
  playAll('/ar/', 1366, demos.filter((_, i) => i % 3 === 0)),
  playAll('/', 390, demos.filter((_, i) => i % 3 === 1)),
  playAll('/ar/', 390, demos.filter((_, i) => i % 3 === 2)),
  visitor(),
  arrival(''),
  arrival('#do=shops'),
]);
await browser.close();
server.close();
if (failures.length) {
  console.error(failures.map((failure) => '✗ ' + failure).join('\n'));
  process.exit(1);
}
console.log('✓ the demos play by themselves');
