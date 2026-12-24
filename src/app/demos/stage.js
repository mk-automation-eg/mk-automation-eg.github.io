import { companyHtml } from "../business.js";
import { copy } from "../copy/index.js";
import { reducedMotion } from "../page.js";
import { icon } from "./icons.js";
import { blip, chime } from "./sound.js";

// on while a demo plays by itself: nothing it does may pop up over the page or move it unasked
export const guide = { on: false, scroll: false };

let demoTimers = [];
export let demoRun = 0;

export const later = (callback, delay) => {
  demoTimers.push(setTimeout(callback, delay));
};

export function stopDemo() {
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
  demoRun++;
  document.querySelectorAll(".toast, .packet").forEach((e) => e.remove());
}

// the visitor's company in the title bar, in place of the sample one
export const panelTitle = (title) =>
  `<div class="st">${companyHtml() ? `${title.replace(` · ${copy.demo.cs.name}`, "")} · ${companyHtml()}` : title}<span class="sample">${copy.sample}</span></div>`;

export function lightPipeline(root, step) {
  root.querySelectorAll(".pn").forEach((e, a) => e.classList.toggle("on", a <= step));
  root.querySelectorAll(".pl").forEach((e, a) => e.classList.toggle("go", a < step));
}

export function runPipeline(root, from, to, done) {
  let delay = 0;
  for (let step = from; step <= to; step++) {
    later(() => {
      lightPipeline(root, step);
      blip(step);
    }, delay);
    delay += reducedMotion ? 60 : 420;
  }
  if (done) {
    later(done, delay);
  }
}

export function toast(root, key, values) {
  const [title, body] = copy.demo.toasts[key];
  const fillIn = (template) => template.replace(/\{(\w+)\}/g, (_, name) => (values && values[name]) || "");
  document.querySelectorAll(".toast").forEach((e) => e.remove());
  const narrow = innerWidth < 720;
  if (guide.on && narrow) return;
  const box = document.createElement("div");
  box.className = "toast" + (narrow ? " fixed" : "");
  box.setAttribute("role", "status");
  box.innerHTML = `<span class="ti">${icon("bell")}</span><div><b>${fillIn(title)}</b><span>${fillIn(body)}</span>${narrow ? `<em>${copy.demo.tapSee}</em>` : ""}</div><time>${copy.demo.now}</time>`;
  if (narrow) {
    document.body.appendChild(box);
    box.addEventListener("click", () => {
      root.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
      box.remove();
    });
  } else {
    root.appendChild(box);
  }
  chime();
  setTimeout(() => box.classList.add("out"), narrow ? 5200 : 4200);
  setTimeout(() => box.remove(), narrow ? 5700 : 4700);
}

export function flyPacket(source, target, label) {
  if (reducedMotion || !source || !target) return;
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!from.width || !to.width) return;
  const packet = document.createElement("div");
  packet.className = "packet";
  packet.textContent = label;
  document.body.appendChild(packet);
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width / 2;
  const endY = to.top + 40;
  const middleX = (startX + endX) / 2;
  const middleY = Math.min(startY, endY) - 50;
  packet.animate(
    [
      {
        transform: `translate(${startX}px, ${startY}px) translate(-50%, -50%) scale(.5)`,
        opacity: 0,
      },
      {
        transform: `translate(${middleX}px, ${middleY}px) translate(-50%, -50%) scale(1.05)`,
        opacity: 1,
        offset: 0.5,
      },
      {
        transform: `translate(${endX}px, ${endY}px) translate(-50%, -50%) scale(.6)`,
        opacity: 0.2,
      },
    ],
    {
      duration: 850,
      easing: "cubic-bezier(.3,.7,.3,1)",
    },
  ).onfinish = () => packet.remove();
}

export const lastMessage = () => document.querySelector("#dstage .msgs .msg:not(.typing):last-child");

export function logLine(root, line) {
  const log = root.querySelector(".log");
  if (!log) return;
  const entry = document.createElement("div");
  entry.textContent = line;
  log.appendChild(entry);
  while (log.children.length > 6) log.firstChild.remove();
}
