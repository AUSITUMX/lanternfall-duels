// Synthesised WebAudio sound effects — no audio files, no network requests.
// Short oscillator blips for playing cards, hits, heals, wins and losses.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = !!value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, duration, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function slide(from, to, duration, type = 'triangle', gain = 0.1) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(to, t0 + duration);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export const sfx = {
  play()   { slide(520, 880, 0.14, 'triangle', 0.09); },
  hit()    { slide(220, 70, 0.18, 'sawtooth', 0.12); tone(90, 0, 0.15, 'square', 0.06); },
  shield() { tone(340, 0, 0.16, 'sine', 0.1); tone(510, 0.05, 0.16, 'sine', 0.07); },
  heal()   { tone(660, 0, 0.14); tone(880, 0.09, 0.18); },
  draw()   { slide(700, 1050, 0.1, 'sine', 0.05); },
  combo(n) { const base = 523 * Math.pow(1.122, Math.min(8, n)); tone(base, 0, 0.14, 'triangle', 0.11); tone(base * 1.5, 0.06, 0.16, 'triangle', 0.09); },
  burn()   { slide(180, 90, 0.25, 'sawtooth', 0.07); },
  freeze() { tone(1400, 0, 0.2, 'sine', 0.07); tone(1050, 0.08, 0.24, 'sine', 0.06); },
  click()  { tone(800, 0, 0.05, 'square', 0.04); },
  error()  { tone(160, 0, 0.16, 'square', 0.07); },
  win()    { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.13)); },
  lose()   { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.36, 'sine', 0.11)); },
  coin()   { tone(1320, 0, 0.08, 'square', 0.05); tone(1760, 0.07, 0.16, 'square', 0.05); },
};
