import { copy, factoryDue, factoryReady } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { reducedMotion } from "../page.js";
import { pipeline } from "./icons.js";
import { blip } from "./sound.js";
import { demoRun, later, logLine, panelTitle, runPipeline, stopDemo, toast } from "./stage.js";

export function factoryDemo(root) {
  const text = copy.demo.factory;
  const materials = text.mats;
  root.innerHTML = `<div class="sys">${panelTitle(text.title)}${pipeline("factory")}<div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${text.ask}</button><button type="button" class="btn ghost sm" data-a="reset">${copy.demo.restart}</button></div>\n      <div class="fx-card"><h4>${text.order}<span class="verdict" id="fv">${text.vq}</span></h4><p class="fx-p">${text.orderD}</p></div>\n      <div class="fx-card"><h4>${text.matT}</h4>${materials.map(([material, needed, _stock, unit], index) => `<div class="mat" data-i="${index}"><span>${material}</span><span class="ms">${text.need} ${needed.toLocaleString("en-US")} ${unit}</span><span class="mb"><i></i></span><span class="mv"></span></div>`).join("")}<div class="fx-ai" hidden></div></div>\n      <div class="fx-card locked" id="fplan"><h4>${text.planT}</h4><div class="plan-steps">${text.plan.map(([step, when]) => `<div class="pstep"><b>${step}</b><span>${when}</span></div>`).join("")}</div><div class="pgb"><i></i></div><span class="pc">0 / 500 ${text.units}</span></div>\n      <div class="fx-card locked" id="fdel"><h4>${text.delT}</h4><p class="fx-p" id="fdelT">${text.delWait}</p></div>\n      <div class="log"><div>sale.order · 500 shelving units · due ${factoryDue}</div></div></div>`;
  const system = root.querySelector(".sys");
  const mainButton = root.querySelector('[data-a="go"]');
  const verdict = root.querySelector("#fv");
  const shortageNote = root.querySelector(".fx-ai");
  const planCard = root.querySelector("#fplan");
  const deliveryCard = root.querySelector("#fdel");
  let stage = 0;
  root.querySelector('[data-a="reset"]').addEventListener("click", () => {
    stopDemo();
    factoryDemo(root);
  });
  mainButton.addEventListener("click", () => {
    if (stage === 0) {
      stage = 1;
      mainButton.disabled = true;
      verdict.textContent = text.vwait;
      runPipeline(system, 0, 2);
      logLine(system, "mrp.bom · 500 units → materials needed");
      materials.forEach(([_name, needed, inStock, unit], index) =>
        later(
          () => {
            const row = system.querySelector(`.mat[data-i="${index}"]`);
            const enough = inStock >= needed;
            row.classList.add(enough ? "good" : "short");
            row.querySelector(".mb i").style.setProperty("--v", Math.min(1, inStock / needed));
            row.querySelector(".mv").innerHTML =
              `${text.stock} ${inStock.toLocaleString("en-US")} ${unit} · <b>${enough ? text.enough + " ✓" : text.short + " " + (needed - inStock) + " " + unit}</b>`;
            blip(index + 1);
          },
          500 + 600 * index,
        ),
      );
      later(
        () => {
          verdict.textContent = text.vwarn;
          verdict.className = "verdict warn";
          logLine(system, "stock.quant · powder paint 28 / 40 kg");
          shortageNote.hidden = false;
          shortageNote.innerHTML = `<p><span class="ai-chip">AI</span>${text.aiShort}</p><button type="button" class="btn primary sm" data-a="buy">${text.approve}</button>`;
          shortageNote.querySelector('[data-a="buy"]').addEventListener("click", (event) => {
            event.currentTarget.outerHTML = `<span class="okline">✓ ${text.approved}</span>`;
            runPipeline(system, 3, 3, () => toast(system, "factory1"));
            logLine(system, "purchase.order · 12 kg powder paint · supplier");
            const paintRow = system.querySelector('.mat[data-i="1"]');
            paintRow.classList.remove("short");
            paintRow.classList.add("good", "fixed");
            paintRow.querySelector(".mb i").style.setProperty("--v", 1);
            paintRow.querySelector(".mv b").textContent = text.arriving + " ✓";
            verdict.textContent = text.vok;
            verdict.className = "verdict ok";
            planCard.classList.remove("locked");
            mainButton.textContent = text.run;
            mainButton.disabled = false;
            stage = 2;
          });
        },
        500 + 600 * materials.length + 200,
      );
    } else if (stage === 2) {
      stage = 3;
      mainButton.disabled = true;
      const planSteps = system.querySelectorAll(".pstep");
      const progressBar = system.querySelector(".pgb i");
      const progressText = system.querySelector(".pc");
      const run = demoRun;
      const startedAt = performance.now();
      const duration = reducedMotion ? 10 : 3000;
      const planFrame = (now) => {
        if (run !== demoRun) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const current = Math.min(2, Math.floor(3 * progress));
        progressBar.style.transform = `scaleX(${progress})`;
        progressText.textContent = `${Math.round(500 * progress)} / 500 ${text.units}`;
        planSteps.forEach((planStep, index) => {
          planStep.classList.toggle("done", index < current || progress >= 1);
          planStep.classList.toggle("on", index === current && progress < 1);
        });
        if (progress < 1) {
          requestAnimationFrame(planFrame);
        } else {
          deliveryCard.classList.remove("locked");
          deliveryCard.classList.add("ready");
          system.querySelector("#fdelT").textContent = "✓ " + text.delOk;
          logLine(system, `stock.picking · delivery ready · Thu ${factoryReady}`);
          toast(system, "factory2");
          celebrate("factory");
          mainButton.textContent = text.again;
          mainButton.disabled = false;
          stage = 4;
        }
      };
      requestAnimationFrame(planFrame);
    } else if (stage === 4) {
      stopDemo();
      factoryDemo(root);
    }
  });
}
