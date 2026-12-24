// Names for screen readers, and Mario's own texts, in the page's language
import { copy, marioCopy, voiceCopy } from "./copy/index.js";
import { chatInput, chatPanel, marioButton } from "./mario/chat.js";
import { micButton } from "./mario/voice.js";
import { find, home, lang, waNumber } from "./page.js";

export function labelPage() {
  if (home) {
    const switchLink = find("#lang");
    switchLink.textContent = copy.langBtn;
    switchLink.lang = lang === "en" ? "ar" : "en";
    switchLink.setAttribute("aria-label", copy.aLang);
    find("#nav").setAttribute("aria-label", copy.aNav);
    const waLink = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(copy.waHello);
    ["#heroWa", "#labWa"].forEach((id) => {
      const link = find(id);
      if (link) link.href = waLink;
    });
  }
  find("#mClose").setAttribute("aria-label", copy.aClose);
  marioButton.setAttribute("aria-label", copy.aMario);
  find("#mbubX").setAttribute("aria-label", copy.aClose);
  find("#mform button").setAttribute("aria-label", copy.aSend);
  find("#mName").textContent = marioCopy.name;
  find("#mSub").textContent = marioCopy.sub;
  chatInput.placeholder = marioCopy.ph;
  chatInput.setAttribute("aria-label", marioCopy.ph);
  chatPanel.setAttribute("aria-label", marioCopy.name);
  micButton.setAttribute("aria-label", voiceCopy.mic);
}
