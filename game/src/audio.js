// audio.js — procedural WebAudio: card snap, trick clash, win/loss stingers.
let ctx = null, muted = false;
export const toggleMute = () => (muted = !muted);
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* audio is optional */ }
}
export const sfx = {
  pick: () => tone(660, 0.07, 'triangle', 0.08),
  unpick: () => tone(420, 0.07, 'triangle', 0.06),
  play: () => { tone(220, 0.18, 'sawtooth', 0.07, 320); tone(880, 0.22, 'triangle', 0.09); },
  hurt: () => tone(160, 0.3, 'sawtooth', 0.12, -90),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 130)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.12), i * 160)),
};
