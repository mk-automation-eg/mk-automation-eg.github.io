import { guide } from "../demos/stage.js";
import { marioCopy } from "../copy/index.js";
import { reducedMotion } from "../page.js";
import { bubble, bubbleChips, bubbleText, chatPanel, chipHtml, mario, typeLetters, wave } from "./chat.js";

let bubbleTimer = 0;
let bubbleTyping = 0;
let happyTimer = 0;
let lastHappy = 0;

export function celebrate(key) {
  if (guide.on) return;
  const now = Date.now();
  if (!(now - lastHappy < 3000)) {
    lastHappy = now;
    mario.classList.add("happy");
    clearTimeout(happyTimer);
    happyTimer = setTimeout(() => mario.classList.remove("happy"), 2600);
    if (chatPanel.hidden) {
      showBubble(marioCopy.react[key], null, 5500);
    } else {
      wave();
    }
  }
}

// on phones his bubble steps out of sight while it would lie over one of the page's own buttons
const clearOfButtons = () => {
  const bubbleBox = bubble.getBoundingClientRect();
  bubble.classList.toggle(
    "yield",
    innerWidth <= 620 &&
      [...document.querySelectorAll("main .s-btn")].some((button) => {
        const buttonBox = button.getBoundingClientRect();
        return (
          buttonBox.width &&
          buttonBox.left < bubbleBox.right &&
          buttonBox.right > bubbleBox.left &&
          buttonBox.top < bubbleBox.bottom &&
          buttonBox.bottom > bubbleBox.top
        );
      }),
  );
};

export function showBubble(words, chips, hideAfter, typed) {
  if (!chatPanel.hidden) return;
  if (innerWidth < 700 && /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "")) return;
  clearTimeout(bubbleTimer);
  clearInterval(bubbleTyping);
  bubbleChips.innerHTML = "";
  bubble.hidden = false;
  wave();
  // on desktop his greeting moves beside him, as wide as fits, when that covers less of the picture at the top of the page
  mario.classList.remove("side");
  bubble.style.maxWidth = "";
  const heroParts = innerWidth > 620 && !mario.classList.contains("moved") ? [...document.querySelectorAll(".rig > *, .snote")] : [];
  if (heroParts.length) {
    bubbleText.textContent = words;
    bubbleChips.innerHTML = (chips || []).map((e) => chipHtml(e)).join("");
    const cover = () => {
      const bubbleBox = bubble.getBoundingClientRect();
      return heroParts.reduce((covered, part) => {
        const partBox = part.getBoundingClientRect();
        return (
          covered +
          Math.max(0, Math.min(bubbleBox.right, partBox.right) - Math.max(bubbleBox.left, partBox.left)) *
            Math.max(0, Math.min(bubbleBox.bottom, partBox.bottom) - Math.max(bubbleBox.top, partBox.top))
        );
      }, 0);
    };
    let best = [cover(), ""];
    for (const width of ["480px", "460px", "450px", "440px", "400px"]) {
      if (!best[0]) break;
      mario.classList.add("side");
      bubble.style.maxWidth = width;
      const covered = cover();
      if (covered < best[0]) {
        best = [covered, width];
      }
    }
    mario.classList.toggle("side", !!best[1]);
    bubble.style.maxWidth = best[1];
    bubbleChips.innerHTML = "";
  }
  const finish = () => {
    bubbleText.textContent = words;
    bubbleChips.innerHTML = (chips || []).map((e) => chipHtml(e)).join("");
    bubbleChips.style.visibility = "";
    mario.classList.remove("talk");
  };
  if (typed && !reducedMotion) {
    const letters = Array.from(words);
    const sameChips = chips;
    let shown = 0;
    // the button holds its place too, unseen until he has finished
    typeLetters(bubbleText, letters, 0);
    bubbleChips.innerHTML = (sameChips || []).map((e) => chipHtml(e)).join("");
    bubbleChips.style.visibility = "hidden";
    mario.classList.add("talk");
    bubbleTyping = setInterval(() => {
      shown += 2;
      typeLetters(bubbleText, letters, shown);
      if (shown >= letters.length) {
        clearInterval(bubbleTyping);
        finish();
      }
    }, 40);
  } else finish();
  clearOfButtons();
  if (hideAfter) {
    bubbleTimer = setTimeout(() => {
      bubble.hidden = true;
    }, hideAfter);
  }
}

export function keepBubbleClear() {
  addEventListener(
    "scroll",
    () => {
      if (!bubble.hidden) {
        requestAnimationFrame(clearOfButtons);
      }
    },
    {
      passive: true,
    },
  );
}
