// audio-synth.js — every sound is synthesised with WebAudio. No audio files.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx?.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = "sine", gain = 0.12, when = 0, slide = 0) {
  if (muted || !ensureCtx()) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  deal() { tone(520, 0.07, "triangle", 0.06); tone(660, 0.07, "triangle", 0.05, 0.05); },
  snap() { tone(880, 0.08, "square", 0.05, 0, -300); },
  trick() { tone(740, 0.1, "sine", 0.1); tone(1108, 0.14, "sine", 0.09, 0.07); },
  clash() { tone(140, 0.3, "sawtooth", 0.14, 0, -60); tone(90, 0.4, "sine", 0.18, 0.02, -30); },
  hurt() { tone(220, 0.2, "sawtooth", 0.08, 0, -120); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.12, i * 0.13)); },
  dirge() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, "sine", 0.11, i * 0.18)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
