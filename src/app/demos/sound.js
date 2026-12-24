import { find } from "../page.js";

// sound stays off until the visitor turns it on
let audioContext = null;
export let soundOn = false;

export function blip(step) {
  if (soundOn)
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 520 + 90 * step;
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.03, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.12);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.14);
    } catch {}
}

export function chime() {
  if (soundOn)
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioContext.currentTime;
      [
        [880, 0],
        [1318.5, 0.13],
      ].forEach(([frequency, offset]) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(1e-4, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.11, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + offset + 0.45);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now + offset);
        oscillator.stop(now + offset + 0.5);
      });
    } catch {}
}

export function startSound() {
  find("#demos").addEventListener(
    "pointerdown",
    () => {
      if (soundOn)
        try {
          audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
          if (audioContext.state === "suspended") {
            audioContext.resume();
          }
        } catch {}
    },
    {
      passive: true,
    },
  );
}

export function toggleSound() {
  soundOn = !soundOn;
  if (soundOn) chime();
  return soundOn;
}
