import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { reducedMotion } from "../page.js";
import { pipeline } from "./icons.js";
import { blip } from "./sound.js";
import { demoRun, later, lightPipeline, logLine, panelTitle, stopDemo, toast } from "./stage.js";

export function phoneDemo(root) {
  const text = copy.demo.phone;
  const systemPanel = () =>
    panelTitle(text.sysT) + pipeline("phone") + `<div class="look"><p class="empty">${text.empty}</p></div><div class="log"></div>`;
  root.innerHTML = `<div class="duo"><div class="call"><div class="who"><span class="cav">AI</span><div><b>${text.callName}</b><small class="cst">${text.incoming}</small></div><span class="ctm">0:00</span></div><div class="wave">${Array.from(
    {
      length: 34,
    },
    (e, index) => `<i style="--h:${10 + Math.round(24 * Math.abs(Math.sin(1.7 * index)))}px;--d:${((index % 7) * -0.12).toFixed(2)}s"></i>`,
  ).join(
    "",
  )}</div><div class="tx" aria-live="polite"><p class="hint">${text.hint}</p></div><button type="button" class="btn primary play">${text.play}</button></div><div class="sys">${systemPanel()}</div></div>`;
  const transcript = root.querySelector(".tx");
  const waveform = root.querySelector(".wave");
  const callStatus = root.querySelector(".cst");
  const callTimer = root.querySelector(".ctm");
  const playButton = root.querySelector(".play");
  const system = root.querySelector(".sys");
  playButton.addEventListener("click", () => {
    stopDemo();
    const run = demoRun;
    playButton.disabled = true;
    transcript.innerHTML = "";
    system.innerHTML = systemPanel();
    callStatus.textContent = text.live;
    lightPipeline(system, 0);
    blip(0);
    let seconds = 0;
    let talking = true;
    const tickSecond = () => {
      if (talking && run === demoRun) {
        callTimer.textContent = `0:${String(seconds).padStart(2, "0")}`;
        seconds++;
        later(tickSecond, 1000);
      }
    };
    tickSecond();
    let delay = 400;
    text.lines.forEach(([speaker, line, cue]) => {
      later(() => {
        if (!(speaker !== "ai" || system.querySelector(".pn:nth-child(3).on"))) {
          lightPipeline(system, 1);
        }
        if (cue === "look") {
          lightPipeline(system, 2);
          blip(2);
          system.querySelector(".look").innerHTML = `<dl>${text.look.map(([e, t]) => `<dt>${e}</dt><dd>${t}</dd>`).join("")}</dl>`;
          logLine(system, "sale.order · A-2291 → stock.picking · out for delivery");
        }
        if (cue === "wa") {
          lightPipeline(system, 3);
          system.querySelector(".look").insertAdjacentHTML("beforeend", `<div class="sent">✓ ${text.wa}</div>`);
          logLine(system, "whatsapp.send · template = driver_contact");
          toast(system, "phone");
        }
        const bubble = document.createElement("p");
        bubble.className = speaker;
        bubble.innerHTML = `<b>${text.who[speaker]}</b>${line}`;
        transcript.appendChild(bubble);
        transcript.scrollTo({
          top: transcript.scrollHeight,
          behavior: reducedMotion ? "auto" : "smooth",
        });
        waveform.classList.add("on");
        waveform.classList.toggle("c", speaker === "c");
      }, delay);
      delay += reducedMotion ? 500 : 900 + 26 * line.length;
      later(() => waveform.classList.remove("on"), delay - 250);
    });
    later(() => {
      talking = false;
      callStatus.textContent = text.ended;
      playButton.disabled = false;
      playButton.textContent = text.again;
      celebrate("phone");
    }, delay);
  });
}
