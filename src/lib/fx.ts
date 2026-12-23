// Imperative celebration effects (DOM particles), usable from anywhere.
const COLORS = ['#f2c14e', '#6fd06f', '#4c9be8', '#e86fb3', '#ff8a4c', '#b07cf2', '#ffffff'];

/** confetti burst from a point (defaults to the top middle of the screen) */
export function confetti(opts: { x?: number; y?: number; count?: number; spread?: number } = {}) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const x = opts.x ?? window.innerWidth / 2;
  const y = opts.y ?? window.innerHeight * 0.3;
  const n = opts.count ?? 90;
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  document.body.appendChild(layer);
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    const a = Math.random() * Math.PI * 2;
    const v = (opts.spread ?? 1) * (120 + Math.random() * 320);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.background = COLORS[i % COLORS.length];
    el.style.setProperty('--dx', Math.cos(a) * v + 'px');
    el.style.setProperty('--dy', Math.sin(a) * v * 0.7 - 160 + 'px');
    el.style.setProperty('--rot', Math.random() * 900 - 450 + 'deg');
    el.style.animationDuration = 1.1 + Math.random() * 0.9 + 's';
    if (i % 3 === 0) el.style.borderRadius = '50%';
    layer.appendChild(el);
  }
  setTimeout(() => layer.remove(), 2300);
}

/** small burst at an element (e.g. a correct answer) */
export function burstAt(el: Element | null, count = 28) {
  if (!el) return confetti({ count });
  const r = el.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count, spread: 0.55 });
}

/** floating text, e.g. "+1 ⭐" */
export function floatText(el: Element | null, text: string) {
  const r = el?.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'float-text';
  d.textContent = text;
  d.style.left = (r ? r.left + r.width / 2 : window.innerWidth / 2) + 'px';
  d.style.top = (r ? r.top : window.innerHeight / 3) + 'px';
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1400);
}
