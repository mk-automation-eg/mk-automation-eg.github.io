import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { pipeline } from "./icons.js";
import { flyPacket, lastMessage, later, lightPipeline, logLine, panelTitle, runPipeline, toast } from "./stage.js";

const invoices = [
  ["INV/2026/0412", "Green Valley Farms", "46,000", "od", 34],
  ["INV/2026/0437", "Al Noor Pharmacy", "31,500", "od", 21],
  ["INV/2026/0451", "Horizon Trading", "51,000", "od", 12],
  ["INV/2026/0466", "Sunrise Office Supply", "18,200", "nd"],
  ["INV/2026/0470", "Delta Foods", "27,900", "nd"],
];

export const chatPanels = {
  cs(root, step, values) {
    const text = copy.demo.cs;
    if (step === "reset") {
      root._st = {
        stage: 0,
        need: "—",
        val: "—",
        next: text.next.init,
        tag: "",
      };
    }
    const lead = root._st;
    const changed = [];
    if (step === "diag") {
      lead.stage = 1;
      lead.need = text.needs.diag;
      lead.next = text.next.diag;
      changed.push(0, 2);
    }
    if (step === "quote") {
      lead.stage = 2;
      if (lead.need === "—") {
        lead.need = text.needs.diag;
      }
      lead.val = text.vals.quote;
      lead.next = text.next.quote;
      changed.push(1, 2);
    }
    if (step === "quote2") {
      lead.stage = 2;
      lead.need = text.needs.quote2;
      lead.val = text.vals.quote2;
      lead.next = text.next.quote;
      changed.push(0, 1, 2);
    }
    if (step === "paid") {
      lead.stage = 3;
      lead.val = text.vals.paid.replace(/\{(\w+)\}/g, (e, key) => (values && values[key]) || "");
      lead.next = text.next.paid;
      changed.push(1, 2);
    }
    if (step === "solved") {
      lead.tag = text.solvedTag;
      lead.next = text.next.solved;
      changed.push(2);
    }
    const drawLead = () => {
      const fields = [lead.need, lead.val, lead.next];
      root.innerHTML =
        panelTitle(text.crmT) +
        pipeline("cs") +
        `<div class="crm"><div class="cust"><span class="cav2">${text.cust[0]}</span><div><b>${text.cust}</b><small>${text.phone} · ${text.src}</small></div>${lead.tag ? `<span class="tag">${lead.tag}</span>` : ""}</div><div class="stages">${text.stages.map((e, t) => `<span class="${t < lead.stage ? "done" : t === lead.stage ? "cur" : ""}">${e}</span>`).join("")}</div><dl class="crmf">${text.lab.map((e, a) => `<dt>${e}</dt><dd class="${changed.includes(a) ? "flash" : ""}">${fields[a]}</dd>`).join("")}</dl></div><div class="log"></div>`;
    };
    if (step === "reset") {
      drawLead();
      logLine(root, "crm.lead · new · source = whatsapp");
      return;
    }
    if (step === "paid") {
      flyPacket(lastMessage(), root, "#HF-2291 · " + values.amt);
      runPipeline(root, 0, 3, () => {
        drawLead();
        lightPipeline(root, 3);
        logLine(root, "payment · " + values.amt + " EGP · captured");
        logLine(root, "crm.lead → won · sale.order HF-2291");
        logLine(root, "followup · scheduled · tomorrow 14:00");
        toast(root, "cs", values);
        celebrate("cs");
      });
      return;
    }
    const earlierLines = [...root.querySelectorAll(".log div")].map((e) => e.textContent);
    drawLead();
    earlierLines.forEach((t) => logLine(root, t));
    lightPipeline(root, step === "quote" || step === "quote2" ? 2 : 1);
    logLine(
      root,
      {
        diag: "ai.diagnose · error E21 → drain",
        quote: "product · drain pump WM-8KG · 650 EGP",
        quote2: "product · RF-450 parts · 2 matches",
        solved: "helpdesk · solved by customer · follow-up set",
      }[step],
    );
    if (step === "solved") {
      toast(root, "cs2");
    }
  },
  mgr(root, step) {
    const text = copy.demo.mgr;
    if (step !== "reset") {
      root.querySelectorAll(".src").forEach((e) => e.classList.toggle("on", step.s.includes(e.dataset.k)));
      step.l.forEach((t) => logLine(root, t));
      runPipeline(root, 0, step.notify ? 3 : 2, step.notify ? () => toast(root, "mgr") : null);
    } else {
      root.innerHTML =
        panelTitle(text.sysT) +
        pipeline("mgr") +
        `<div class="srcs">${Object.entries(text.srcs)
          .map(([e, t]) => `<span class="src" data-k="${e}">${t}</span>`)
          .join("")}</div><div class="st2">${text.logT}</div><div class="log"></div>`;
    }
  },
  rest(root, step) {
    const text = copy.demo.rest;
    if (step === "reset") {
      root.innerHTML = panelTitle(text.kitchen) + pipeline("rest") + `<div class="kit"><p class="empty">${text.waiting}</p></div>`;
      return;
    }
    const ticket = text.tickets[step];
    const kitchen = root.querySelector(".kit");
    flyPacket(lastMessage(), root, "#1042 · " + ticket.total);
    runPipeline(root, 0, 3, () => {
      kitchen.innerHTML = `<div class="ticket"><div class="tk"><b>#1042</b><span class="pill2 new">${text.st[0]}</span></div><small>${text.meta}</small><ul>${ticket.items.map((e) => `<li>${e}</li>`).join("")}</ul><div class="tt"><span>${text.total}</span><b>${ticket.total}</b></div></div>`;
      toast(root, "rest");
      later(() => {
        const status = kitchen.querySelector(".pill2");
        if (status) {
          status.textContent = text.st[1];
          status.className = "pill2 prep";
        }
      }, 2400);
      celebrate("rest");
    });
  },
  book(root, step, booking) {
    const text = copy.demo.book;
    const taken = {
      "0-0": 1,
      "1-1": 1,
    };
    const calendar = (chosen) =>
      `<div class="cal"><span></span>${text.cols.map((e) => `<span class="h">${e}</span>`).join("")}${text.rows.map((time, rowIndex) => `<span class="tm">${time}</span>${text.cols.map((t, colIndex) => (taken[colIndex + "-" + rowIndex] ? `<span class="slot busy">${text.busy}</span>` : chosen && chosen.di === colIndex && chosen.ti === rowIndex ? `<span class="slot new">${text.newL}<br>${chosen.svc}</span>` : '<span class="slot"></span>')).join("")}`).join("")}</div>`;
    if (step !== "reset") {
      flyPacket(lastMessage(), root, booking.svc + " · " + booking.time);
      runPipeline(root, 0, 3, () => {
        root.querySelector(".cal").outerHTML = calendar(booking);
        root.querySelector(".note").textContent = "✓ " + text.saved;
        toast(root, "book", booking);
        celebrate("book");
      });
    } else {
      root.innerHTML = panelTitle(text.calT) + pipeline("book") + calendar() + `<p class="note">${text.hint}</p>`;
    }
  },
  odoo(root, step) {
    const text = copy.demo.odoo;
    if (step === "reset") {
      root.innerHTML =
        panelTitle(text.invT) +
        `<div class="tw"><table class="grid"><thead><tr>${text.cols.map((e) => `<th>${e}</th>`).join("")}</tr></thead><tbody>${invoices.map((e, t) => `<tr><td class="mono">${e[0]}</td><td class="wrap">${e[1]}</td><td>${text.due[t]}</td><td class="num">${e[2]}</td><td><span class="tag ${e[3]}">${text.st[e[3]].replace("{d}", e[4] || "")}</span></td></tr>`).join("")}</tbody></table></div><div class="qline">${text.q0}</div>`;
      return;
    }
    const invoiceRows = root.querySelectorAll("tbody tr");
    invoiceRows.forEach((e) => e.classList.remove("hl", "hl2"));
    if (step === "ov") {
      invoices.forEach((e, t) => {
        if (e[3] === "od") {
          invoiceRows[t].classList.add("hl");
        }
      });
      celebrate("odoo");
    }
    if (step === "top") {
      [2, 0, 1].forEach((e) => invoiceRows[e].classList.add("hl2"));
    }
    if (step === "rem") {
      invoiceRows[0].classList.add("hl");
      if (!invoiceRows[0].querySelector(".dr")) {
        invoiceRows[0].lastElementChild.insertAdjacentHTML("beforeend", ` <span class="tag dr">${text.draft}</span>`);
      }
      toast(root, "odoo");
    }
    root.querySelector(".qline").textContent = text.q[step];
  },
};
