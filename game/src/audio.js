// audio.js — tiny WebAudio lantern chimes, synthesized live, no assets.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const ac = ensure(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  const t = ac.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.1); tone(780, 0.14, 'triangle', 0.08, 0.05); },
  hit() { tone(140, 0.22, 'sawtooth', 0.14); tone(90, 0.3, 'square', 0.08, 0.03); },
  guard() { tone(330, 0.18, 'sine', 0.12); tone(495, 0.22, 'sine', 0.1, 0.06); },
  combo() { [660, 880, 1100].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, i * 0.07)); },
  heal() { tone(587, 0.25, 'sine', 0.1); tone(880, 0.3, 'sine', 0.09, 0.09); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.13, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.12, i * 0.16)); },
};
