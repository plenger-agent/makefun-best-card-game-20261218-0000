// sound-forge.js — synthesised WebAudio: no audio files, no network.
// Cards deal with a paper snap, land with a wooden thock, counter with
// a bright chime, and the clash is a deep-water boom under a bell.
// A slow two-note drone hums beneath the table like a distant whale.

let ctx = null;
let muted = false;
let droneStarted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.08, when = 0, lowpass = 2400) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export function playDeal() {
  noiseBurst(0.09, 0.05, 0, 3800);
  tone(620, 0.07, "triangle", 0.04, 0, 380);
}

export function playPlace(counters) {
  noiseBurst(0.06, 0.09, 0, 1400);
  tone(180, 0.12, "sine", 0.14, 0, 90);
  if (counters) {
    tone(880, 0.22, "sine", 0.09, 0.03);
    tone(1318, 0.3, "sine", 0.07, 0.1);
  }
}

export function playTrick() {
  tone(440, 0.18, "triangle", 0.09, 0, 880);
  noiseBurst(0.16, 0.04, 0.02, 5200);
}

export function playClash(dealt, taken) {
  noiseBurst(0.4, 0.16, 0, 700);
  tone(72, 0.55, "sine", 0.22, 0, 44);
  if (dealt > 0) tone(659, 0.4, "sine", 0.09, 0.08);
  if (taken > 0) tone(196, 0.45, "sawtooth", 0.05, 0.05, 130);
}

export function playVictory() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "triangle", 0.11, i * 0.13));
  tone(1568, 0.8, "sine", 0.07, 0.55);
}

export function playDefeat() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, "sine", 0.1, i * 0.18));
}

// The whale-song drone: two slow detuned sines through a lowpass,
// started once on the first user gesture.
export function startDeepDrone() {
  const ac = ensureContext();
  if (!ac || droneStarted) return;
  droneStarted = true;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 320;
  const amp = ac.createGain();
  amp.gain.value = 0.016;
  for (const freq of [55, 82.4]) {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  }
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 90;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  filter.connect(amp).connect(ac.destination);
}
