// audio.js — every sound is synthesised with WebAudio at play time: paper
// snaps for dealing, a wooden thunk for placing, a low boom for the clash,
// a little ledger-bell arpeggio for victory. No audio files, no network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.12, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst({ dur = 0.08, gain = 0.08, delay = 0, lowpass = 2400 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  deal()   { noiseBurst({ dur: 0.06, gain: 0.05, lowpass: 3800 }); },
  select() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.06 }); },
  place()  { noiseBurst({ dur: 0.09, gain: 0.11, lowpass: 900 }); tone(180, { dur: 0.1, gain: 0.1, slideTo: 90 }); },
  trick()  { tone(880, { type: 'triangle', dur: 0.16, gain: 0.08, slideTo: 1320 }); },
  burn()   { noiseBurst({ dur: 0.3, gain: 0.12, lowpass: 1600 }); tone(320, { type: 'sawtooth', dur: 0.25, gain: 0.04, slideTo: 70 }); },
  clash()  { noiseBurst({ dur: 0.35, gain: 0.16, lowpass: 700 }); tone(90, { dur: 0.4, gain: 0.16, slideTo: 45 }); },
  hurt()   { tone(220, { type: 'sawtooth', dur: 0.22, gain: 0.07, slideTo: 110 }); },
  combo()  { [523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.14, gain: 0.09, delay: i * 0.07 })); },
  draft()  { [392, 523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.18, gain: 0.09, delay: i * 0.09 })); },
  victory(){ [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.32, gain: 0.11, delay: i * 0.13 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'sine', dur: 0.4, gain: 0.11, delay: i * 0.18 })); },
};
