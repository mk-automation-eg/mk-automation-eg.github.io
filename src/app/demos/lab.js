import { business } from "../business.js";
import { businessCopy, copy } from "../copy/index.js";
import { find, lang, reducedMotion } from "../page.js";
import { appsDemo } from "./apps.js";
import { chatPanels } from "./chat-systems.js";
import { chatDemo } from "./chat.js";
import { clinicDemo } from "./clinic.js";
import { factoryDemo } from "./factory.js";
import { hrDemo } from "./hr.js";
import { icon } from "./icons.js";
import { loyaltyDemo } from "./loyalty.js";
import { opsDemo } from "./operations.js";
import { phoneDemo } from "./phone.js";
import { playDemo, readyToPlay, startPlay } from "./play.js";
import { retailDemo } from "./retail.js";
import { soundOn, toggleSound } from "./sound.js";
import { later, stopDemo } from "./stage.js";

// demo picker groups, in the order they appear
const demoGroups = {
  en: ["ERP and operations", "AI agents for your customers", "Management and clinics", "Apps"],
  ar: ["أنظمة ERP والتشغيل", "مساعدون لعملائك", "الإدارة والعيادات", "التطبيقات"],
  keys: [
    ["hr", "retail", "ops", "factory", "odoo"],
    ["cs", "rest", "book", "phone"],
    ["mgr", "clinic"],
    ["loyalty", "apps"],
  ],
};

// the demos worth a visitor's time in each kind of business, the strongest first
const demosFor = {
  shops: ["retail", "hr", "mgr", "loyalty"],
  factory: ["factory", "hr", "mgr", "odoo"],
  restaurant: ["rest", "loyalty", "hr", "phone"],
  clinic: ["clinic", "book", "hr", "phone"],
  office: ["ops", "hr", "mgr", "odoo"],
};

const demoIcon = {
  ops: "ops",
  retail: "box",
  hr: "finger",
  factory: "erp",
  odoo: "chart",
  cs: "wa",
  rest: "bag",
  book: "cal",
  phone: "call",
  mgr: "chart",
  clinic: "plus",
  loyalty: "app",
  apps: "app",
};

const demoKeys = demoGroups.keys.flat();
export let activeDemo = "hr";
const demoTabs = find("#tabs");
const demoPanel = find("#dpanel");

const demoScreens = {
  ops: opsDemo,
  loyalty: loyaltyDemo,
  hr: hrDemo,
  clinic: clinicDemo,
  phone: phoneDemo,
  retail: retailDemo,
  factory: factoryDemo,
  apps: appsDemo,
};

// shows the given demos only, in their order; with none given, all of them in their groups
function showOnly(keys) {
  demoTabs.classList.toggle("few", !!keys);
  demoTabs.querySelectorAll(".tab").forEach((tab) => {
    tab.hidden = !!keys && !keys.includes(tab.dataset.k);
    tab.style.order = keys ? keys.indexOf(tab.dataset.k) : "";
  });
}

// the hero's form was sent: the demos of that business, the first one playing
export function showBusiness() {
  const keys = demosFor[business];
  showOnly(keys);
  openDemo(keys[0], false);
  mkTrack("business:" + business);
  demoTabs.querySelector(`.tab[data-k="${keys[0]}"]`).focus({ preventScroll: true });
  find("#dpanel").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  setTimeout(() => playDemo(true), reducedMotion ? 0 : 900);
}

// opens a demo: its description on one side, the demo itself on the other
export function openDemo(key, animated) {
  stopDemo();
  activeDemo = key;
  demoTabs.querySelectorAll(".tab").forEach((tab) => {
    if (tab.dataset.k === key && tab.hidden) showOnly();
    tab.setAttribute("aria-selected", tab.dataset.k === key);
    tab.tabIndex = tab.dataset.k === key ? 0 : -1;
  });
  const draw = () => {
    const demoCopy = copy.demo;
    const info = demoCopy.info[activeDemo];
    find("#dinfo").innerHTML =
      `<span class="k">${info.k}</span><h3>${info.h}</h3><p>${info.p}</p>`;
    find("#dhood").innerHTML =
      `${info.also ? `<p>${info.also}</p>` : ""}<p><b>${demoCopy.under}:</b> ${info.x.split(" · ").join(lang === "ar" ? "، " : ", ")}</p>`;
    readyToPlay(activeDemo);
    const stage = find("#dstage");
    if (chatPanels[activeDemo]) chatDemo(activeDemo, stage);
    else demoScreens[activeDemo](stage);

    demoPanel.style.opacity = "";
    demoPanel.inert = false;
  };
  if (animated && !reducedMotion) {
    demoPanel.style.opacity = 0;
    demoPanel.inert = true;
    later(draw, 200);
  } else {
    draw();
  }
}

