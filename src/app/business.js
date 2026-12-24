// A client's own page: a link such as /ar/#for=Company&do=factory shows that company's name in the hero and the demos,
// and the demos of its business. Browsers never send the part after #, so the name stays in this browser unless the
// visitor sends the contact form.
import { businessCopy as text } from "./copy/index.js";
import { find } from "./page.js";

const store = {
  read: (key) => {
    try {
      return sessionStorage.getItem(key) || "";
    } catch {
      return "";
    }
  },
  write: (key, value) => {
    try {
      sessionStorage.setItem(key, value);
    } catch {}
  },
};
const kinds = ["shops", "factory", "restaurant", "clinic", "office"];
const clean = (name) => name.replace(/\s+/g, " ").trim().slice(0, 32);
const escape = (words) => words.replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);

const link = new URLSearchParams(location.hash.slice(1));
const company = clean(link.get("for") || store.read("mkCompany"));
export const business = [link.get("do"), store.read("mkBusiness")].find((kind) => kinds.includes(kind)) || "";

// ready to go into HTML; empty without such a link
export const companyHtml = () => company && `<bdi>${escape(company)}</bdi>`;
export const withCompany = (template, fallback = "") => template.replace("{company}", () => companyHtml() || fallback);

const table = ({ cols, fresh, rows }, ready, done) => {
  const row = ([where, what, amount], state) => `<td>${where}</td><td>${what}</td><td class="num">${amount}</td><td>${state}</td>`;
  return `<thead><tr>${cols.map((label, i) => `<th${i === 2 ? ' class="num"' : ""}>${label}</th>`).join("")}</tr></thead><tbody><tr class="nw" id="erpNew">${row(fresh, ready)}</tr>${rows.map((cells) => `<tr>${row(cells, done)}</tr>`).join("")}</tbody>`;
};

export function startBusiness() {
  const rig = find("#rig");
  const part = (selector) => rig.querySelector(selector);
  const shops = Object.fromEntries([".erp", ".dash", "#waMsgs"].map((selector) => [selector, part(selector).innerHTML]));
  const [ready, done] = [...part(".erp-t").querySelectorAll(".st")].map((state) => state.outerHTML);
  const names = { app: "", title: part(".dash-h b").textContent, sub: part(".wa-h small").textContent };

  const showName = () => {
    part(".erp-bar b").innerHTML = names.app + (company && ` · ${companyHtml()}`);
    part(".dash-h b").innerHTML = names.title + (company && ` · ${companyHtml()}`);
    part(".wa-h small").innerHTML = company ? withCompany(text.assistantOf) : names.sub;
  };
  const showScene = () => {
    for (const selector in shops) part(selector).innerHTML = shops[selector];
    const scene = text.scenes[business];
    if (scene) {
      part(".erp-bar b").textContent = scene.app;
      part(".erp-bar").querySelectorAll("span").forEach((item, i) => (item.textContent = scene.menu[i]));
      part(".erp-cp").textContent = scene.crumb;
      part(".erp-kpis .warn").innerHTML = `<small>${scene.low[0]}</small><b>${scene.low[1]}</b>`;
      part(".erp-t").innerHTML = table(scene, ready, done);
      part(".dash-k").innerHTML = scene.dash
        .map(([label, value], i) => `<div${i ? "" : ' class="lead"'}><small>${label}</small><b>${value}</b></div>`)
        .join("");
      if (scene.source) part(".dash-flow span").textContent = scene.source;
      const [q1, a1, q2, a2] = scene.chat;
      part("#waMsgs").innerHTML =
        `<p class="wb me">${q1}</p><p class="wb">${a1}</p><p class="wb me">${q2}</p><div class="wb"><p>${a2}</p><button type="button" class="wa-btn" id="waBtn">${scene.approve}</button></div>`;
    }
    names.app = part(".erp-bar b").textContent;
    showName();
  };

  store.write("mkCompany", company);
  store.write("mkBusiness", business);
  if (company || business) showScene();
}
