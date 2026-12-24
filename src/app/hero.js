import { business } from "./business.js";
import { businessCopy, copy } from "./copy/index.js";
import { blip } from "./demos/sound.js";
import { flyPacket } from "./demos/stage.js";
import { celebrate } from "./mario/bubble.js";
import { find, reducedMotion } from "./page.js";

const scene = find("#scene");
const rig = find("#rig");
const hero = find("#hero");
let targetX = 0;
let targetY = 0;
let tiltX = 0;
let tiltY = 0;
let tilting = false;

function tiltStep() {
  tiltX += 0.09 * (targetX - tiltX);
  tiltY += 0.09 * (targetY - tiltY);
  const rtl = document.documentElement.dir === "rtl";
  const narrow = innerWidth <= 720;
  rig.style.setProperty("--ry", ((rtl ? 1 : -1) * (narrow ? 5 : 15) + tiltX * (narrow ? 4 : 9)).toFixed(2) + "deg");
  rig.style.setProperty("--rx", ((narrow ? 3 : 7) - tiltY * (narrow ? 3 : 6)).toFixed(2) + "deg");
  if (Math.abs(targetX - tiltX) > 0.003 || Math.abs(targetY - tiltY) > 0.003) {
    requestAnimationFrame(tiltStep);
  } else {
    tilting = false;
  }
}

const startTilt = () => {
  if (!(tilting || reducedMotion)) {
    tilting = true;
    requestAnimationFrame(tiltStep);
  }
};

export function startHero() {
  if (matchMedia("(pointer: fine)").matches) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        const box = scene.getBoundingClientRect();
        targetX = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
        targetY = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
        startTilt();
      },
      {
        passive: true,
      },
    );
    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      startTilt();
    });
  } else {
    addEventListener(
      "scroll",
      () => {
        const progress = Math.min(1, scrollY / (hero.offsetHeight || 1));
        if (!(progress >= 1 && targetY >= 1)) {
          targetY = progress;
          targetX = 0.6 * -progress;
          startTilt();
        }
      },
      {
        passive: true,
      },
    );
  }
  // the button and the row it fills change with the kind of business, so both are looked up on the click
  find("#waMsgs").addEventListener("click", (event) => {
    const orderButton = event.target.closest("#waBtn:not(.done)");
    if (!orderButton) return;
    const newOrderRow = find("#erpNew");
    const scene = businessCopy.scenes[business];
    orderButton.classList.add("done");
    orderButton.setAttribute("aria-disabled", "true");
    orderButton.textContent = "✓ " + (scene ? scene.done : copy.hcDone);
    if (getComputedStyle(newOrderRow.closest(".erp")).display !== "none") {
      flyPacket(orderButton, newOrderRow.closest(".erp"), scene ? `${scene.fresh[1]}, ${scene.fresh[2]}` : copy.erpR4p + ", 120");
    }
    setTimeout(
      () => {
        newOrderRow.classList.add("on");
        blip(2);
      },
      reducedMotion ? 0 : 650,
    );
    setTimeout(() => celebrate("hero"), reducedMotion ? 0 : 1300);
  });
}
