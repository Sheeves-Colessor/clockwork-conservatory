// Tiny WebAudio chimes, created on first user gesture. No audio files.
let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sound = {
  get enabled() { return enabled; },
  toggle() { enabled = !enabled; if (enabled) tone(880, 0, 0.14); return enabled; },
  found(streak) {
    const base = 660 + Math.min(streak, 8) * 45;
    tone(base, 0, 0.16, "triangle", 0.14);
    tone(base * 1.335, 0.07, 0.2, "triangle", 0.12);
    tone(base * 2, 0.14, 0.26, "sine", 0.08);
  },
  wrong() { tone(196, 0, 0.2, "square", 0.05); tone(147, 0.08, 0.24, "square", 0.045); },
  hint() { tone(1175, 0, 0.14, "sine", 0.09); tone(1568, 0.1, 0.2, "sine", 0.08); },
  tick() { tone(1046, 0, 0.07, "sine", 0.05); },
  clear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.13));
  },
  over() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, "triangle", 0.1)); },
};