// only the demo's own tabs: a name such as "constructor" would otherwise pass the lookup
export const demoName = (key) => Object.prototype.hasOwnProperty.call(copy.demo.tabs, key) && copy.demo.tabs[key];

export function startLab() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-demo]");
    if (!link || !demoKeys.includes(link.dataset.demo)) return;
    event.preventDefault();
    const key = link.dataset.demo;
    mkTrack("demo-open:" + key);
    if (key !== activeDemo) {
      openDemo(key, false);
    }
    find("#demos").scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
    const tab = demoTabs.querySelector(`.tab[data-k="${key}"]`);
    if (tab) {
      tab.focus({
        preventScroll: true,
      });
      const list = demoTabs;
      const listBox = list.getBoundingClientRect();
      const tabBox = tab.getBoundingClientRect();
      if (tabBox.left < listBox.left || tabBox.right > listBox.right) {
        list.scrollBy({
          left: document.documentElement.dir === "rtl" ? tabBox.right - listBox.right + 12 : tabBox.left - listBox.left - 12,
        });
      }
    }
  });

  startPlay(() => openDemo(activeDemo, false));
  demoTabs.addEventListener("click", (event) => {
    if (event.target.closest(".alld")) return showOnly();
    const soundButton = event.target.closest(".snd");
    if (soundButton) {
      soundButton.setAttribute("aria-pressed", toggleSound());
      return;
    }
    const tab = event.target.closest(".tab");
    if (!tab || tab.dataset.k === activeDemo) return;
    mkTrack("demo-open:" + tab.dataset.k);
    openDemo(tab.dataset.k, true);
    if (innerWidth <= 720) {
      demoPanel.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
    const list = demoTabs;
    const listBox = list.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    if (tabBox.left < listBox.left || tabBox.right > listBox.right) {
      list.scrollBy({
        left: tabBox.left < listBox.left ? tabBox.left - listBox.left - 12 : tabBox.right - listBox.right + 12,
        behavior: "smooth",
      });
    }
  });
  demoTabs.addEventListener("keydown", (event) => {
    const tab = event.target.closest(".tab");
    if (!tab) return;
    const tabs = [...demoTabs.querySelectorAll(".tab")].filter((tab) => !tab.hidden);
    const index = tabs.indexOf(tab);
    const rtl = document.documentElement.dir === "rtl";
    const step = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: 1,
      ArrowUp: -1,
      Home: -index,
      End: tabs.length - 1 - index,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
}

export function drawLab() {
  // the demo picker: the groups of tabs, then the sound switch
  const demoCopy = copy.demo;
  demoTabs.innerHTML =
    demoGroups.keys
      .map(
        (keys, group) =>
          `<div class="pgroup"><p class="pglabel" id="pg${group}">${demoGroups[lang][group]}</p><div role="tablist" aria-labelledby="pg${group}" aria-orientation="${innerWidth > 1080 ? "vertical" : "horizontal"}">` +
          keys
            .map(
              (key) =>
                `<button type="button" role="tab" class="tab" data-k="${key}" aria-controls="dpanel" aria-selected="${key === activeDemo}" tabindex="${key === activeDemo ? 0 : -1}"><span class="ti">${icon(demoIcon[key])}</span><span class="tl">${demoCopy.tabs[key]}</span>${key === "ops" ? `<em class="new">${lang === "ar" ? "جديد" : "New"}</em>` : ""}</button>`,
            )
            .join("") +
          `</div></div>`,
      )
      .join("") +
    `<button type="button" class="alld">${businessCopy.all}</button><button type="button" class="snd" id="snd" aria-pressed="${soundOn}"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="off" d="M17 9l5 6M22 9l-5 6"/></svg>${demoCopy.sound}</button>`;

  if (business) {
    showOnly(demosFor[business]);
    activeDemo = demosFor[business][0];
    demoTabs.querySelectorAll(".tab").forEach((tab) => {
      tab.setAttribute("aria-selected", tab.dataset.k === activeDemo);
      tab.tabIndex = tab.dataset.k === activeDemo ? 0 : -1;
    });
  }

  // the lab draws only once it nears the screen, so its layout work stays out of the first paint
  const stage = find("#dstage");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        if (!stage.childElementCount) {
          openDemo(activeDemo, false);
        }
      },
      {
        rootMargin: "800px 0px",
      },
    );
    observer.observe(stage);
  } else openDemo(activeDemo, false);
  // links such as /#demo-retail from the other pages open that demo
  const demoLink = /^#demo-([a-z]+)$/.exec(location.hash);
  if (demoLink && demoKeys.includes(demoLink[1])) mkTrack("demo-open:" + demoLink[1]);
  if (demoLink && demoKeys.includes(demoLink[1]) && demoLink[1] !== activeDemo) openDemo(demoLink[1], false);
  if (demoLink) {
    setTimeout(
      () =>
        find("#demos").scrollIntoView({
          block: "start",
        }),
      60,
    );
  }
}
