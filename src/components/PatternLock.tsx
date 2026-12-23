
import { useRef, useState } from 'react';

// 3x3 pattern pad (like on a phone). Calls onDone with the sequence of dot indices.
export function PatternLock({ onDone, size = 260, disabled, error, ok }: { onDone: (p: number[]) => void; size?: number; disabled?: boolean; error?: boolean; ok?: boolean }) {
  const [path, setPath] = useState<number[]>([]);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const drawing = useRef(false);
  const pathRef = useRef<number[]>([]);
  const update = (p: number[]) => {
    pathRef.current = p;
    setPath(p);
  };
  const ref = useRef<SVGSVGElement>(null);
  const gap = size / 3;
  const pos = (i: number) => ({ x: (i % 3) * gap + gap / 2, y: Math.floor(i / 3) * gap + gap / 2 });

  const local = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * size, y: ((e.clientY - r.top) / r.height) * size };
  };
  const hit = (p: { x: number; y: number }) => {
    for (let i = 0; i < 9; i++) {
      const c = pos(i);
      if (Math.hypot(c.x - p.x, c.y - p.y) < gap * 0.3) return i;
    }
    return -1;
  };
  const add = (prev: number[], i: number) => {
    if (i < 0 || prev.includes(i)) return prev;
    const out = [...prev];
    // auto-include a skipped middle dot (as phones do)
    if (out.length) {
      const a = out[out.length - 1];
      const ax = a % 3, ay = Math.floor(a / 3), bx = i % 3, by = Math.floor(i / 3);
      if ((ax + bx) % 2 === 0 && (ay + by) % 2 === 0) {
        const m = ((ay + by) / 2) * 3 + (ax + bx) / 2;
        if (!out.includes(m)) out.push(m);
      }
    }
    out.push(i);
    return out;
  };

  const down = (e: React.PointerEvent) => {
    if (disabled) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drawing.current = true;
    const p = local(e);
    update(add([], hit(p)));
    setCursor(p);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = local(e);
    setCursor(p);
    const i = hit(p);
    if (i >= 0) update(add(pathRef.current, i));
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    setCursor(null);
    const p = pathRef.current;
    pathRef.current = [];
    setTimeout(() => setPath([]), 350);
    if (p.length) onDone(p);
  };

  const color = error ? '#e05252' : ok ? '#6fd06f' : '#f2c14e';
  return (
    <svg
      ref={ref}
      className="pattern"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerLeave={up}
      style={{ touchAction: 'none', opacity: disabled ? 0.5 : 1 }}
    >
      {path.length > 1 && (
        <polyline points={path.map((i) => `${pos(i).x},${pos(i).y}`).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      )}
      {cursor && path.length > 0 && (
        <line x1={pos(path[path.length - 1]).x} y1={pos(path[path.length - 1]).y} x2={cursor.x} y2={cursor.y} stroke={color} strokeWidth={4} opacity={0.5} />
      )}
      {Array.from({ length: 9 }).map((_, i) => {
        const c = pos(i);
        const on = path.includes(i);
        return (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={gap * 0.28} fill="rgba(255,255,255,0.04)" stroke={on ? color : 'rgba(255,255,255,0.15)'} strokeWidth={2} />
            <circle cx={c.x} cy={c.y} r={on ? 11 : 8} fill={on ? color : '#d8d8d8'} />
          </g>
        );
      })}
    </svg>
  );
}
