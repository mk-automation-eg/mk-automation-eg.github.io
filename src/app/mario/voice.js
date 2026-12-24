import { voiceCopy } from "../copy/index.js";
import { find } from "../page.js";
import { addMessage, chatInput, chatMessages, chatPanel, dropRecording, mario, reply, scrollChat } from "./chat.js";
import { toWav, transcribe } from "./recording.js";
import { conversation } from "./state.js";

// Mario hears: the visitor records a question, Whisper in the Worker writes it down, Mario answers in text
export const micButton = find("#mmic");
let micOpening = false;
export let unsentVoice = null;
const levelBars = find("#mrecL");
const recordingStatus = find("#mrecS");
const canRecord = () => navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder;
const setRecordingStatus = (status) => recordingStatus.textContent === status || (recordingStatus.textContent = status);

// the recording row takes the place of the box: "opening" while the browser asks for the microphone, then "on"
const showRecording = (state) => {
  const hadFocus = chatPanel.contains(document.activeElement) && !find("#mrecbar").hidden;
  chatPanel.classList.toggle("recording", !!state);
  find("#mrecbar").hidden = !state;
  find("#mrecbar").classList.toggle("on", state === "on");
  find("#mrecOk").disabled = find("#mrecX").disabled = state !== "on";
  micButton.setAttribute("aria-pressed", state === "on");
  if (state === "on") {
    find("#mrecOk").focus({
      preventScroll: true,
    });
  } else if (state) {
    find("#mrecT").textContent = "0:00";
    [...levelBars.children].forEach((b) => (b.style.transform = ""));
  } else if (hadFocus) {
    micButton.focus({
      preventScroll: true,
    });
  }
  if (state) {
    setRecordingStatus(voiceCopy[state === "on" ? "listening" : "opening"]);
  }
  scrollChat();
};

export async function sendVoice(blob) {
  const api = mario.dataset.api;
  conversation.answering = true;
  const text = await transcribe(api, blob);
  conversation.answering = false;
  unsentVoice = text === undefined ? blob : null;
  // the connection dropped: the same recording can go again, nobody has to say it twice
  if (text === undefined) {
    reply(voiceCopy.offline, [[voiceCopy.again, "revoice"]]);
    return;
  }
  if (text === null) {
    addMessage(voiceCopy.busy);
    return;
  }
  if (!text) {
    addMessage(voiceCopy.unclear);
    return;
  }
  // what was heard goes straight to Mario, as when talking to someone; it shows in the chat as the visitor's line,
  // with a way to put it back in the box when it was heard wrong. Words already in the box are kept
  const draft = chatInput.value;
  conversation.heardText = text;
  chatInput.value = text;
  find("#mform").requestSubmit();
  chatInput.value = draft;
  const mine = [...chatMessages.querySelectorAll(".mm.me")].pop();
  const fix = document.createElement("button");
  fix.type = "button";
  fix.className = "mfix";
  fix.textContent = voiceCopy.fix;
  fix.addEventListener("click", () => {
    conversation.heardText = text;
    chatInput.value = text;
    fix.remove();
    chatInput.focus();
    chatInput.setSelectionRange(text.length, text.length);
  });
  document.querySelectorAll(".mfix").forEach((x) => x.remove());
  mine.after(fix);
  scrollChat();
}

