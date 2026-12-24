import { companyHtml } from "../business.js";
import { copy } from "../copy/index.js";
import { lang, reducedMotion } from "../page.js";
import { chatPanels } from "./chat-systems.js";
import { later, stopDemo } from "./stage.js";

// A demo that is a chat on one side and the system it writes to on the other: it plays the lines of the current
// step, offers the reply buttons, and passes every effect to the system panel
export function chatDemo(key, root) {
  const text = copy.demo[key];
  // the customer-facing assistants speak in the visitor's company name once it is known
  const branded = (words) => (companyHtml() && ["cs", "rest", "book"].includes(key) ? words.split(text.name).join(companyHtml()) : words);
  root.innerHTML = `<div class="duo"><div class="chat ${key === "odoo" ? "odoo" : "wa"}"><div class="ch"><span class="cav">${text.av}</span><div><b>${branded(text.name)}</b><small>${text.sub}</small></div></div><div class="msgs" aria-live="polite"></div><div class="opts"></div></div><div class="sys"></div></div>`;
  const messages = root.querySelector(".msgs");
  const options = root.querySelector(".opts");
  const system = root.querySelector(".sys");
  let values = {};
  let current = null;
  let minutes = 0;
  const fillIn = (template) => template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  const scrollDown = () =>
    messages.scrollTo({
      top: messages.scrollHeight,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  const addBubble = (words, mine) => {
    const bubble = document.createElement("div");
    bubble.className = "msg" + (mine ? " me" : "");
    bubble.innerHTML =
      fillIn(branded(words)).replace(/\n/g, "<br>") +
      `<time>${((clock) => {
        const hour = Math.floor(clock / 60) % 24;
        return `${hour % 12 || 12}:${String(clock % 60).padStart(2, "0")} ${lang === "ar" ? (hour < 12 ? "ص" : "م") : hour < 12 ? "AM" : "PM"}`;
      })(text.t0 + minutes++)}</time>`;
    messages.appendChild(bubble);
    scrollDown();
  };
  const setTyping = (visible) => {
    let dots = messages.querySelector(".typing");
    if (visible && !dots) {
      dots = document.createElement("div");
      dots.className = "msg typing";
      dots.innerHTML = "<i></i><i></i><i></i>";
      messages.appendChild(dots);
      scrollDown();
    }
    if (!visible && dots) {
      dots.remove();
    }
  };
  function goTo(node) {
    current = text.n[node];
    let delay = 380;
    current.b.forEach((line) => {
      later(() => setTyping(true), delay);
      delay += reducedMotion ? 250 : Math.min(1400, 520 + 6 * line.length);
      later(() => {
        setTyping(false);
        addBubble(line);
      }, delay);
      delay += 200;
    });
    if (current.fx) {
      later(() => chatPanels[key](system, current.fx, values), delay - 100);
    }
    if (current.pay) {
      later(() => {
        const lastTime = messages.querySelector(".msg:last-child time");
        if (lastTime) {
          lastTime.insertAdjacentHTML("beforebegin", `<button type="button" class="paybtn">${fillIn(text.payL)}</button>`);
          scrollDown();
        }
      }, delay);
    }
    later(() => {
      options.innerHTML = current.o.map((option, index) => `<button type="button" data-i="${index}"${option[1] === "_reset" ? " data-end" : ""}>${option[0]}</button>`).join("");
    }, delay);
  }
  function restart() {
    values = {};
    minutes = 0;
    current = null;
    messages.innerHTML = "";
    options.innerHTML = "";
    chatPanels[key](system, "reset", values);
    goTo(text.start);
  }
  messages.addEventListener("click", (event) => {
    const payButton = event.target.closest(".paybtn");
    if (!payButton || payButton.disabled || !current || !current.pay) return;
    const nextNode = current.pay;
    payButton.disabled = true;
    payButton.textContent = text.paying;
    later(() => {
      payButton.textContent = text.paidL;
      payButton.classList.add("done");
      goTo(nextNode);
    }, 900);
  });
  options.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !current) return;
    const option = current.o[+button.dataset.i];
    options.innerHTML = "";
    if (option[1] === "_reset") {
      stopDemo();
      return restart();
    }
    if (option[2]) {
      Object.assign(values, option[2]);
    }
    addBubble(option[0], true);
    goTo(option[1]);
  });
  restart();
}
