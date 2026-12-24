// The visitor's own company and the demos that play by themselves, in a real browser: a name in the link reaches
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

// a problem on the first page opens its own demo and plays it, and the end offers WhatsApp with that demo named
const problem = async () => {
  const page = await open('/ar/', 390);
  await page.click('.pk a[data-demo="retail"]');
  check(await result(page), 'a chosen problem did not play its demo to the end');
  check(await page.$eval('.tab[data-k="retail"]', (tab) => tab.getAttribute('aria-selected') === 'true'), 'a chosen problem opened another demo');
  check(/^https:\/\/wa\.me\/\d+\?text=./.test(await page.getAttribute('#dbar a[target="_blank"]', 'href')), 'the end of the demo has no WhatsApp message');
  await page.context().close();
};

const visitor = async () => {
  const page = await open('/ar/#do=factory&for=' + encodeURIComponent('<img src=x onerror=alert(1)>'));
  await page.evaluate(() => document.querySelector('#demos').scrollIntoView());
  await page.click('[data-play="play"]');
  await page.waitForSelector('[data-play="stop"]');
  check(await page.$eval('.tab[data-k="factory"]', (tab) => tab.getAttribute('aria-selected') === 'true'), 'a factory did not get the factory demo');
  check(!(await page.$('#dstage img[src="x"], #dbar img[src="x"]')), 'markup in the company name became an element');
  await page.waitForTimeout(400);
  await page.locator('#dinfo').click({ position: { x: 5, y: 5 } });
  await page.waitForSelector('[data-play="play"]', { timeout: 2000 }).catch(() => failures.push('a touch did not stop the demo'));
  await page.goto(site + '/ar/contact/');
  check((await page.inputValue('#cCompany')).startsWith('<img'), 'the company name did not reach the contact form');
  await page.context().close();
};

// reaching the demos starts the first one; it waits for the visitor to see each button, and never scrolls or takes focus
const arrival = async (hash, width) => {
  const where = `${hash || 'first visit'} ${width}px`;
  const page = await open('/' + hash, width);
  await page.evaluate(() => document.querySelector('#demos').scrollIntoView());
  await page.waitForSelector('#dbar button');
  await page.waitForTimeout(1500);
  const before = await page.evaluate(() => scrollY);
  await page.waitForTimeout(3000);
  check((await page.evaluate(() => scrollY)) === before, `${where}: the demo moved the page`);
  // a reader going down and up through the demo
  let done = false;
  for (let i = 0; i < 300 && !done; i++) {
    const down = i % 56 < 28;
    await page.mouse.wheel(0, down ? 60 : -60);
    await page.waitForTimeout(150);
    done = !!(await page.$('#dbar a'));
  }
  check(done, `${where}: the demo did not play by itself`);
  check(await page.evaluate(() => document.activeElement === document.body), `${where}: the demo took the focus`);
  await page.context().close();
};

// the header stays on one line at every width in between
const header = async () => {
  const page = await open('/ar/');
  for (const width of [870, 926, 1000, 1100, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const tall = await page.$$eval('.s-nav a, .s-header .s-btn', (all) => all.filter((el) => el.offsetHeight > 50).length);
    check(!tall && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `header: ${tall} wrapped at ${width}, or the page is wider than the window`);
  }
  await page.context().close();
};

await Promise.all([
  header(),
  playAll('/ar/', 1366, demos.filter((_, i) => i % 3 === 0)),
  playAll('/', 390, demos.filter((_, i) => i % 3 === 1)),
  playAll('/ar/', 390, demos.filter((_, i) => i % 3 === 2)),
  problem(), visitor(),
  arrival('', 390),
  arrival('#do=factory', 390),
  arrival('#do=shops', 1366),
]);
await browser.close();
server.close();
if (failures.length) {
  console.error(failures.map((failure) => '✗ ' + failure).join('\n'));
  process.exit(1);
}
console.log('✓ the demos play by themselves');
