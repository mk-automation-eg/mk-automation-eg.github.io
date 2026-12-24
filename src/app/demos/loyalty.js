import { companyHtml } from "../business.js";
import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { pipeline } from "./icons.js";
import { blip } from "./sound.js";
import { demoRun, later, logLine, panelTitle, runPipeline, toast } from "./stage.js";

export function loyaltyDemo(root) {
  const text = copy.demo.ld;
  const format = (amount) => amount.toLocaleString("en-US");
  let points = 1240;
  let visits = 8930;
  let sales = 214600;
  let scanned = 0;
  const toGold = (balance) => text.toGold.replace("{n}", format(2000 - balance));
  let qrCells = "";
  for (let cell = 0; cell < 121; cell++) {
    const row = Math.floor(cell / 11);
    const column = cell % 11;
    qrCells += `<i class="${(row < 3 && column < 3) || (row < 3 && column > 7) || (row > 7 && column < 3) || (7 * row + 13 * column + row * column) % 5 < 2 ? "" : "e"}"></i>`;
  }
  root.innerHTML = `<div class="duo"><div class="lph">\n      <div class="lph-top"><b>${companyHtml() || text.brand}</b><small>${text.hi}</small></div>\n      <div class="lcard"><span class="tier">${text.tier}</span><div class="lpts"><b id="lpts">${format(points)}</b> ${text.pts}</div><div class="lbar"><i style="--v:${points / 2000}"></i></div><small id="lgold">${toGold(points)}</small></div>\n      <div class="lscan"><button type="button" class="btn primary sm" data-a="scan">${text.scan}</button><div class="lqr" hidden><div class="q">${qrCells}</div><small>${text.scanning}</small></div><p class="lpaid" hidden>✓ ${text.paid}</p></div>\n      <div class="loffer" hidden><small><span class="ai-chip">AI</span>${text.offerT}</small><p>${text.offer}</p><button type="button" class="btn ghost sm" data-a="save">${text.save}</button></div>\n      <div class="lrw"><small>${text.rewards}</small><div class="rwl">${text.rw.map(([reward, cost]) => `<span>${reward}<b>${format(cost)} ${text.pts}</b></span>`).join("")}</div></div>\n    </div><div class="sys">${panelTitle(text.dashT)}${pipeline("loyalty")}\n      <div class="ck"><div><span>${text.k[0]}</span><b>12,480</b></div><div><span>${text.k[1]}</span><b class="lv">${format(visits)}</b></div><div><span>${text.k[2]}</span><b class="lg">${format(sales)}</b></div></div>\n      <div class="fx-card"><h4>${text.feedT}</h4><ul class="hfeed lfeed">${text.feed.map(([customer, earned]) => `<li><span class="av" style="background:#0A86B8">${customer[0]}</span><span>${customer}</span><em class="ok">${earned}</em></li>`).join("")}</ul></div>\n      <div class="fx-ai lwin"><p><span class="ai-chip">AI</span><b>${text.winT}:</b> ${text.win}</p><button type="button" class="btn primary sm" data-a="win">${text.winBtn}</button></div>\n      <div class="log"><div>loyalty.member · 12,480 active</div></div></div></div>`;
  const system = root.querySelector(".sys");
  const phone = root.querySelector(".lph");
  phone.querySelector('[data-a="scan"]').addEventListener("click", (event) => {
    if (scanned) return;
    scanned = 1;
    event.currentTarget.hidden = true;
    const qrBox = phone.querySelector(".lqr");
    qrBox.hidden = false;
    blip(0);
    later(() => {
      qrBox.hidden = true;
      phone.querySelector(".lpaid").hidden = false;
      const startedAt = performance.now();
      const run = demoRun;
      const before = points;
      points += 35;
      const countFrame = (now) => {
        if (run !== demoRun) return;
        const progress = Math.min(1, (now - startedAt) / 900);
        const shown = Math.round(before + 35 * progress);
        phone.querySelector("#lpts").textContent = format(shown);
        if (progress < 1) {
          requestAnimationFrame(countFrame);
        }
      };
      requestAnimationFrame(countFrame);
      phone.querySelector(".lbar i").style.setProperty("--v", points / 2000);
      phone.querySelector("#lgold").textContent = toGold(points);
      system.querySelector(".lv").textContent = format(++visits);
      system.querySelector(".lg").textContent = format((sales += 35));
      system
        .querySelector(".lfeed")
        .insertAdjacentHTML(
          "afterbegin",
          `<li class="you"><span class="av" style="background:#0A2540">${text.me[0]}</span><span>${text.me}</span><em class="ok">‎+35 ${text.pts}</em></li>`,
        );
      while (system.querySelectorAll(".lfeed li").length > 4) system.querySelector(".lfeed li:last-child").remove();
      runPipeline(system, 0, 2);
      logLine(system, "pos.order · 350 EGP → loyalty +35");
      toast(system, "loy");
      later(() => {
        phone.querySelector(".loffer").hidden = false;
        logLine(system, "ai.offer · coffee lover · saturday · 20%");
        celebrate("loy");
        blip(3);
      }, 1400);
    }, 1500);
  });
  phone.querySelector('[data-a="save"]').addEventListener("click", (event) => {
    event.currentTarget.outerHTML = `<span class="okline">${text.saved}</span>`;
  });
  system.querySelector('[data-a="win"]').addEventListener("click", (event) => {
    event.currentTarget.outerHTML = `<span class="okline">✓ ${text.winDone}</span>`;
    runPipeline(system, 1, 3, () => toast(system, "loyWin"));
    logLine(system, "campaign · comeback offer · 312 customers");
  });
}
