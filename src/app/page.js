export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const find = (selector) => document.querySelector(selector);
export const waNumber = "201202853088";
export const mail = __MAIL__;
export const lang = document.documentElement.lang === "ar" ? "ar" : "en";

// Mario is on every page; the hero scene and the live demos are on the home page only
export const home = !!find("#demos");
export const toHome = (hash) => void (location.href = (lang === "ar" ? "/ar/" : "/") + hash);
export const assetBase = ((document.currentScript && document.currentScript.src) || location.href).replace(/app\.js(\?.*)?$/, "");
