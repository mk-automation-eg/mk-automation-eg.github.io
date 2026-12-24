import { guide } from "./stage.js";
import { companyHtml } from "../business.js";
import { copy } from "../copy/index.js";
import { celebrate } from "../mario/bubble.js";
import { lang } from "../page.js";
import { law } from "./payroll-law.js";
import { attendanceDays, daysDeducted, payslips, staff, sum, transport } from "./payroll.js";

// the HR demo follows the screens of the system we deliver: attendance days, payslips, one payslip, the month's run.
// Sample people and wages; every total on screen is worked out from these rows
export function hrDemo(root) {
  const text = copy.demo.hrd;
  const days = attendanceDays();
  const num = (v) =>
    v.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const percent = (v) => Math.round(v * 100) + "%";
  const egp = (v) => `<bdi dir="ltr">${num(v)} EGP</bdi>`;
  const date = (r) =>
    new Date(2026, r.m, r.d).toLocaleDateString(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  let slips = payslips(days);
  let view = "run";
  let open = 8;
  let tab = "how";
  let asked = 3;
  let flagged = true;
  let stale = false;
  let confirmed = false;
  let stopped = false;
  let dayCard = "all";
  let slipCard = "all";
  const unfolded = new Set([8]);
  const stateOf = (payslip) => (confirmed ? "done" : flagged && payslip.i === 8 ? "rev" : "wait");
  const badge = (payslip) => `<span class="hx-b ${stateOf(payslip)}">${text.state[stateOf(payslip)]}</span>`;
  const btn = (act, label, cls = "", v = "") =>
    `<button type="button" class="hx-btn ${cls}" data-act="${act}"${v === "" ? "" : ` data-v="${v}"`}>${label}</button>`;
  const cards = (act, labels, count, on) =>
    `<div class="hx-cards">${Object.keys(labels)
      .map(
        (k) =>
          `<button type="button" class="hx-card k-${k}" data-act="${act}" data-v="${k}" aria-pressed="${k === on}"><i></i><span>${labels[k]}<b>${count(k)}</b></span></button>`,
      )
      .join("")}</div>`;
  const steps = () =>
    `<ol class="hx-steps">${text.steps.map((l, i) => `<li${i === (confirmed ? 2 : 1) ? ' aria-current="step"' : ""}>${l}</li>`).join("")}</ol>`;
  const month = () => `<div class="hx-month"><i></i><p><b>${text.month}</b><small>${text.period}</small></p></div>`;
  const note = (text, extra = "", cls = "") => `<p class="hx-note ${cls}"><span>${text}</span>${extra}</p>`;
  const staleNote = () => (stale ? note(text.stale, btn("recalc", text.recalc, "main")) : "");
  const fill = (text, v) => text.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  // the sample company's rules set the penalties; the law sets their limits (Law 14 of 2025, read 24 December 2026)
  const reasons = (payslip) =>
    payslip.cuts.length
      ? `<ul class="hx-why">${payslip.cuts
          .map(
            (c) =>
              `<li><p><b>${date(c)}</b><span class="hx-k k-${c.kind}">${text.kind[c.kind]}</span><strong>${egp((-payslip.basic / law.monthDays) * c.ded)}</strong></p><p>${fill(
                text.reasons[c.kind][0],
                {
                  k: c.nth,
                },
              )}</p><small>${text.reasons[c.kind][1]}</small></li>`,
          )
          .join("")}</ul><p class="hx-limits">${fill(text.limits, {
          maxDays: law.maxPenaltyDays,
          p: sum(
            payslip.cuts.filter((c) => c.kind !== "absent"),
            (c) => c.ded,
          ),
        })}</p>`
      : `<p class="hx-limits">${text.noCuts}</p>`;
  const explained = (payslip, line) => {
    const values = {
      days: sum(payslip.cuts, (c) => c.ded),
      why: [...new Set(payslip.cuts.map((c) => c.kind))]
        .map(
          (k) =>
            `${text.kind[k]} ${sum(
              payslip.cuts.filter((c) => k === c.kind),
              (c) => c.ded,
            )}`,
        )
        .join(lang === "ar" ? "، " : ", "),
    };
    for (const k of ["basic", "insured", "insurance", "off", "advance", "gross", "net"]) values[k] = egp(payslip[k]);
    values.month = law.monthDays;
    values.share = percent(law.employeeInsurance);
    values.capShare = percent(law.maxAdvanceShare);
    values.day = egp(payslip.basic / law.monthDays);
    values.cap = egp(law.maxAdvanceShare * (payslip.gross - payslip.insurance));
    const sentence =
      line === 3 && !payslip.off ? text.noOff : line === 4 && !payslip.advance ? text.noAdvance : fill(text.explain[line][0], values);
    return `<div class="hx-say" id="hx-say"><b>${text.aiName}</b><p>${sentence}</p><small>${text.aiLaw} ${fill(text.explain[line][1], values)}</small></div>`;
  };
  const rows = (labels, values) => `<dl>${labels.map((l, i) => `<div><dt>${l}</dt><dd>${values[i]}</dd></div>`).join("")}</dl>`;
  const views = {
    att() {
      const shown = staff.map((r, i) => i).filter((i) => dayCard === "all" || days.some((r) => r.who === i && r.kind === dayCard));
      const countOf = (i, k) => days.filter((r) => r.who === i && r.kind === k).length || "";
      return `<div class="hx-bar"><h4>${text.menu.att}</h4></div><div class="hx-body">${month()}${staleNote()}${cards("dayCard", text.attCards, (k) => (k === "all" ? 23 * staff.length : days.filter((r) => r.kind === k).length), dayCard)}
          <table class="hx-t att"><thead><tr>${text.attCols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${shown
            .map((i) => {
              const mine = days.filter((r) => r.who === i);
              return `<tr class="hx-row"><th scope="row"><button type="button" class="hx-fold" data-act="fold" data-v="${i}" aria-expanded="${unfolded.has(i)}">${text.names[i]}</button></th><td>${sum(mine, (r) => r.late) || ""}</td><td>${countOf(i, "punch")}</td><td>${countOf(i, "absent")}</td><td><b>${num(daysDeducted(days, i))}</b></td></tr>${unfolded.has(i) ? `<tr class="hx-in"><td colspan="5"><ul>${mine.map((r) => `<li><b>${date(r)}</b><span class="hx-k k-${r.kind}">${text.kind[r.kind]}${r.late ? ` ${r.late} ${text.min}` : ""}</span><span>${r.ded ? text.ded.replace("{n}", r.ded) : text.none}</span>${r.ded && !confirmed ? btn("permit", text.approve, "", days.indexOf(r)) : ""}</li>`).join("")}</ul></td></tr>` : ""}`;
            })
            .join("")}</tbody></table></div>`;
    },
    slips() {
      const list = slips.filter((r) => slipCard === "all" || stateOf(r) === slipCard);
      return `<div class="hx-bar"><h4>${text.menu.slips}</h4><span class="hx-n" dir="ltr">${list.length} / ${staff.length}</span></div><div class="hx-body">${month()}${staleNote()}${cards("slipCard", text.slipCards, (k) => slips.filter((r) => k === "all" || stateOf(r) === k).length, slipCard)}
          <table class="hx-t slips"><thead><tr>${text.slipCols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${list.map((r) => `<tr class="hx-row" data-act="slip" data-v="${r.i}"><th scope="row"><button type="button" data-act="slip" data-v="${r.i}">${text.names[r.i]}</button></th><td>${text.sites[r.site]}</td><td>${law.monthDays}</td><td>${egp(r.gross)}</td><td>${egp(r.insurance)}</td><td>${egp(r.tax)}</td><td><b>${egp(r.net)}</b></td><td>${badge(r)}</td></tr>`).join("")}</tbody></table></div>`;
    },
    slip() {
      const payslip = slips[open];
      const all = [payslip.basic, transport, -payslip.insurance, -payslip.off, -payslip.advance, payslip.net, payslip.tax];
      return `<div class="hx-bar">${btn("go", text.back, "", "slips")}<h4>${text.slipT} ${text.names[open]}</h4>${stateOf(payslip) === "rev" ? btn("reviewed", text.reviewed, "main") : badge(payslip)}</div><div class="hx-body">${staleNote()}${stateOf(payslip) === "rev" ? note(text.why, "", "warn") : ""}
          <div class="hx-sum">${[payslip.gross, payslip.gross - payslip.net, payslip.net].map((v, i) => `<div class="s${i}"><span>${text.slipTotals[i]}</span><b>${egp(v)}</b></div>`).join("")}</div>
          <div class="hx-tabs">${Object.keys(text.tabs)
            .map((k) => `<button type="button" data-act="tab" data-v="${k}" aria-pressed="${k === tab}">${text.tabs[k]}</button>`)
            .join(
              "",
            )}</div>${tab === "how" ? `<div class="hx-two"><section><h5>${text.file}</h5>${rows(text.fileRows, [text.sites[payslip.site], text.span, law.monthDays, egp(payslip.basic / law.monthDays), egp(transport)])}</section><section><h5>${text.reasonsT}</h5>${reasons(payslip)}</section></div>` : `<div class="hx-lines"><p class="hx-limits">${text.aiNote}</p><ul>${text.lines.map((l, i) => `<li${i === 5 ? ' class="net"' : ""}><button type="button" data-act="explain" data-v="${i}" aria-expanded="${i === asked}"${i === asked ? ' aria-controls="hx-say"' : ""}><span class="hx-fold">${l}</span>${egp(all[i] || 0)}</button>${i === asked ? explained(payslip, i) : ""}</li>`).join("")}</ul></div>`}</div>`;
    },
    run() {
      const total = [
        sum(slips, (r) => r.gross),
        sum(slips, (r) => r.gross - r.net),
        sum(slips, (r) => r.tax + r.company),
        sum(slips, (r) => r.net),
      ];
      const last = text.checks.length - 1;
      const who = btn("slip", text.names[8], "link", 8);
      return `<div class="hx-bar"><h4>${text.runT}</h4></div><div class="hx-acts">${confirmed ? "" : btn("confirm", text.confirm, "main") + btn("recalc", text.recalc)}${steps()}</div><div class="hx-body">${staleNote()}${stopped && flagged ? note(text.stop, who, "warn") : ""}${confirmed ? note(text.confirmed, "", "good") : ""}${note(
        fill(text.cutLine, {
          name: text.names[8],
          v: egp(slips[8].gross - slips[8].net),
        }),
        btn("whyCut", text.cutBtn, "main"),
        "info",
      )}
          <div class="hx-tot">${total.map((v, i) => `<div class="s${i}"><b>${egp(v)}</b><span>${text.totals[i]}</span></div>`).join("")}</div>
          <h5>${text.before}</h5><table class="hx-t checks"><thead><tr>${text.checkCols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${text.checks.map((c, i) => `<tr><th scope="row">${c}</th><td><span class="hx-b ${i === last && flagged ? "bad" : "done"}">${i === last && flagged ? text.look : text.pass}</span></td><td>${i === last && flagged ? who : ""}</td></tr>`).join("")}</tbody></table></div>`;
    },
  };
  const draw = () => {
    const app = view === "att" ? "att" : "pay";
    const current = view === "slip" ? "slips" : view;
    root.innerHTML = `<div class="hrx"><div class="hx-nav"><i class="hx-grid" aria-hidden="true"></i><strong>${text[app]}${companyHtml() && ` · ${companyHtml()}`}</strong><nav aria-label="${text[app]}">${["att", "slips", "run"].map((k) => `<button type="button" data-act="go" data-v="${k}"${k === current ? ' aria-current="page"' : ""}>${text.menu[k]}</button>`).join("")}</nav></div>${views[view]()}<div class="hx-foot">${btn("reset", copy.demo.restart)}<span>${copy.sample}</span></div></div>`;
  };
  // one listener on the frame, which each drawing replaces; the button just used keeps the keyboard focus
  const act = {
    go: (v) => (view = v),
    slip: (v) => {
      open = +v;
      tab = "how";
      asked = 3;
      return (view = "slip");
    },
    whyCut: () => {
      open = 8;
      tab = "calc";
      asked = 3;
      return (view = "slip");
    },
    explain: (v) => (asked = asked === +v ? -1 : +v),
    tab: (v) => (tab = v),
    dayCard: (v) => (dayCard = v),
    slipCard: (v) => (slipCard = v),
    fold: (v) => unfolded.delete(+v) || unfolded.add(+v),
    permit: (v) => {
      Object.assign(days[+v], {
        kind: "perm",
        late: 0,
        ded: 0,
      });
      return (stale = true);
    },
    recalc: () => {
      slips = payslips(days);
      return (stale = false);
    },
    reviewed: () => {
      flagged = false;
      return (view = "run");
    },
    confirm: () => {
      if (flagged) return (stopped = true);
      slips = payslips(days);
      stale = false;
      confirmed = true;
      celebrate("hr");
    },
    reset: () => hrDemo(root),
  };
  root.onclick = (event) => {
    const button = event.target.closest("[data-act]");
    if (!button || !root.querySelector(".hrx")) return;
    const { act: name, v: value } = button.dataset;
    const keyboard = event.detail === 0;
    act[name](value);
    if (name === "reset") return;
    draw();
    // on a phone the answer is below the fold
    if (name === "whyCut" && (!guide.on || guide.scroll))
      root.querySelector(".hx-say").scrollIntoView({
        block: "nearest",
      });
    if (!keyboard) return;
    const same =
      root.querySelector(`button[data-act="${name}"]${value === undefined ? "" : `[data-v="${value}"]`}`) ||
      root.querySelector('[aria-current="page"]');
    if (same) {
      same.focus({
        preventScroll: true,
      });
    }
  };
  draw();
}
