// Renders brand/og-ar.html into img/og-ar.jpg. After a change, raise ?v= on `og` in src/copy/ar.mjs and site.ar.mjs: chat apps keep the old picture otherwise.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const type = { html: 'text/html', svg: 'image/svg+xml', woff2: 'font/woff2' };
// read by Node, not file://, which Chrome cannot open past 260 characters on Windows
await p.route('http://card/**', (r) => {
  const f = new URL(r.request().url()).pathname.slice(1);
  return r.fulfill({ body: readFileSync(f), contentType: type[f.split('.').pop()] });
});
await p.goto('http://card/brand/og-ar.html');
const failed = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family); });
if (failed.length) throw new Error('fonts did not load: ' + failed);
await p.screenshot({ path: 'img/og-ar.jpg', type: 'jpeg', quality: 90 });
await b.close();
