import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { pipeline } from "./icons.js";
import { blip } from "./sound.js";
import { later, logLine, panelTitle, runPipeline, stopDemo, toast } from "./stage.js";

export function clinicDemo(root) {
  const text = copy.demo.clinic;
  const shifts = [
    {
      b: 38,
      lvl: 0,
      now: [3, 5, 3],
      ai: [3, 4, 2],
    },
    {
      b: 21,
      lvl: 1,
      now: [3, 5, 3],
      ai: [2, 3, 2],
    },
    {
      b: 29,
      lvl: 2,
      now: [2, 4, 2],
      ai: [2, 3, 2],
    },
  ];
  const roleColors = ["#0A86B8", "#00A496", "#D97706"];
  root.innerHTML = `<div class="sys">${panelTitle(text.title)}${pipeline("clinic")}<div class="ck"><div><span>${text.k1}</span><b>88</b></div><div><span>${text.k2}</span><b class="ck2">30</b></div><div class="ck3" hidden><span>${text.k3}</span><b>88 / 88 ✓</b></div></div><div class="shifts">${shifts
    .map(
      (shift, index) =>
        `<div class="shift" data-i="${index}"><div class="shtop"><b>${text.shifts[index]}</b><span class="busy l${shift.lvl}">${shift.b} ${text.bk} · ${text.lvls[shift.lvl]}</span></div><div class="bbar"><i style="width:${Math.round((shift.b / 38) * 100)}%"></i></div>${shift.now
          .map((people, role) =>
            ((roleIndex, _, count) =>
              `<div class="role"><span class="rname"><i style="background:${roleColors[roleIndex]}"></i>${text.roles[roleIndex]}</span><span class="dots">${Array.from(
                {
                  length: count,
                },
                () =>
                  `<svg viewBox="0 0 16 16" fill="${roleColors[roleIndex]}"><circle cx="8" cy="4.6" r="3"/><path d="M2.4 15.2c.6-3.3 2.9-5.2 5.6-5.2s5 1.9 5.6 5.2z"/></svg>`,
              ).join("")}</span><b class="rc" data-r="${roleIndex}">${count}</b></div>`)(role, 0, people),
          )
          .join("")}<div class="shnote"></div></div>`,
    )
    .join(
      "",
    )}</div><div class="sugg"><p class="h6"><span class="ai-chip">AI</span><span>${text.aiT}</span></p><p class="ph">${text.ph}</p></div><div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${text.plan}</button><button type="button" class="btn ghost sm" data-a="reset">${copy.demo.restart}</button></div><div class="log"><div>clinic.appointment · tomorrow · 88 bookings</div></div></div>`;
  const system = root.querySelector(".sys");
  const mainButton = root.querySelector('[data-a="go"]');
  const suggestions = root.querySelector(".sugg");
  let stage = 0;
  let staff = 30;
  root.querySelector('[data-a="reset"]').addEventListener("click", () => {
    stopDemo();
    clinicDemo(root);
  });
  mainButton.addEventListener("click", () => {
    if (stage === 0) {
      stage = 1;
      mainButton.disabled = true;
      runPipeline(system, 0, 2);
      logLine(system, "hr.shift · current rota · 30 people");
      logLine(system, "planner · cover every booking with the fewest staff");
      shifts.forEach((shift, index) =>
        later(
          () => {
            const card = system.querySelector(`.shift[data-i="${index}"]`);
            const roles = card.querySelectorAll(".role");
            const changes = [];
            shift.now.forEach((current, role) => {
              const spare = current - shift.ai[role];
              if (!spare) return;
              const dots = roles[role].querySelectorAll(".dots svg");
              for (let dot = current - spare; dot < current; dot++) dots[dot].classList.add("off");
              roles[role].querySelector(".rc").innerHTML = `${current} → <span>${shift.ai[role]}</span>`;
              changes.push(`${text.roles[role]} <bdi>−${spare}</bdi>`);
              staff -= spare;
            });
            card.classList.add("done");
            card.querySelector(".shnote").innerHTML = changes.length ? "✓ " + changes.join(" · ") : text.noChange;
            system.querySelector(".ck2").innerHTML = `30 → <span>${staff}</span>`;
            blip(index + 1);
          },
          500 + 700 * index,
        ),
      );
      later(() => {
        system.querySelector(".ck3").hidden = false;
        suggestions.innerHTML = `<p class="h6"><span class="ai-chip">AI</span><span>${text.aiT}</span></p><p class="ph" style="color:var(--ink)">${text.res}</p>`;
        mainButton.disabled = false;
        mainButton.textContent = text.apply;
        celebrate("clinic");
      }, 2700);
    } else {
      if (stage === 1) {
        stage = 2;
        mainButton.disabled = true;
        runPipeline(system, 3, 3, () => toast(system, "clinic"));
        logLine(system, "hr.shift · rota updated · 23 people");
        logLine(system, "whatsapp.send · new shifts to 23 staff");
        suggestions.insertAdjacentHTML("beforeend", `<span class="okline">✓ ${text.applied}</span>`);
      }
    }
  });
}
