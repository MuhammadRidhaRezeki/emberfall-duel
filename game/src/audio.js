// audio.js — synthesized lantern sounds, no assets: per-faction card chimes,
// hits, guards, burn crackle, draft fanfares, and a soft ambient pad.
// M toggles mute. Everything is WebAudio oscillators and filtered noise.

let ctx = null;
let muted = false;
let padNodes = null;

function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  const t = ac.currentTime + when;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, freq, when = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const len = Math.max(1, (ac.sampleRate * dur) | 0);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(ac.currentTime + when);
}

// Each lantern sings at its own pitch when its card is played.
const FACTION_PITCH = { ember: 587, tide: 440, thorn: 392, gale: 740, lantern: 880 };

export const sfx = {
  play(faction) {
    const base = FACTION_PITCH[faction] || 520;
    tone(base, 0.14, 'triangle', 0.1);
    tone(base * 1.5, 0.16, 'triangle', 0.07, 0.05);
    noiseBurst(0.08, 0.03, 2400);
  },
  draw() { noiseBurst(0.09, 0.035, 1800); },
  hit(big) {
    tone(big ? 90 : 140, 0.24, 'sawtooth', 0.15, 0, 55);
    noiseBurst(0.16, 0.1, 500);
    if (big) tone(65, 0.4, 'square', 0.1, 0.02, 40);
  },
  guard() { tone(330, 0.18, 'sine', 0.12); tone(495, 0.24, 'sine', 0.1, 0.06); tone(660, 0.2, 'sine', 0.06, 0.12); },
  blocked() { tone(720, 0.1, 'square', 0.05); noiseBurst(0.07, 0.05, 3200); },
  burn() { noiseBurst(0.35, 0.07, 900); noiseBurst(0.25, 0.05, 1400, 0.08); },
  combo(kindled) {
    const notes = kindled ? [660, 880, 1100, 1320] : [660, 880, 1100];
    notes.forEach((f, i) => tone(f, 0.24, 'triangle', 0.11, i * 0.07));
  },
  heal() { tone(587, 0.25, 'sine', 0.1); tone(880, 0.32, 'sine', 0.09, 0.09); },
  draft() { [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, i * 0.09)); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, i * 0.17)); },
  turn() { tone(494, 0.12, 'sine', 0.06); },
};

// A quiet two-note pad under the duel, started on the first user gesture.
export function startPad() {
  const ac = ensure();
  if (!ac || padNodes) return;
  const g = ac.createGain(); g.gain.value = muted ? 0 : 0.018;
  const o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = 196;
  const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = 294;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.007;
  lfo.connect(lfoGain).connect(g.gain);
  o1.connect(g); o2.connect(g); g.connect(ac.destination);
  o1.start(); o2.start(); lfo.start();
  padNodes = { g };
}

export function toggleMute() {
  muted = !muted;
  if (padNodes) padNodes.g.gain.value = muted ? 0 : 0.018;
  return muted;
}
export const isMuted = () => muted;
