// solution finder on the home page: one option shown at a time, nothing is collected
import { reducedMotion } from "./page.js";

export function startFinder() {
  const options = [...document.querySelectorAll("#finder .fo")];
  const pick = (chosen) => {
    options.forEach((option) => {
      const on = option === chosen;
      option.setAttribute("aria-pressed", on);
      document.getElementById(option.dataset.fp).classList.toggle("on", on);
    });
    // on one-column layouts the answer sits below the options, so bring it into view
    if (innerWidth <= 1080)
      document.getElementById(chosen.dataset.fp).scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
  };
  options.forEach((option) => option.addEventListener("click", () => pick(option)));
}
