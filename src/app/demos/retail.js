import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { reducedMotion } from "../page.js";
import { pipeline } from "./icons.js";
import { blip } from "./sound.js";
import { demoRun, later, logLine, panelTitle, runPipeline, stopDemo, toast } from "./stage.js";

const stockLevels = [
  [1200, 140, 95, 210, 18],
  [640, 60, 12, 75, 48],
  [900, 85, 70, 9, 66],
  [1050, 110, 130, 95, 102],
];

const transfers = [
  [0, 4, 120],
  [1, 2, 60],
  [2, 3, 80],
];

export function retailDemo(root) {
  const text = copy.demo.retail;
  const branches = text.cols.slice(2);
  const format = (amount) => amount.toLocaleString("en-US");
  root.innerHTML = `<div class="sys">${panelTitle(text.title)}${pipeline("retail")}<div class="dbtns"><button type="button" class="btn primary sm" data-a="go">${text.find}</button><button type="button" class="btn ghost sm" data-a="reset">${copy.demo.restart}</button></div><div class="ck"><div><span>${text.k[0]}</span><b>4</b></div><div><span>${text.k[1]}</span><b class="rk1">—</b></div><div><span>${text.k[2]}</span><b class="rk2">0</b></div></div><div class="pcards">${text.prods.map((product, row) => `<div class="pcard" data-r="${row}"><div class="ptop"><b>${product}</b><span class="wh">${text.cols[1]} <b class="whv">${format(stockLevels[row][0])}</b></span></div><div class="brs">${branches.map((branch, index) => `<div class="br" data-c="${index + 1}"><div class="col"><i style="--v:${Math.min(1, stockLevels[row][index + 1] / 240)}"></i></div><b class="bv">${format(stockLevels[row][index + 1])}</b><small>${branch}</small></div>`).join("")}</div><div class="pnote"></div></div>`).join("")}</div><div class="sugg"><p class="h6"><span class="ai-chip">AI</span><span>${text.aiT}</span></p><p class="ph">${text.ph}</p></div><div class="log"><div>stock.quant · 4 products × 5 locations</div></div></div>`;
  const system = root.querySelector(".sys");
  const suggestions = root.querySelector(".sugg");
  const mainButton = root.querySelector('[data-a="go"]');
  const productCard = (row) => system.querySelector(`.pcard[data-r="${row}"]`);
  const branchBar = (row, column) => productCard(row).querySelector(`.br[data-c="${column}"]`);
  let stage = 0;
  root.querySelector('[data-a="reset"]').addEventListener("click", () => {
    stopDemo();
    retailDemo(root);
  });
  mainButton.addEventListener("click", () => {
    if (stage === 0) {
      stage = 1;
      mainButton.disabled = true;
      runPipeline(system, 0, 1);
      logLine(system, "forecast · 14-day sales rate per branch");
      transfers.forEach(([row, column], index) =>
        later(
          () => {
            branchBar(row, column).classList.add("low");
            productCard(row).classList.add("risk");
            productCard(row).querySelector(".pnote").textContent = "⚠ " + text.notes[index];
            system.querySelector(".rk1").textContent = index + 1;
            blip(index + 1);
          },
          400 + 450 * index,
        ),
      );
      later(
        () => {
          logLine(system, "check · 3 items under 2 days of cover");
          suggestions.innerHTML = `<p class="h6"><span class="ai-chip">AI</span><span>${text.aiT}</span></p><ul>${text.sugg.map((e) => `<li>${e}</li>`).join("")}</ul>`;
          mainButton.textContent = text.create;
          mainButton.disabled = false;
          stage = 2;
        },
        400 + 450 * transfers.length + 200,
      );
    } else if (stage === 2) {
      stage = 3;
      mainButton.disabled = true;
      mainButton.textContent = text.done;
      const run = demoRun;
      const startedAt = performance.now();
      const duration = reducedMotion ? 10 : 1100;
      const moves = transfers.map(([row, column, amount]) => ({
        r: row,
        c: column,
        q: amount,
        w0: stockLevels[row][0],
        b0: stockLevels[row][column],
      }));
      moves.forEach(({ r: row, c: column }) => {
        const bar = branchBar(row, column);
        bar.classList.remove("low");
        bar.classList.add("up");
        productCard(row).classList.remove("risk");
        productCard(row).classList.add("fixed");
      });
      const moveFrame = (now) => {
        if (run !== demoRun) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        moves.forEach(({ r: row, c: column, q: amount, w0: warehouseStart, b0: branchStart }) => {
          const level = Math.round(branchStart + amount * eased);
          const bar = branchBar(row, column);
          bar.querySelector(".bv").textContent = format(level);
          bar.querySelector(".col i").style.setProperty("--v", Math.min(1, level / 240));
          productCard(row).querySelector(".whv").textContent = format(Math.round(warehouseStart - amount * eased));
        });
        if (progress < 1) {
          requestAnimationFrame(moveFrame);
        }
      };
      requestAnimationFrame(moveFrame);
      moves.forEach(({ r: row, q: amount }) => {
        productCard(row).querySelector(".pnote").textContent = "✓ " + text.moved.replace("{q}", amount);
      });
      system.querySelector(".rk1").textContent = "0";
      system.querySelector(".rk2").textContent = "3";
      suggestions.innerHTML = `<p class="h6"><span class="ai-chip">AI</span><span>${text.doneT}</span></p><ul>${text.sugg.map((e) => `<li class="done">✓ ${e}</li>`).join("")}</ul>`;
      ["WH/INT/00412 · water → branch 4", "WH/INT/00413 · rice → branch 2", "WH/INT/00414 · oil → branch 3"].forEach((e) =>
        logLine(system, e),
      );
      runPipeline(system, 2, 3, () => toast(system, "retail"));
      celebrate("retail");
    }
  });
}
