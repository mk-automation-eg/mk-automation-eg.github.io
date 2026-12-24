import { actionCopy, copy, marioCopy } from "../copy/index.js";
import { activeDemo, openDemo } from "../demos/lab.js";
import { find, home, toHome } from "../page.js";
import { askMario } from "./answers.js";
import {
  addMessage,
  bubble,
  bubbleChips,
  bubbleText,
  chatChips,
  chatInput,
  chatPanel,
  chatShade,
  closeChat,
  mario,
  marioButton,
  openChat,
  reply,
  showTopic,
} from "./chat.js";
import { toContact } from "./contact.js";
import { scrollToSection } from "./guide.js";
import { conversation } from "./state.js";
import { scriptedReply } from "./topics.js";
import { sendVoice, unsentVoice } from "./voice.js";

const wizardAnswers = {};
const menuChip = [marioCopy.menu, "n:start"];

// three questions with ready answers; what the visitor picked becomes the note for the contact form
function runWizard(action, label) {
  const wizard = marioCopy.wiz;

  if (action === "w:1") {
    if (chatPanel.hidden) {
      openChat(false);
    }
    if (label) {
      addMessage(label, true);
    }
    reply(
      wizard.q1,
      wizard.a1.map((answer, index) => [answer, "w2:" + index]),
    );
  }
  if (action.startsWith("w2:")) {
    wizardAnswers.business = wizard.a1[+action.slice(3)];
    addMessage(label, true);
    reply(
      wizard.q2,
      wizard.a2.map((answer, index) => [answer, "w3:" + index]),
    );
  }
  if (action.startsWith("w3:")) {
    wizardAnswers.problem = wizard.a2[+action.slice(3)];
    addMessage(label, true);
    reply(
      wizard.q3,
      wizard.a3.map((answer, index) => [answer, "w4:" + index]),
    );
  }
  if (action.startsWith("w4:")) {
    wizardAnswers.size = wizard.a3[+action.slice(3)];
    addMessage(label, true);
    const request = wizard.msg(wizardAnswers.business, wizardAnswers.problem, wizardAnswers.size);
    conversation.note = conversation.note && !conversation.note.includes(request) ? conversation.note + "\n\n" + request : request;
    reply(wizard.done, [[wizard.go, "contact:-1"], menuChip]);
  }
}

// what each button in the chat and in Mario's bubble does, by the start of its data-act
function runAction(action, label) {
  if (action === "open") {
    openChat();
    return;
  }
  if (/^w:1$|^w[234]:/.test(action)) return runWizard(action, label);
  if (action === "explain") {
    if (label) {
      addMessage(label, true);
    }
    const info = copy.demo.info[activeDemo];
    reply(`${info.h}. ${info.p}`, [[marioCopy.explainOpen, "goto:#demos"], menuChip]);
    return;
  }
  if (action.startsWith("n:")) {
    if (chatPanel.hidden) {
      openChat(false);
    }
    if (label) {
      addMessage(label, true);
    }
    showTopic(action.slice(2));
    return;
  }
  // an opening chip is the visitor's own sentence, so it goes to Mario as a message and the diagnosis starts
  if (action.startsWith("ask:")) {
    if (chatPanel.hidden) {
      openChat(false);
    }
    chatChips.innerHTML = "";
    addMessage(label, true);
    const api = mario.dataset.api;
    if (api) {
      askMario(api, label);
    } else {
      scriptedReply(label);
    }
    return;
  }
  if (action.startsWith("demo:")) {
    const key = action.slice(5);
    if (!home) return toHome("#demo-" + key);
    if (chatPanel.hidden) {
      openChat(false);
    }
    if (label) {
      addMessage(label, true);
    }
    scrollToSection("#demos");
    mkTrack("demo-open:" + key);
    if (key !== activeDemo) {
      openDemo(key, true);
    }
    reply(marioCopy.opened, [[marioCopy.menu, "n:start"]]);
    return;
  }
  if (action === "revoice") {
    if (unsentVoice) {
      sendVoice(unsentVoice);
    }
    return;
  }
  if (action === "retry") {
    // asks the same question again, once the AI may be back
    const api = mario.dataset.api;
    if (api && conversation.lastQuestion) {
      addMessage(conversation.lastQuestion, true);
      askMario(api, conversation.lastQuestion);
    }
    return;
  }
  if (action.startsWith("goto:")) {
    scrollToSection(action.slice(5));
  } else if (action.startsWith("go:")) {
    location.href = action.slice(3);
  } else if (action.startsWith("contact:")) toContact();
}

export function startControls() {
  chatShade.addEventListener("click", () => closeChat());
  [chatChips, bubbleChips].forEach((row) =>
    row.addEventListener("click", (event) => {
      const chip = event.target.closest("button.mchip");
      if (chip) {
        runAction(chip.dataset.act, row === chatChips || /^(n:|demo:|w:|ask:)/.test(chip.dataset.act) ? chip.textContent : "");
      }
    }),
  );
  marioButton.addEventListener("click", () => {
    if (chatPanel.hidden) {
      openChat();
    } else {
      closeChat();
    }
  });
  find("#mClose").addEventListener("click", closeChat);
  find("#mbubX").addEventListener("click", () => {
    bubble.hidden = true;
  });
  // tapping Mario's words does what the button under them does
  bubbleText.addEventListener("click", () => {
    const chip = bubbleChips.querySelector("button");
    if (chip) {
      chip.click();
    } else {
      openChat();
    }
  });
  addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeChat();
      bubble.hidden = true;
    }
    // on phones the chat covers the page, so Tab stays inside it; on wide screens it sits beside the page
    if (event.key !== "Tab" || chatPanel.hidden || !chatPanel.hasAttribute("aria-modal")) return;
    const focusable = [...chatPanel.querySelectorAll("a[href], button, input")].filter(
      (control) => !control.disabled && control.getClientRects().length,
    );
    const focused = document.activeElement;
    const outside = !chatPanel.contains(focused) || focused === chatPanel;
    if (
      event.shiftKey ? outside || focused === focusable[0] : !chatPanel.contains(focused) || focused === focusable[focusable.length - 1]
    ) {
      event.preventDefault();
      focusable[event.shiftKey ? focusable.length - 1 : 0].focus();
    }
  });
  find("#mform").addEventListener("submit", (event) => {
    event.preventDefault();
    const words = chatInput.value.trim();
    if (!words) return;
    // sent while Mario is still answering: the words stay in the box
    if (conversation.answering) {
      reply(actionCopy.wait, []);
      return;
    }
    mario.classList.add("asked");
    // a transcript the visitor sends (edited or not) is still a voice question
    const heard = !!conversation.heardText;
    conversation.heardText = "";
    chatInput.value = "";
    addMessage(words, true);
    const api = mario.dataset.api;
    if (api) {
      askMario(api, words, heard);
    } else {
      scriptedReply(words);
    }
  });
}
