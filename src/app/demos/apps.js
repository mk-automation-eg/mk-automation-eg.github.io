import { copy } from "../copy/index.js";
import { assetBase } from "../page.js";
import { blip } from "./sound.js";

export function appsDemo(root) {
  const text = copy.demo.apps;
  const captions = text.caps;
  root.innerHTML = `<div class="ph3d"><div class="phw"><div class="phone3d"><div class="face front"><img src="${assetBase}img/app1.jpg" alt="${captions[0]}" width="360" height="780" decoding="async"></div><div class="face back"><img src="${assetBase}img/app2.jpg" alt="${captions[1]}" width="360" height="778" decoding="async"></div><i class="edge l"></i><i class="edge r"></i><i class="edge t"></i><i class="edge b"></i></div></div><p class="phcap" aria-live="polite"><b>${captions[0]}</b>${text.hint}</p></div>`;
  const stage = root.querySelector(".ph3d");
  const phone = root.querySelector(".phone3d");
  const caption = root.querySelector(".phcap b");
  let restAngle = 0;
  let turnY = 0;
  let turnX = 0;
  let startX = 0;
  let startY = 0;
  let dragging = false;
  let moved = 0;
  const applyTurn = () => {
    phone.style.setProperty("--ry", turnY + "deg");
    phone.style.setProperty("--rx", turnX + "deg");
  };
  stage.addEventListener("pointerdown", (event) => {
    dragging = true;
    moved = 0;
    startX = event.clientX;
    startY = event.clientY;
    stage.classList.add("held");
    phone.classList.add("drag");
    try {
      stage.setPointerCapture(event.pointerId);
    } catch {}
  });
  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    turnY = restAngle + Math.max(-40, Math.min(40, 0.5 * dx));
    turnX = Math.max(-14, Math.min(14, 0.15 * -dy));
    applyTurn();
  });
  const release = () => {
    if (dragging) {
      dragging = false;
      phone.classList.remove("drag");
      stage.classList.remove("held");
      if (moved < 8) {
        restAngle += 180;
        caption.textContent = captions[(restAngle / 180) % 2 ? 1 : 0];
        blip(2);
      }
      turnY = restAngle;
      turnX = 0;
      applyTurn();
    }
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
}
