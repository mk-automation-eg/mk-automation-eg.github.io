// Mario, the chat assistant, the same on every page. src/app/mario drives him.
import { readFileSync } from 'node:fs';
import { MAIL, MARIO_API, FORM_KEY, esc, waLink, href } from './layout.mjs';
import en from './copy/en.mjs';
import ar from './copy/ar.mjs';

const marioTpl = readFileSync('src/partials/mario.html', 'utf8');

// hidden: on the pages where app.js arrives after the page itself, he shows once he can answer
export function mario(s, hidden = false, wa = s.waHello) {
  const isAr = s.lang === 'ar', c = isAr ? ar : en;
  return marioTpl
    .replace('id="mario"', `id="mario"${hidden ? ' hidden' : ''}${MARIO_API ? ` data-api="${esc(MARIO_API)}" data-form="${esc(FORM_KEY)}"` : ''}`)
    .replace(/{{close}}/g, esc(c.m.close)).replace('{{mario}}', esc(c.m.mario))
    .replace('{{askAny}}', esc(c.m.askAny)).replace('{{send}}', esc(c.m.send)).replace('{{mic}}', esc(c.m.mic)).replace('{{ask}}', esc(c.m.ask))
    .replace('{{aiNote}}', esc(c.m.aiNote)).replace('{{aiNoteLink}}', esc(c.m.aiNoteLink)).replace('{{privacyHref}}', isAr ? '/ar/privacy/' : '/privacy/')
    .replace('{{log}}', esc(c.m.log)).replace('{{recCancel}}', esc(c.m.recCancel)).replace('{{recSend}}', esc(c.m.recSend)).replace('{{email}}', esc(c.m.email)).replace('{{mail}}', MAIL)
    .replace('{{waHref}}', esc(waLink(wa))).replace('{{waShort}}', esc(s.waShort)).replace('{{contactHref}}', href(s.lang, '/contact/')).replace('{{ctaPrimary}}', esc(s.ctaPrimary))
    // the note for visitors without JavaScript speaks of the live demos; here he simply stays hidden
    .replace(/<noscript[\s\S]*?<\/noscript\s*>/, (x) => (hidden ? '' : x));
}
