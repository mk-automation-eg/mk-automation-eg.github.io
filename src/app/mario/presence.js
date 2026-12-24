import { marioCopy } from "../copy/index.js";
import { find, lang } from "../page.js";
import { showBubble } from "./bubble.js";
import { bubble, chatPanel, mario, marioButton, wave } from "./chat.js";
import { conversation } from "./state.js";

const pupils = marioButton.querySelector(".pupils");
let eyesQueued = false;
let pointerX = 0;
let pointerY = 0;
let greetingDone = false;

const greet = () => {
  if (!greetingDone) {
    greetingDone = true;
    if (chatPanel.hidden) {
      showBubble(marioCopy.greet, innerWidth < 700 ? marioCopy.greetChips.slice(0, 2) : marioCopy.greetChips, 0, true);
    }
  }
};

// while the live demos fill the screen Mario stays quiet: his greeting would cover their buttons
const overDemos = () => {
  const box = find("#demos") && find("#demos").getBoundingClientRect();
  return !!box && box.top < innerHeight * 0.35 && box.bottom > innerHeight * 0.65;
};

export function followPointer() {
  addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!eyesQueued) {
        eyesQueued = true;
        requestAnimationFrame(() => {
          eyesQueued = false;
          const box = marioButton.getBoundingClientRect();
          const dx = pointerX - (box.left + box.width / 2);
          const dy = pointerY - (box.top + box.height / 2);
          const distance = Math.hypot(dx, dy) || 1;
          const reach = 4 * Math.min(1, distance / 260);
          pupils.setAttribute("transform", `translate(${((dx / distance) * reach).toFixed(2)} ${((dy / distance) * reach).toFixed(2)})`);
        });
      }
    },
    {
      passive: true,
    },
  );
}

export function greetVisitor() {
  // Mario says hello once a visit in each language, a few seconds after the page opens, and stays until closed.
  // His bubble sits in the bottom corner, clear of the headline
  let greeted = null;
  try {
    greeted = sessionStorage.getItem("mkGreeted-" + lang);
    sessionStorage.setItem("mkGreeted-" + lang, "1");
  } catch {}
  if (!greeted) {
    setTimeout(() => {
      if (!overDemos()) return greet();
      const later = () => overDemos() || (removeEventListener("scroll", later), greet());
      addEventListener("scroll", later, {
        passive: true,
      });
    }, 3000);
  }
}

export function offerHelp() {
  // once a visit, when the reader stops after scrolling a screen or more, Mario offers help; on phones he steps back
  // on screen for it, since he hides while they scroll down
  let nudged = null;
  try {
    nudged = sessionStorage.getItem("mkNudged");
  } catch {}
  if (!nudged) {
    let idle;
    const onScroll = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (scrollY < innerHeight * 0.8 || !chatPanel.hidden || !bubble.hidden || Date.now() < conversation.guideUntil || overDemos())
          return;
        removeEventListener("scroll", onScroll);
        try {
          sessionStorage.setItem("mkNudged", "1");
        } catch {}
        conversation.guideUntil = Date.now() + 8000;
        mario.classList.remove("away");
        showBubble(marioCopy.nudge, marioCopy.nudgeChips, 0, true);
        mkTrack("mario-nudge");
      }, 1200);
    };
    addEventListener("scroll", onScroll, {
      passive: true,
    });
  }
}

export function strollAbout() {
  // Mario stays with the reader: he floats along while they scroll, waves now and then when they stop, and takes a
  // short stroll when the page is quiet. On phones he steps aside only while the contact section is on screen,
  // so he never sits on the form.

  let still;
  let lastWave = Date.now();
  const busy = () => mario.classList.contains("open") || !bubble.hidden;
  addEventListener(
    "scroll",
    () => {
      mario.classList.add("scrolling");
      clearTimeout(still);
      still = setTimeout(() => {
        mario.classList.remove("scrolling");
        if (!busy() && Date.now() - lastWave > 25000) {
          lastWave = Date.now();
          wave();
        }
      }, 350);
    },
    {
      passive: true,
    },
  );
  setInterval(() => {
    if (document.hidden || busy() || mario.classList.contains("scrolling") || mario.classList.contains("waving")) return;
    mario.classList.add("stroll");
    setTimeout(() => mario.classList.remove("stroll"), 3200);
  }, 16000);
}

export function stepAside() {
  // Mario steps aside while the live demos are on screen (they have their own Mario and he would cover
  // their buttons and tables), and on phones while the contact section is, so he never covers the form

  const onScreen = new Set();
  // the demos send him away only while they fill most of the screen, not while their edge passes by
  const fills = (el) => {
    const box = el.getBoundingClientRect();
    return box.top < innerHeight * 0.35 && box.bottom > innerHeight * 0.65;
  };
  const setAway = () => {
    const now = Date.now();
    mario.classList.toggle(
      "away",
      !mario.classList.contains("open") &&
        [...onScreen].some((section) =>
          section.id === "demos" ? now > conversation.pointUntil && fills(section) : now > conversation.guideUntil,
        ),
    );
  };
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onScreen.add(entry.target);
        } else {
          onScreen.delete(entry.target);
        }
      });
      setAway();
    },
    {
      threshold: 0.05,
    },
  );
  if (find("#demos")) {
    observer.observe(find("#demos"));
  }
  // once a guided pointer ends, the next scroll puts him away again
  addEventListener(
    "scroll",
    () => {
      if (onScreen.size) {
        setAway();
      }
    },
    {
      passive: true,
    },
  );
  if (innerWidth < 700) {
    document.querySelectorAll("#contact, #pjForm").forEach((el) => observer.observe(el));
  }
}
