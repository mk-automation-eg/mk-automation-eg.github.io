import js from '@eslint/js';
import globals from 'globals';

const unused = { args: 'after-used', argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' };

export default [
  // what build.mjs writes
  { ignores: ['app.js', 'web.js', 'worker/kb.js', 'worker/facts.js', 'tests/evidence/', 'graphify-out/', '.wrangler/'] },
  js.configs.recommended,
  { rules: { 'no-unused-vars': ['error', unused], 'no-empty': ['error', { allowEmptyCatch: true }] } },
  // mkTrack comes from src/track.js, which build.mjs puts in front of the page scripts; it also fills in __MAIL__
  { files: ['src/app/**', 'src/web.js', 'src/track.js', 'src/menu.js'], languageOptions: { globals: { ...globals.browser, mkTrack: 'readonly', __MAIL__: 'readonly' } } },
  { files: ['src/web.js', 'src/track.js', 'src/menu.js'], languageOptions: { sourceType: 'script' } },
  { files: ['src/track.js'], languageOptions: { globals: { mkTrack: 'off' } }, rules: { 'no-unused-vars': ['error', { ...unused, varsIgnorePattern: '^mkTrack$' }] } },
  { files: ['worker/**'], languageOptions: { globals: { ...globals.serviceworker } } },
  // the browser tests pass functions that run inside the page
  { files: ['build.mjs', 'eslint.config.mjs', 'src/**/*.mjs', 'tests/**', 'brand/**'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
