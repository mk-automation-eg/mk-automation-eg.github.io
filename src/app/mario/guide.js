import { actionCopy } from "../copy/index.js";
import { activeDemo, demoName, openDemo } from "../demos/lab.js";
import { find, home, reducedMotion, toHome } from "../page.js";
import { showBubble } from "./bubble.js";
import { closeChat, mario } from "./chat.js";
import { conversation } from "./state.js";

export function guideToDemo(key) {
  if (!demoName(key)) return;
  if (!home) return toHome("#demo-" + key);
  conversation.guideUntil = conversation.pointUntil = Date.now() + 12000;
  mario.classList.remove("away");
  closeChat();
  scrollToSection("#dpanel");
  if (key !== activeDemo) {
    openDemo(key, true);
  }
  mkTrack("demo-open:" + key);
  // sections below the fold only get their real height once they render, so the first scroll can stop short;
  // check again until the demos sit where the page puts a section: under the fixed header and its own top margin
  let tries = 0;
  const settle = () => {
    const pad =
      (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
      (parseFloat(getComputedStyle(find("#dpanel")).scrollMarginTop) || 0);
    if (Math.abs(find("#dpanel").getBoundingClientRect().top - pad) > 40 && tries++ < 4) {
      find("#dpanel").scrollIntoView({
        block: "start",
      });
      setTimeout(settle, 400);
    }
  };
  setTimeout(settle, 1200);
  setTimeout(() => showBubble(actionCopy.go, null, 9000, true), 900);
}

export function scrollToSection(hash) {
  const section = find(hash);
  // a section of the home page, asked for from another page
  if (!section) return home ? undefined : toHome(hash);
  if (section) {
    if (innerWidth < 700) {
      closeChat();
    }
    section.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }
}
