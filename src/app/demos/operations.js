import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { reducedMotion } from "../page.js";
import { icon, pipeline } from "./icons.js";
import { later, logLine, panelTitle, runPipeline, stopDemo, toast } from "./stage.js";

export function opsDemo(root) {
  const text = copy.demo.ops;
  const tasks = text.tasks.map((r) => r.slice());
  let waiting = text.ap.length;
  let assigned = false;
  let sent = false;
  const initial = (person) => (person ? person.trim()[0] : "?");
  const card = (task, index) =>
    `<li class="ops-t${task[1] ? "" : " free"}${task[3] === text.tasks[4][3] ? " late" : ""}" data-i="${index}"><span class="ops-tt">${task[0]}</span><span class="ops-meta"><span class="ops-av${task[1] ? "" : " none"}" title="${task[1] || text.nobody}">${initial(task[1])}</span><span>${task[1] || text.nobody}</span><em>${task[3]}</em></span></li>`;
  const board = () =>
    text.cols
      .map((c, k) => {
        const list = tasks.map((r, i) => [r, i]).filter(([r]) => r[2] === k);
        return `<div class="ops-col"><h5>${c}<span>${list.length}</span></h5><ul>${list.map(([r, i]) => card(r, i)).join("")}</ul></div>`;
      })
      .join("");
  root.innerHTML = `<div class="sys ops">${panelTitle(text.title)}${pipeline("ops")}
      <div class="ck"><div><span>${text.k[0]}</span><b>49 / 52</b></div><div><span>${text.k[1]}</span><b>3</b></div><div><span>${text.k[2]}</span><b>11</b></div><div class="ops-wait"><span>${text.k[3]}</span><b>${waiting}</b></div></div>
      <div class="fx-card"><h4>${text.apT}</h4><ul class="ops-ap">${text.ap.map((r, i) => `<li data-i="${i}"><span class="ops-av">${initial(r.who)}</span><div class="ops-req"><b>${r.who}</b><span>${r.what}</span><small>${r.note}</small></div><div class="dbtns"><button type="button" class="btn primary sm" data-c="ok">${text.approve}</button><button type="button" class="btn ghost sm" data-c="no">${text.decline}</button></div></li>`).join("")}</ul></div>
      <div class="fx-card"><h4>${text.tkT}<button type="button" class="btn ghost sm" data-a="ai"><span class="ai-chip">AI</span>${text.aiBtn}</button></h4><div class="ops-board">${board()}</div><div class="ops-ai"></div></div>
      <div class="ops-wa" hidden></div>
      <div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${text.sumBtn}</button><button type="button" class="btn ghost sm" data-a="reset">${copy.demo.restart}</button></div><div class="log"><div>hr.attendance · 46 / 52 checked in · 09:00</div></div></div>`;
  const system = root.querySelector(".sys");
  const summaryButton = root.querySelector('[data-a="go"]');
  const assignButton = root.querySelector('[data-a="ai"]');
  const wait = root.querySelector(".ops-wait b");
  root.querySelector('[data-a="reset"]').addEventListener("click", () => {
    stopDemo();
    opsDemo(root);
  });
  root.querySelector(".ops-ap").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-c]");
    if (!button) return;
    const item = button.closest("li");
    const request = text.ap[+item.dataset.i];
    const approved = button.dataset.c === "ok";
    item.classList.add("res");
    item.querySelector(".dbtns").outerHTML =
      `<span class="okline${approved ? "" : " no"}">${approved ? "✓ " + text.approved : "✕ " + text.declined}</span>`;
    wait.textContent = --waiting;
    runPipeline(system, 0, 1);
    logLine(system, `approval.request · ${approved ? "approved" : "declined"} · ${request.short}`);
    if (approved) {
      toast(system, "opsOk", {
        what: request.short,
      });
    }
  });
  assignButton.addEventListener("click", () => {
    if (assigned) return;
    assigned = true;
    assignButton.disabled = true;
    runPipeline(system, 1, 2);
    const box = root.querySelector(".ops-ai");
    text.assign.forEach(([taskIndex, who], order) =>
      later(
        () => {
          tasks[taskIndex][1] = who;
          root.querySelector(".ops-board").innerHTML = board();
          const card = root.querySelector(`.ops-t[data-i="${taskIndex}"]`);
          if (card) {
            card.classList.add("flash");
          }
        },
        reducedMotion ? 0 : 350 * (order + 1),
      ),
    );
    later(
      () => {
        box.innerHTML = `<p class="ops-note"><span class="ai-chip">AI</span>${text.aiNote}</p><ul>${text.assign.map(([k, who, why]) => `<li><b>${tasks[k][0]}</b> → ${who} <small>(${why})</small></li>`).join("")}</ul>`;
        logLine(system, "project.task · auto-assign by workload · 3 tasks");
        toast(system, "opsAi");
      },
      reducedMotion ? 0 : 1300,
    );
  });
  summaryButton.addEventListener("click", () => {
    if (sent) return;
    sent = true;
    summaryButton.disabled = true;
    const whatsapp = root.querySelector(".ops-wa");
    logLine(system, "ai.summary · attendance + tasks + approvals");
    runPipeline(system, 0, 3, () => {
      whatsapp.hidden = false;
      whatsapp.innerHTML = `<p class="ops-wah">${icon("wa")}<b>${text.sumT}</b></p><div class="ops-bub">${text.sum(waiting).replace(/\n/g, "<br>")}<time>${text.time}</time></div>`;
      logLine(system, "whatsapp.send · morning summary · manager");
      toast(system, "ops");
      celebrate("ops");
      summaryButton.hidden = true;
    });
  });
}
