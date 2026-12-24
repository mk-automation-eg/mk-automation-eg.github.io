import { find } from "../page.js";
import { bubble, mario, marioButton } from "./chat.js";

export function makeMovable() {
  // the visitor can pick Mario up and put him anywhere on the screen; the spot is kept for the next pages and visits

  const KEY = "mkMarioAt";
  const place = (x, y) => {
    const width = marioButton.offsetWidth;
    const height = marioButton.offsetHeight;
    x = Math.max(4, Math.min(innerWidth - width - 4, x));
    y = Math.max(4, Math.min(innerHeight - height - 4, y));
    // insetInlineEnd goes first: in Arabic it is the left side, and set last it would wipe the left just placed
    Object.assign(mario.style, {
      insetInlineEnd: "auto",
      right: "auto",
      bottom: "auto",
      left: x + "px",
      top: y + "px",
    });
    // his bubble and chat open above or below him, whichever has more room
    const head = (
      find(".s-header") || {
        getBoundingClientRect: () => ({
          bottom: 0,
        }),
      }
    ).getBoundingClientRect().bottom;
    const roomAbove = y - head - 24;
    const roomBelow = innerHeight - y - height - 24;
    mario.style.setProperty("--mroom", Math.max(roomAbove, roomBelow) + "px");
    bubble.style.maxWidth = "";
    mario.classList.remove("side");
    mario.classList.add("moved");
    mario.classList.toggle("below", roomBelow > roomAbove);
    mario.classList.toggle("onleft", x + width / 2 < innerWidth / 2);
    mario.classList.toggle("onright", x + width / 2 >= innerWidth / 2);
  };
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
  } catch {}
  if (Array.isArray(saved)) {
    place(saved[0] * innerWidth, saved[1] * innerHeight);
  }
  addEventListener("resize", () => {
    if (!mario.classList.contains("moved")) return;
    const box = marioButton.getBoundingClientRect();
    place(box.left, box.top);
  });
  let drag = null;
  let dragged = false;
  marioButton.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    const box = marioButton.getBoundingClientRect();
    drag = {
      id: event.pointerId,
      dx: event.clientX - box.left,
      dy: event.clientY - box.top,
      x0: event.clientX,
      y0: event.clientY,
    };
    dragged = false;
  });
  addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    // a few pixels of wobble is still a tap
    if (!dragged && Math.hypot(event.clientX - drag.x0, event.clientY - drag.y0) < 8) return;
    if (!dragged) {
      dragged = true;
      if (marioButton.setPointerCapture) {
        marioButton.setPointerCapture(event.pointerId);
      }
      mario.classList.add("dragging");
    }
    place(event.clientX - drag.dx, event.clientY - drag.dy);
  });
  const drop = () => {
    if (!drag) return;
    drag = null;
    mario.classList.remove("dragging");
    if (dragged) {
      const box = marioButton.getBoundingClientRect();
      try {
        localStorage.setItem(KEY, JSON.stringify([box.left / innerWidth, box.top / innerHeight]));
      } catch {}
    }
  };
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  // from the keyboard: Shift and an arrow key move him, 24 pixels at a time
  marioButton.setAttribute("aria-keyshortcuts", "Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight");
  marioButton.addEventListener("keydown", (event) => {
    const step = {
      ArrowUp: [0, -24],
      ArrowDown: [0, 24],
      ArrowLeft: [-24, 0],
      ArrowRight: [24, 0],
    }[event.key];
    if (!event.shiftKey || !step) return;
    event.preventDefault();
    const box = marioButton.getBoundingClientRect();
    place(box.left + step[0], box.top + step[1]);
    const moved = marioButton.getBoundingClientRect();
    try {
      localStorage.setItem(KEY, JSON.stringify([moved.left / innerWidth, moved.top / innerHeight]));
    } catch {}
  });
  // putting him down is not a tap: the chat stays shut
  mario.addEventListener(
    "click",
    (event) => {
      if (dragged && marioButton.contains(event.target)) {
        dragged = false;
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true,
  );
}
