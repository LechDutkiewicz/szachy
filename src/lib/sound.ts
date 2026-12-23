// Procedural sounds (Web Audio) — no asset files needed.
export type Sfx = 'move' | 'capture' | 'check' | 'good' | 'bad' | 'win' | 'lose' | 'click' | 'star';

let ctx: AudioContext | null = null;
let enabled = true;
export const setSound = (on: boolean) => (enabled = on);

function ac(): AudioContext | null {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(c: AudioContext, t: number, dur: number, f0: number, f1: number, vol: number, type: OscillatorType = 'sine') {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function knock(c: AudioContext, t: number, vol: number, freq: number) {
  const len = Math.floor(c.sampleRate * 0.06);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = 1.2;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export function sfx(s: Sfx) {
  if (!enabled) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + 0.01;
  switch (s) {
    case 'move':
      knock(c, t, 0.9, 900);
      tone(c, t, 0.05, 220, 160, 0.08);
      break;
    case 'capture':
      knock(c, t, 1, 700);
      knock(c, t + 0.05, 0.8, 1100);
      break;
    case 'check':
      knock(c, t, 0.9, 900);
      tone(c, t + 0.03, 0.18, 880, 860, 0.08, 'triangle');
      break;
    case 'click':
      tone(c, t, 0.04, 1200, 900, 0.05, 'square');
      break;
    case 'good':
      tone(c, t, 0.12, 660, 660, 0.12, 'triangle');
      tone(c, t + 0.1, 0.22, 990, 990, 0.12, 'triangle');
      break;
    case 'star':
      [880, 1175, 1480].forEach((f, i) => tone(c, t + i * 0.09, 0.2, f, f, 0.1, 'triangle'));
      break;
    case 'bad':
      tone(c, t, 0.22, 220, 150, 0.12, 'sawtooth');
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(c, t + i * 0.13, 0.35, f, f, 0.12, 'triangle'));
      break;
    case 'lose':
      [392, 330, 262].forEach((f, i) => tone(c, t + i * 0.18, 0.35, f, f * 0.97, 0.1, 'triangle'));
      break;
  }
}