export function startVoice() {
  for (let i = 0; i < 28; i++) levelBars.append(document.createElement("i"));
  micButton.hidden = !mario.dataset.api;
  find("#mrecX").addEventListener("click", () => {
    if (conversation.recorder) {
      dropRecording();
    }
  });
  // a short wait before stopping keeps the last word, which people often say while they press send
  find("#mrecOk").addEventListener("click", () => {
    if (conversation.recorder && !conversation.recorder.ending) {
      conversation.recorder.ending = true;
      setTimeout(() => {
        if (conversation.recorder && conversation.recorder.state !== "inactive") {
          conversation.recorder.stop();
        }
      }, 600);
    }
  });
  micButton.addEventListener("click", async () => {
    // a second tap while the browser is still asking for the microphone must not open it twice
    if (conversation.recorder || micOpening) return;
    const api = mario.dataset.api;
    if (!api) return;
    // a tap while Mario is conversation.answering is not lost silently: the box says why, for a moment
    if (conversation.answering) {
      const placeholder = chatInput.placeholder;
      chatInput.placeholder = voiceCopy.wait;
      micButton.classList.add("wait");
      setTimeout(() => {
        micButton.classList.remove("wait");
        if (chatInput.placeholder === voiceCopy.wait) {
          chatInput.placeholder = placeholder;
        }
      }, 3000);
      return;
    }
    if (!canRecord()) {
      addMessage(voiceCopy.unsupported);
      return;
    }
    let stream;
    micOpening = true;
    showRecording("opening");
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (error) {
      micOpening = false;
      showRecording("");
      addMessage(voiceCopy[error.name === "NotFoundError" ? "none" : "blocked"]);
      return;
    }
    micOpening = false;
    // the chat was closed while the browser was asking: the microphone closes with it
    if (chatPanel.hidden) {
      stream.getTracks().forEach((x) => x.stop());
      showRecording("");
      return;
    }
    const type =
      ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((x) => MediaRecorder.isTypeSupported(x)) || "";
    const rec = new MediaRecorder(stream, {
      ...(type
        ? {
            mimeType: type,
          }
        : {}),
      audioBitsPerSecond: 48000,
    });
    const chunks = [];
    const startedAt = Date.now();
    // 60 seconds at 48 kb/s is about 360 KB, well inside the 2 MB the server accepts
    const cap = setTimeout(() => {
      if (rec.state !== "inactive") {
        rec.stop();
      }
    }, 60000);
    // how loud the room gets: a recording that never rises above silence is not uploaded, because the transcriber
    // invents a sentence for it. Where the level cannot be read (no Web Audio) the recording goes as before
    let peak = -1;
    let audio = null;
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audio.createAnalyser();
      const samples = new Float32Array(2048);
      audio.createMediaStreamSource(stream).connect(analyser);
      rec.level = () => {
        if (audio.state !== "running") return 0;
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((x, y) => x + y * y, 0) / samples.length);
        peak = Math.max(peak, rms);
        return rms;
      };
      audio.resume();
    } catch {}
    const tick = setInterval(() => {
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      const level = rec.level ? rec.level() : 0;
      find("#mrecT").textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
      levelBars.append(levelBars.firstElementChild);
      levelBars.lastElementChild.style.transform = `scaleY(${Math.min(1, 0.12 + Math.sqrt(level) * 2)})`;
      setRecordingStatus(
        sec >= 50 ? voiceCopy.left(60 - sec) : sec >= 3 && peak >= 0 && peak < 0.008 ? voiceCopy.louder : voiceCopy.listening,
      );
    }, 90);
    conversation.recorder = rec;
    rec.ondataavailable = (event) => {
      if (event.data && event.data.size) {
        chunks.push(event.data);
      }
    };
    rec.onstop = async () => {
      clearTimeout(cap);
      clearInterval(tick);
      if (audio) {
        audio.close();
      }
      stream.getTracks().forEach((x) => x.stop());
      conversation.recorder = null;
      showRecording("");
      if (rec.dropped) return;
      const blob = new Blob(chunks, {
        type: (rec.mimeType || type || "audio/webm").split(";")[0],
      });
      if (Date.now() - startedAt < 700 || !blob.size) {
        addMessage(voiceCopy.short);
        return;
      }
      if (peak >= 0 && peak < 0.008) {
        addMessage(voiceCopy.unclear);
        return;
      }
      sendVoice(await toWav(blob));
    };
    // "listening" shows once the conversation.recorder really records, so the first words are not lost
    rec.onstart = () => showRecording("on");
    rec.start();
    // a microphone that sends nothing never reports a start: the row opens anyway, so it can be cancelled
    setTimeout(() => {
      if (conversation.recorder === rec && find("#mrecOk").disabled) {
        showRecording("on");
      }
    }, 900);
    mkTrack("mario-voice");
  });
}
