import { find, lang } from "../page.js";
import { conversation } from "./state.js";

export const toContact = () => {
  try {
    if (conversation.note) {
      sessionStorage.setItem("mk-desc", conversation.note);
    } else {
      sessionStorage.removeItem("mk-desc");
    }
  } catch {}
  location.href = (lang === "ar" ? "/ar" : "") + "/contact/";
};

// the row under the chat: WhatsApp opens with what the visitor asked about, and the row draws the eye once when
// Mario offers the team
const teamRow = find("#macts");
const waBase = find("#mactWa").href;

export const updateWaLink = (question) => {
  const url = new URL(waBase);
  const last = (conversation.history.filter((m) => m.role === "user").pop() || {}).content || question;
  url.searchParams.set("text", url.searchParams.get("text") + "\n" + last.slice(0, 300));
  find("#mactWa").href = url.href;
};

export const pulseTeamRow = () => {
  teamRow.classList.add("pulse");
  setTimeout(() => teamRow.classList.remove("pulse"), 800);
};

export function startContact() {
  // drafts saved by the earlier home form are not kept any more
  try {
    localStorage.removeItem("mk-draft");
  } catch {}
  find("#mactCt").addEventListener("click", (event) => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      toContact();
    }
  });
}
