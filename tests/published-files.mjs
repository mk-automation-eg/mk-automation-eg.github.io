// GitHub Pages publishes the whole branch except what _config.yml excludes. Every top-level file or folder must be
// either part of the site (listed here) or excluded there, so an internal file never goes online unnoticed.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const SITE = new Set(['404.html', 'about', 'app.js', 'apple-touch-icon.png', 'ar', 'brand', 'contact', 'egypt',
  'favicon-32.png', 'favicon-96.png', 'fonts', 'googleaa99a802c42dc869.html', 'img', 'index.html', 'industries',
  'insights', 'llms.txt', 'pricing', 'privacy', 'projects', 'robots.txt', 'sitemap.xml', 'solutions', 'style.css',
  'web.js', 'websites']);
const excluded = new Set([...readFileSync('_config.yml', 'utf8').matchAll(/^ {2}- (.+?)\r?$/gm)].map((m) => m[1]));
// names that start with a dot or an underscore are never published
const top = new Set(execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').map((f) => f.split('/')[0]).filter((f) => /^[^._]/.test(f)));

const failures = [
  ...[...top].filter((f) => !SITE.has(f) && !excluded.has(f)).map((f) => `${f} would be published: list it in SITE here or exclude it in _config.yml`),
  ...[...SITE].filter((f) => excluded.has(f)).map((f) => `${f} is part of the site but excluded in _config.yml`),
  ...['src', 'tests', 'tools', 'worker', 'docs'].filter((f) => !excluded.has(f)).map((f) => `${f} is internal and not excluded in _config.yml`),
  ...(existsSync('.nojekyll') ? ['.nojekyll makes GitHub Pages ignore _config.yml and publish everything'] : []),
];
for (const f of failures) console.error('✗ ' + f);
if (failures.length) process.exit(1);
console.log(`published files: ${top.size} top-level names checked`);
