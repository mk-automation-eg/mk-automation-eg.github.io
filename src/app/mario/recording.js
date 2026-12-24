import { voiceCopy } from "../copy/index.js";
import { lang } from "../page.js";
import { chatChips, chatMessages, scrollChat } from "./chat.js";

// speech models read 16 kHz mono; a phone's own format differs from one browser to the next, and a quiet voice is
// brought up to a normal level. If the browser cannot read its own recording, it goes as it was recorded
export async function toWav(blob) {
  const rate = 16000;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  let ctx;
  try {
    ctx = new Ctx();
    const source = await ctx.decodeAudioData(await blob.arrayBuffer());
    const offline = new OfflineAudioContext(1, Math.ceil(source.duration * rate), rate);
    const node = offline.createBufferSource();
    node.buffer = source;
    node.connect(offline.destination);
    node.start();
    const pcm = (await offline.startRendering()).getChannelData(0);
    let loudest = 0;
    for (const sample of pcm) loudest = Math.max(loudest, Math.abs(sample));
    const gain = loudest ? Math.min(8, 0.9 / loudest) : 1;
    const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
    const word = (offset, chars) => [...chars].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
    word(0, "RIFF");
    view.setUint32(4, 36 + pcm.length * 2, true);
    word(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    word(36, "data");
    view.setUint32(40, pcm.length * 2, true);
    pcm.forEach((x, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x * gain)) * 32767, true));
    return new Blob([view], {
      type: "audio/wav",
    });
  } catch {
    return blob;
  } finally {
    if (ctx) {
      ctx.close();
    }
  }
}

export async function transcribe(api, blob) {
  // on the visitor's side of the chat: these are their words being written
  const dots = document.createElement("div");
  dots.className = "mm me typing";
  dots.innerHTML = "<span></span><i></i><i></i><i></i>";
  dots.firstChild.textContent = voiceCopy.writing;
  chatChips.innerHTML = "";
  chatMessages.appendChild(dots);
  scrollChat();
  let text = "";
  try {
    // the server may try more than one transcriber in turn, so the page waits longer than for a typed answer
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 40000);
    const response = await fetch(new URL("transcribe", api).href + "?lang=" + lang, {
      method: "POST",
      headers: {
        "Content-Type": blob.type,
      },
      body: blob,
      signal: abort.signal,
    });
    clearTimeout(timeout);
    const data = await response.json().catch(() => ({}));
    // a limit reached (429, 503) is not unclear speech: the visitor is told to type instead
    if (response.ok) {
      if (typeof data.text === "string") {
        text = data.text.trim();
      }
    } else {
      if (response.status === 429 || response.status === 503) {
        text = null;
      }
    }
  } catch {
    text = undefined;
    // the network failed or took too long: the speech itself may have been fine
  }
  dots.remove();
  return text;
}
