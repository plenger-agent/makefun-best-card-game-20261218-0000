// audio-synth.js — every sound is a WebAudio oscillator; no audio files.
// Deal whooshes, placement snaps, clash booms and a little victory fanfare.
let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone({ freq, endFreq = null, type = 'sine', seconds = 0.18, gain = 0.16, delay = 0 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

export const sounds = {
  deal() { tone({ freq: 900, endFreq: 320, type: 'triangle', seconds: 0.14, gain: 0.1 }); },
  pick() { tone({ freq: 660, type: 'triangle', seconds: 0.09, gain: 0.12 }); },
  place() {
    tone({ freq: 240, endFreq: 140, type: 'square', seconds: 0.12, gain: 0.12 });
    tone({ freq: 880, seconds: 0.1, gain: 0.08, delay: 0.03 });
  },
  trick() { [523, 659, 784].forEach((freq, i) => tone({ freq, type: 'triangle', seconds: 0.16, delay: i * 0.07 })); },
  clash() {
    tone({ freq: 120, endFreq: 45, type: 'sawtooth', seconds: 0.42, gain: 0.22 });
    tone({ freq: 1800, endFreq: 700, type: 'square', seconds: 0.2, gain: 0.06 });
  },
  hurt() { tone({ freq: 220, endFreq: 110, type: 'sawtooth', seconds: 0.3, gain: 0.14 }); },
  combo() { [784, 988, 1175].forEach((freq, i) => tone({ freq, seconds: 0.2, delay: i * 0.08, gain: 0.13 })); },
  victory() {
    [523, 659, 784, 1047, 784, 1047].forEach((freq, i) =>
      tone({ freq, type: 'triangle', seconds: 0.34, delay: i * 0.16, gain: 0.17 }));
  },
  defeat() {
    [392, 330, 262, 196].forEach((freq, i) =>
      tone({ freq, type: 'triangle', seconds: 0.4, delay: i * 0.22, gain: 0.15 }));
  },
  click() { tone({ freq: 520, type: 'triangle', seconds: 0.07, gain: 0.1 }); },
};
