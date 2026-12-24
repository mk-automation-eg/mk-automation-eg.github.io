import { copy, marioCopy } from "../copy/index.js";
import { find, mail, reducedMotion, waNumber } from "../page.js";
import { conversation } from "./state.js";

export const mario = find("#mario");
export const marioButton = find("#mbtn");
export const bubble = find("#mbub");
export const bubbleText = find("#mbubTxt");
export const bubbleChips = find("#mbubChips");
export const chatPanel = find("#mpanel");
export const chatMessages = find("#mmsgs");
export const chatChips = find("#mchips");
export const chatInput = find("#mtext");
export const chatShade = find("#mshade");


const chipIcons = {
  "ask:2": '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
  "ask:1":
    '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  "n:demo": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
  "ask:3": '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
};

export const chipHtml = ([label, action], withIcon) =>
  withIcon && chipIcons[action]
    ? `<button type="button" class="mchip" data-act="${action}"><svg viewBox="0 0 24 24">${chipIcons[action]}</svg><span>${label}</span></button>`
    : action === "mail"
      ? `<a class="mchip" href="mailto:${mail}?subject=${encodeURIComponent(copy.subject)}" target="_blank" rel="noopener">${label}</a>`
      : action === "wa"
        ? `<a class="mchip" href="https://wa.me/${waNumber}" target="_blank" rel="noopener">${label}</a>`
        : `<button type="button" class="mchip" data-act="${action}">${label}</button>`;

export const scrollChat = () =>
  chatMessages.scrollTo({
    top: chatMessages.scrollHeight,
    behavior: reducedMotion ? "auto" : "smooth",
  });

export function addMessage(words, mine) {
  const message = document.createElement("div");
  message.className = "mm" + (mine ? " me" : "");
  message.textContent = words;
  chatMessages.appendChild(message);
  scrollChat();
}

// the first count letters show; the rest only hold their place
export function typeLetters(box, letters, count) {
  box.textContent = letters.slice(0, count).join("");
  if (count < letters.length)
    box.append(
      Object.assign(document.createElement("span"), {
        className: "mrest",
        ariaHidden: "true",
        textContent: letters.slice(count).join(""),
      }),
    );
}

export function reply(words, chips, opening) {
  const turn = ++conversation.turn;
  chatChips.innerHTML = "";
  chatChips.classList.toggle("start", !!opening);
  const dots = document.createElement("div");
  dots.className = "mm typing";
  dots.innerHTML = "<i></i><i></i><i></i>";
  setTimeout(() => {
    chatMessages.appendChild(dots);
    scrollChat();
    mario.classList.add("talk");
  }, 150);
  setTimeout(
    () => {
      dots.remove();
      const message = document.createElement("div");
      message.className = "mm";
      chatMessages.appendChild(message);
      const letters = Array.from(words);
      const step = reducedMotion ? letters.length : Math.max(1, Math.ceil(letters.length / 45));
      let shown = 0;
      // the bubble has its full size from the first word, so nothing jumps; a reply taller than the chat starts at its top
      typeLetters(message, letters, 0);
      chatMessages.scrollTop =
        message.offsetHeight > chatMessages.clientHeight - 28 ? message.offsetTop - chatMessages.offsetTop - 10 : chatMessages.scrollHeight;
      const typeNext = () => {
        shown = Math.min(letters.length, shown + step);
        typeLetters(message, letters, shown);
        if (shown < letters.length) {
          setTimeout(typeNext, 22);
        } else {
          mario.classList.remove("talk");
          if (turn === conversation.turn) {
            chatChips.innerHTML = (chips || []).map((e) => chipHtml(e, opening)).join("");
          }
          if (!(message.offsetHeight > chatMessages.clientHeight - 28)) {
            scrollChat();
          }
          wave();
        }
      };
      typeNext();
    },
    reducedMotion ? 200 : 650,
  );
}

export function showTopic(key) {
  const text = marioCopy;
  const topic = text.n[key];
  reply(topic.t, key === "start" ? topic.c : [...topic.c, [text.menu, "n:start"]], key === "start");
}

export function wave() {
  if (!reducedMotion) {
    mario.classList.remove("waving");
    mario.offsetWidth;
    mario.classList.add("waving");
    clearTimeout(wave.t);
    wave.t = setTimeout(() => mario.classList.remove("waving"), 2600);
  }
}

export function openChat(withGreeting) {
  bubble.hidden = true;
  marioButton.classList.remove("fresh");
  chatPanel.hidden = false;
  marioButton.setAttribute("aria-expanded", "true");
  mario.classList.add("open");
  mario.classList.remove("hello", "intro");
  if (innerWidth <= 620) {
    chatShade.hidden = false;
    chatPanel.setAttribute("aria-modal", "true");
    chatPanel.focus({
      preventScroll: true,
    });
  }
  document.documentElement.classList.add("mario-open");
  if (!(chatMessages.children.length || withGreeting === false)) {
    showTopic("start");
  }
  if (matchMedia("(pointer: fine)").matches) {
    chatInput.focus({
      preventScroll: true,
    });
  }
}

// the visitor drops the recording: nothing is uploaded
export const dropRecording = () => {
  conversation.recorder.dropped = true;
  if (conversation.recorder.state !== "inactive") {
    conversation.recorder.stop();
  }
};

export const closeChat = () => {
  const hadFocus = chatPanel.contains(document.activeElement);
  chatPanel.hidden = true;
  chatShade.hidden = true;
  mario.classList.remove("open");
  chatPanel.removeAttribute("aria-modal");
  document.documentElement.classList.remove("mario-open");
  if (conversation.recorder) {
    dropRecording();
  }
  marioButton.setAttribute("aria-expanded", "false");
  if (hadFocus) {
    marioButton.focus({
      preventScroll: true,
    });
  }
};
