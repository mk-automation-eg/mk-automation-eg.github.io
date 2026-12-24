// The script of the home page, and of Mario on every other page (src/web.js loads it there).
// Each part lives in its own module; this file starts them, in order. build.mjs bundles it into /app.js
import { drawLab, showBusiness, startLab } from "./demos/lab.js";
import { startSound } from "./demos/sound.js";
import { startHero } from "./hero.js";
import { labelPage } from "./labels.js";
import { keepBubbleClear } from "./mario/bubble.js";
import { mario } from "./mario/chat.js";
import { startContact } from "./mario/contact.js";
import { startControls } from "./mario/controls.js";
import { makeMovable } from "./mario/move.js";
import { followPointer, greetVisitor, offerHelp, stepAside, strollAbout } from "./mario/presence.js";
import { startVoice } from "./mario/voice.js";
import { home } from "./page.js";
import { startBusiness } from "./business.js";

if (home) {
  startHero();
  startBusiness(showBusiness);
  startSound();
  startLab();
}
startContact();
keepBubbleClear();
startControls();
startVoice();
makeMovable();
followPointer();
greetVisitor();
offerHelp();
labelPage();
if (home) drawLab();
mario.hidden = false;
strollAbout();
stepAside();
