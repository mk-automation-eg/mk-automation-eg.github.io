// Builds the published files from src/:
//   src/app.js            -> app.js     (minified)
//   src/css/*.css         -> style.css  (unused rules removed, minified)
// and stamps a content hash into the HTML pages so browsers fetch new versions.
// `node build.mjs --check` fails if the published files are out of date.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { transform } from 'esbuild';
import { PurgeCSS } from 'purgecss';
import { renderPage } from './src/page.mjs';
import en from './src/copy/en.mjs';
import ar from './src/copy/ar.mjs';
import { renderWebsites } from './src/websites.mjs';
import webEn from './src/copy/websites.en.mjs';
import webAr from './src/copy/websites.ar.mjs';

const check = process.argv.includes('--check');
const pages = ['index.html', 'ar/index.html', 'websites/index.html', 'ar/websites/index.html'];
const cssParts = ['src/css/fonts.css', 'src/css/base.css', 'src/css/site.css', 'src/css/web.css'];

// pages are rendered from the template; the tiny inline script is allowed by its hash in the CSP
const inlineScript = "document.documentElement.classList.add('js')";
const cspHash = 'sha256-' + createHash('sha256').update(inlineScript).digest('base64');
const html = {
  'index.html': renderPage(en, { inlineScript, cspHash }),
  'ar/index.html': renderPage(ar, { inlineScript, cspHash }),
  'websites/index.html': renderWebsites(webEn, { inlineScript, cspHash }),
  'ar/websites/index.html': renderWebsites(webAr, { inlineScript, cspHash }),
};

const js = (await transform(readFileSync('src/app.js', 'utf8'), {
  loader: 'js', minify: true, target: 'es2019', charset: 'utf8', legalComments: 'none',
})).code;

const webJs = (await transform(readFileSync('src/web.js', 'utf8'), {
  loader: 'js', minify: true, target: 'es2019', charset: 'utf8', legalComments: 'none',
})).code;

const [purged] = await new PurgeCSS().purge({
  content: [
    ...pages.map((f) => ({ raw: html[f], extension: 'html' })),
    { raw: readFileSync('src/app.js', 'utf8'), extension: 'js' },
    { raw: readFileSync('src/web.js', 'utf8'), extension: 'js' },
  ],
  css: [{ raw: cssParts.map((f) => readFileSync(f, 'utf8')).join('\n') }],
  keyframes: true,
  variables: false,
  safelist: { standard: [/^js$/], greedy: [/dir=/, /lang=/, /aria-/, /data-/] },
});
const css = (await transform(purged.css, { loader: 'css', minify: true, charset: 'utf8' })).code;

const v = createHash('sha256').update(js).update(webJs).update(css).digest('hex').slice(0, 8);
const out = { 'app.js': js, 'web.js': webJs, 'style.css': css };
for (const p of pages) {
  out[p] = html[p]
    .replace(/((?:app|web)\.js\?v=)[0-9a-f]+/g, `$1${v}`)
    .replace(/(style\.css\?v=)[0-9a-f]+/g, `$1${v}`);
}

let stale = [];
for (const [file, text] of Object.entries(out)) {
  let cur = '';
  try { cur = readFileSync(file, 'utf8'); } catch {}
  if (cur === text) continue;
  if (check) stale.push(file); else { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); }
}
if (check && stale.length) {
  console.error('Out of date, run `npm run build`: ' + stale.join(', '));
  process.exit(1);
}
console.log(`${check ? 'checked' : 'built'} v=${v}  app.js ${(js.length / 1024).toFixed(1)} KB, style.css ${(css.length / 1024).toFixed(1)} KB`);
