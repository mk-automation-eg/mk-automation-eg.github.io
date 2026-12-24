// A demo that plays by itself: a pointer presses its real buttons in turn, then the bar under it says what just
// happened. It starts once, when the visitor first reaches the demos, and stops at their first touch.
import { withCompany } from "../business.js";
import { businessCopy as text, copy } from "../copy/index.js";
import { find, lang, reducedMotion, waNumber } from "../page.js";
import { guide } from "./stage.js";

const main = '[data-a="go"]';
// the next line of a chat: its payment button, or the first reply it offers
const reply = '.paybtn:not(:disabled), .opts button[data-i="0"]:not([data-end])';
const chat = { steps: [reply, reply, reply, reply, reply], end: ".opts [data-end]" };
// the buttons to press, and what shows that the last one has finished
const scripts = {
  hr: { steps: ['[data-act="whyCut"]', '[data-act="reviewed"]', '[data-act="confirm"]'] },
  ops: { steps: ['.ops-ap [data-c="ok"]', '[data-a="ai"]', main], end: ".ops-wa:not([hidden])" },
  retail: { steps: [main, main] },
  factory: { steps: [main, '[data-a="buy"]', main], end: "#fdel.ready" },
  clinic: { steps: [main, main] },
  loyalty: { steps: ['[data-a="scan"]', '[data-a="win"]'] },
  phone: { steps: [".play"], end: ".play:not(:disabled)" },
  odoo: chat,
  cs: chat,
  rest: chat,
  book: chat,
  // this one has no last line of its own: any question leads to another
  mgr: { steps: [reply, reply, reply], end: chat.end },
};
const needs = { odoo: "erp-odoo", hr: "erp-odoo", ops: "erp-odoo", retail: "erp-odoo", factory: "erp-odoo", clinic: "custom-software", loyalty: "web-mobile", apps: "web-mobile" };

const bar = find("#dbar");
const stage = find("#dstage");
const panel = find("#dpanel");
let demo = "";
let step = 0;
let timer = 0;
let playing = false;
let waiting = false;
let hand = null;
let reopen = () => {};
let arrival = null;

const wait = (callback, delay) => (timer = setTimeout(callback, delay));
const button = (act, label, kind = "ghost") => `<button type="button" class="s-btn ${kind}" data-play="${act}">${label}</button>`;
const offer = (label) => (bar.innerHTML = button("play", label, "primary"));
function showPlaying() {
  waiting = false;
  bar.innerHTML = `<p><i class="dlive"></i>${text.playing}</p>${button("stop", text.stop)}`;
}

// calls back once the button (or the sign of the end) is there; a demo takes its own time between two steps
function whenThere(selector, callback, tries = 100) {
  const target = selector && stage.querySelector(selector);
  if (target && !target.disabled) callback(target);
  else if (tries) wait(() => whenThere(selector, callback, tries - 1), 250);
  else halt();
}

function release() {
  clearTimeout(timer);
  playing = false;
  guide.on = false;
  if (hand) hand.remove();
  hand = null;
}

function halt() {
  release();
  offer(step ? text.resume : text.play);
}

function finish() {
  release();
  // the demo's last notifications still arrive after this, and would cover the result
  guide.on = true;
  step = 0;
  bar.innerHTML = `<p role="status">${text.results[demo]}</p><a class="s-btn primary" href="${lang === "ar" ? "/ar" : ""}/contact/?need=${needs[demo] || "ai-agents"}"><span>${withCompany(text.want, text.mine)}</span></a><a class="s-btn ghost" href="https://wa.me/${waNumber}?text=${encodeURIComponent(text.waWant.replace("{demo}", copy.demo.tabs[demo]))}" target="_blank" rel="noopener">${text.wa}</a>${button("play", text.again)}`;
  if (guide.scroll) bar.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
}

function press(target, then) {
  const from = panel.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  if (!hand) {
    hand = document.createElement("span");
    hand.className = "dhand";
    hand.setAttribute("aria-hidden", "true");
    hand.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z"/></svg>';
    hand.style.transform = `translate(${from.width / 2}px, ${box.top - from.top + 120}px)`;
    panel.append(hand);
    hand.getBoundingClientRect();
  }
  hand.style.transform = `translate(${box.left - from.left + box.width / 2}px, ${box.top - from.top + box.height / 2}px)`;
  wait(
    () => {
      if (hand) hand.classList.add("tap");
      wait(() => {
        if (hand) hand.classList.remove("tap");
        // detail 1 is a pointer's click, so the demo does not move the keyboard focus
        target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
        then();
      }, 180);
    },
    reducedMotion ? 0 : 750,
  );
}

function next() {
  const { steps, end } = scripts[demo];
  if (step >= steps.length || (steps === chat.steps && stage.querySelector(end))) {
    return end ? whenThere(end, () => wait(finish, 900)) : wait(finish, 1600);
  }
  whenThere(steps === chat.steps ? `${reply}, ${end}` : steps[step], (target) => {
    if (target.matches("[data-end]")) return next();
    const { top, bottom } = target.getBoundingClientRect();
    const hidden = top < 90 || bottom > innerHeight - 90;
    // the page moves only for a visitor who asked to watch; for anyone else the demo waits until its next button is seen
    if (hidden && !guide.scroll) {
      if (!waiting) offer(step ? text.resume : text.play);
      waiting = true;
      return wait(next, 400);
    }
    if (waiting) showPlaying();
    if (hidden) target.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
    wait(() => press(target, () => {
      step++;
      wait(next, demo === "hr" ? 3200 : 1500);
    }), hidden ? 700 : 0);
  });
}

export function playDemo(asked) {
  release();
  playing = true;
  guide.on = true;
  guide.scroll = asked;
  showPlaying();
  wait(next, 700);
}

// a demo was opened: whatever was playing ends, and the bar offers this one
export function readyToPlay(key) {
  release();
  demo = key;
  step = 0;
  bar.hidden = !scripts[key];
  if (scripts[key]) offer(text.play);
  // watched only from the first drawing on: a jump straight to an empty stage would go unnoticed
  if (arrival) arrival.observe(stage);
}

export function startPlay(openAgain) {
  reopen = openAgain;
  let touched = false;
  const lab = panel.parentNode;
  ["pointerdown", "keydown"].forEach((kind) =>
    lab.addEventListener(kind, (event) => {
      touched = true;
      if (bar.contains(event.target)) return;
      if (playing) halt();
      guide.on = false;
    }),
  );
  bar.addEventListener("click", (event) => {
    const chosen = event.target.closest("[data-play]");
    if (!chosen) return;
    if (chosen.dataset.play === "stop") {
      halt();
      step = 0;
      return offer(text.play);
    }
    mkTrack("demo-play:" + demo);
    if (!step) reopen();
    playDemo(true);
  });
  if (reducedMotion || !("IntersectionObserver" in window)) return;
  // the demo has come well into the screen
  arrival = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting) || !arrival) return;
      arrival.disconnect();
      arrival = null;
      if (!touched && !playing && scripts[demo]) playDemo(false);
    },
    { rootMargin: "-30% 0px -20% 0px" },
  );
}
