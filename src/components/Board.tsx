import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import type { Arrow, MarkKind } from '../data/types';
import { pieceUrl, useLook } from '../lib/theme';

const FILES = 'abcdefgh';

interface P {
  id: number;
  sq: string;
  code: string; // e.g. 'wN'
  fresh?: boolean; // appeared now (first render / new position)
  moved?: boolean; // changed square in this update
  promoted?: boolean;
}

function parseFen(fen: string): { sq: string; code: string }[] {
  const out: { sq: string; code: string }[] = [];
  const rows = fen.split(' ')[0].split('/');
  rows.forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += +ch;
      else {
        const color = ch === ch.toUpperCase() ? 'w' : 'b';
        out.push({ sq: FILES[f] + (8 - r), code: color + ch.toUpperCase() });
        f++;
      }
    }
  });
  return out;
}

const xy = (sq: string) => ({ f: FILES.indexOf(sq[0]), r: +sq[1] - 1 });
const dist = (a: string, b: string) => {
  const A = xy(a),
    B = xy(b);
  return Math.abs(A.f - B.f) + Math.abs(A.r - B.r);
};

let nextId = 1;
/** keep piece identities between positions, so moves can be animated */
function track(prev: P[], fen: string): { now: P[]; gone: P[] } {
  const target = parseFen(fen);
  const now: P[] = [];
  const left = [...prev];
  const todo: { sq: string; code: string }[] = [];
  for (const t of target) {
    const i = left.findIndex((p) => p.sq === t.sq && p.code === t.code);
    if (i >= 0) now.push({ ...left.splice(i, 1)[0], fresh: false, moved: false, promoted: false });
    else todo.push(t);
  }
  for (const t of todo) {
    let best = -1;
    let bd = 99;
    left.forEach((p, i) => {
      const same = p.code === t.code;
      const promo = p.code === t.code[0] + 'P' && (t.sq[1] === '8' || t.sq[1] === '1');
      if (!same && !promo) return;
      const d = dist(p.sq, t.sq) + (same ? 0 : 0.5);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) {
      const p = left.splice(best, 1)[0];
      now.push({ id: p.id, sq: t.sq, code: t.code, moved: true, promoted: p.code !== t.code });
    } else now.push({ id: nextId++, ...t, fresh: true });
  }
  return { now, gone: left };
}

interface Fx {
  id: number;
  kind: 'burst' | 'ripple' | 'sparkle';
  sq: string;
}
let fxId = 1;

export interface BoardProps {
  fen: string;
  orientation?: 'w' | 'b';
  movable?: 'w' | 'b' | null;
  onMove?: (uci: string) => void;
  onTap?: (sq: string) => void;
  lastMove?: [string, string] | null;
  arrows?: Arrow[];
  marks?: Record<string, MarkKind>;
  area?: string;
  badges?: Record<string, string>;
  shake?: number; // change the value to shake the board (wrong answer)
}

const ARROW_COLORS: Record<string, string> = { g: '#3fbf5a', r: '#e5483d', y: '#f2c14e', b: '#4c9be8' };

export function Board({ fen, orientation = 'w', movable = null, onMove, onTap, lastMove, arrows, marks, area, badges, shake }: BoardProps) {
  const look = useLook();
  const url = (code: string) => pieceUrl(look.pieces, code);
  const prevRef = useRef<P[]>([]);
  const goneRef = useRef<P[]>([]);
  const firstRef = useRef(true);
  const [gone, setGone] = useState<P[]>([]);
  const [fx, setFx] = useState<Fx[]>([]);
  const pieces = useMemo(() => {
    const { now, gone } = track(prevRef.current, fen);
    prevRef.current = now;
    goneRef.current = gone;
    return now;
  }, [fen]);

  // effects for the last change: capture burst, landing ripple, promotion sparkles
  useEffect(() => {
    const first = firstRef.current;
    firstRef.current = false;
    const g = goneRef.current;
    const moved = pieces.filter((p) => p.moved);
    const add: Fx[] = [];
    if (!first && moved.length && moved.length <= 2 && !pieces.some((p) => p.fresh)) {
      for (const m of moved) add.push({ id: fxId++, kind: m.promoted ? 'sparkle' : 'ripple', sq: m.sq });
      for (const x of g) add.push({ id: fxId++, kind: 'burst', sq: x.sq });
    }
    if (g.length) setGone(moved.length <= 2 ? g : []);
    if (add.length) setFx((f) => [...f, ...add]);
    const t = setTimeout(() => {
      setGone([]);
      setFx((f) => f.filter((x) => !add.includes(x)));
    }, 750);
    return () => clearTimeout(t);
  }, [pieces]);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return null;
    }
  }, [fen]);
  const checkSq = useMemo(() => {
    if (!chess || !chess.inCheck()) return null;
    const turn = chess.turn();
    return parseFen(fen).find((p) => p.code === turn + 'K')?.sq ?? null;
  }, [chess, fen]);
  const mated = !!chess && chess.isCheckmate();

  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number; sq: string } | null>(null);
  const [promo, setPromo] = useState<{ from: string; to: string } | null>(null);
  const [shaking, setShaking] = useState(false);
  const down = useRef<{ sq: string; x: number; y: number; dragging: boolean; wasSel: boolean } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSel(null);
    setPromo(null);
  }, [fen, movable]);
  useEffect(() => {
    if (!shake) return;
    setShaking(true);
    const t = setTimeout(() => setShaking(false), 450);
    return () => clearTimeout(t);
  }, [shake]);

  const legal = useMemo(() => {
    const m = new Map<string, { to: string; promo: boolean; capture: boolean }[]>();
    if (!chess || !movable || chess.turn() !== movable) return m;
    for (const mv of chess.moves({ verbose: true })) {
      const arr = m.get(mv.from) ?? [];
      if (!arr.some((x) => x.to === mv.to)) arr.push({ to: mv.to, promo: !!mv.promotion, capture: !!mv.captured });
      m.set(mv.from, arr);
    }
    return m;
  }, [chess, movable]);

  const flip = orientation === 'b';
  const pos = (sq: string) => {
    const { f, r } = xy(sq);
    return flip ? { x: 7 - f, y: r } : { x: f, y: 7 - r };
  };
  const sqAt = (clientX: number, clientY: number) => {
    const rect = ref.current!.getBoundingClientRect();
    const x = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    return flip ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y);
  };

  const tryMove = (from: string, to: string) => {
    const t = legal.get(from)?.find((x) => x.to === to);
    if (!t) return false;
    if (t.promo) setPromo({ from, to });
    else onMove?.(from + to);
    setSel(null);
    return true;
  };

  const onDown = (e: React.PointerEvent) => {
    if (promo) return;
    const sq = sqAt(e.clientX, e.clientY);
    if (!sq) return;
    if (sel && sel !== sq && tryMove(sel, sq)) return;
    if (legal.has(sq)) {
      down.current = { sq, x: e.clientX, y: e.clientY, dragging: false, wasSel: sel === sq };
      setSel(sq);
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    } else {
      setSel(null);
      onTap?.(sq);
    }
  };
  const onMoveP = (e: React.PointerEvent) => {
    const d = down.current;
    if (!d) {
      if (e.pointerType === 'mouse' && legal.size) {
        const sq = sqAt(e.clientX, e.clientY);
        setHover(sq && legal.has(sq) ? sq : null);
      }
      return;
    }
    if (!d.dragging && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.dragging = true;
    if (d.dragging) {
      const rect = ref.current!.getBoundingClientRect();
      setDrag({ x: e.clientX - rect.left, y: e.clientY - rect.top, sq: d.sq });
    }
  };
  const onUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    setDrag(null);
    if (!d) return;
    const sq = sqAt(e.clientX, e.clientY);
    if (d.dragging) {
      if (sq && sq !== d.sq) tryMove(d.sq, sq);
    } else if (d.wasSel && sq === d.sq) setSel(null);
  };

  const areaSquares = useMemo(() => {
    if (!area) return [];
    const [a, b] = area.split(':');
    const A = xy(a),
      B = xy(b);
    const out: string[] = [];
    for (let f = Math.min(A.f, B.f); f <= Math.max(A.f, B.f); f++) for (let r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++) out.push(FILES[f] + (r + 1));
    return out;
  }, [area]);

  const targets = sel ? legal.get(sel) ?? [] : [];
  const squares = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const sq = flip ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y);
      const dark = (x + y) % 2 === 1;
      const cls = ['sq', dark ? 'dark' : 'light'];
      if (lastMove && (lastMove[0] === sq || lastMove[1] === sq)) cls.push(lastMove[1] === sq ? 'last to' : 'last');
      if (sel === sq) cls.push('sel');
      if (checkSq === sq) cls.push('check');
      if (areaSquares.includes(sq)) cls.push('area');
      const mk = marks?.[sq];
      squares.push(
        <div key={sq} className={cls.join(' ')} style={{ left: `${x * 12.5}%`, top: `${y * 12.5}%` }}>
          {mk && <div className={`mark ${mk}`} />}
        </div>,
      );
    }

  const toXY = (sq: string) => {
    const p = pos(sq);
    return { x: p.x * 100 + 50, y: p.y * 100 + 50 };
  };
  const files = flip ? [...FILES].reverse() : [...FILES];
  const ranks = flip ? ['1', '2', '3', '4', '5', '6', '7', '8'] : ['8', '7', '6', '5', '4', '3', '2', '1'];
  const theme = look.board;

  return (
    <div className={`board-frame theme-${theme}${shaking ? ' shake' : ''}`}>
      <div className="frame-coords files">
        {files.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      <div className="frame-coords ranks">
        {ranks.map((r) => (
          <span key={r}>{r}</span>
        ))}
      </div>
      <div
        className={`board${legal.size ? ' can-move' : ''}${mated ? ' mated' : ''}`}
        ref={ref}
        onPointerDown={onDown}
        onPointerMove={onMoveP}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={() => setHover(null)}
      >
        {squares}
        <div className="grain" />
        {targets.map((t) => {
          const p = pos(t.to);
          const d = dist(sel!, t.to);
          return (
            <div key={'t' + sel + t.to} className={`target${t.capture ? ' cap' : ''}`} style={{ left: `${p.x * 12.5}%`, top: `${p.y * 12.5}%`, animationDelay: `${d * 25}ms` }}>
              <i />
            </div>
          );
        })}
        {fx.map((f) => {
          const p = pos(f.sq);
          return (
            <div key={f.id} className={`fx ${f.kind}`} style={{ left: `${p.x * 12.5}%`, top: `${p.y * 12.5}%` }}>
              {f.kind !== 'ripple' &&
                Array.from({ length: f.kind === 'burst' ? 10 : 14 }).map((_, i) => {
                  const n = f.kind === 'burst' ? 10 : 14;
                  const a = (i / n) * Math.PI * 2 + (f.id % 7) * 0.3;
                  const r = f.kind === 'burst' ? 420 + (i % 3) * 140 : 520 + (i % 4) * 120;
                  return <i key={i} style={{ ['--dx' as string]: `${Math.cos(a) * r}%`, ['--dy' as string]: `${Math.sin(a) * r}%`, animationDelay: `${(i % 3) * 30}ms` }} />;
                })}
            </div>
          );
        })}
        {gone.map((p, i) => {
          const q = pos(p.sq);
          return (
            <div key={'g' + p.id} className="piece gone" style={{ transform: `translate(${q.x * 100}%, ${q.y * 100}%)`, ['--spin' as string]: `${i % 2 ? -1 : 1}` }}>
              <img className="pc" src={url(p.code)} alt="" draggable={false} />
            </div>
          );
        })}
        {pieces.map((p, i) => {
          const q = pos(p.sq);
          const isDrag = drag?.sq === p.sq;
          const cls = ['piece'];
          if (sel === p.sq) cls.push('lifted');
          if (hover === p.sq && !sel) cls.push('hover');
          if (checkSq === p.sq) cls.push(mated ? 'mated-king' : 'in-check');
          if (isDrag) cls.push('dragging');
          const inner = p.fresh ? 'pc enter' : p.moved ? 'pc hop' : 'pc';
          return (
            <div key={p.id}>
              {isDrag && (
                <div className="piece ghost" style={{ transform: `translate(${q.x * 100}%, ${q.y * 100}%)` }}>
                  <img className="pc" src={url(p.code)} alt="" draggable={false} />
                </div>
              )}
              <div
                className={cls.join(' ')}
                style={
                  isDrag
                    ? { transform: `translate(${drag.x}px, ${drag.y}px) translate(-50%, -62%)`, transition: 'none', zIndex: 30 }
                    : { transform: `translate(${q.x * 100}%, ${q.y * 100}%)` }
                }
              >
                <span className="pc-shadow" />
                <img
                  key={p.sq + p.code}
                  className={inner}
                  src={url(p.code)}
                  style={p.fresh ? { animationDelay: `${Math.min(i, 31) * 14}ms` } : undefined}
                  alt={p.code}
                  draggable={false}
                />
              </div>
            </div>
          );
        })}
        {badges &&
          Object.entries(badges).map(([sq, txt]) => {
            const p = pos(sq);
            return (
              <div key={'b' + sq + txt} className="badge-sq" style={{ left: `${p.x * 12.5}%`, top: `${p.y * 12.5}%` }}>
                <span>{txt}</span>
              </div>
            );
          })}
        {arrows && arrows.length > 0 && (
          <svg className="arrows" viewBox="0 0 800 800">
            <defs>
              {Object.entries(ARROW_COLORS).map(([k, c]) => (
                <marker key={k} id={`ah-${k}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill={c} />
                </marker>
              ))}
            </defs>
            {arrows.map(([a, b, col = 'g'], i) => {
              const A = toXY(a),
                B = toXY(b);
              const len = Math.hypot(B.x - A.x, B.y - A.y);
              const ux = (B.x - A.x) / len,
                uy = (B.y - A.y) / len;
              const x1 = A.x + ux * 22,
                y1 = A.y + uy * 22,
                x2 = B.x - ux * 34,
                y2 = B.y - uy * 34;
              const l = Math.hypot(x2 - x1, y2 - y1);
              return (
                <line
                  key={a + b + col + i}
                  className="arrow"
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={ARROW_COLORS[col]}
                  strokeWidth={18}
                  strokeLinecap="round"
                  markerEnd={`url(#ah-${col})`}
                  style={{ strokeDasharray: l, strokeDashoffset: l, animationDelay: `${i * 120}ms` }}
                />
              );
            })}
          </svg>
        )}
        {promo && (
          <div className="promo" onPointerDown={(e) => e.stopPropagation()}>
            <div className="promo-box">
              <div className="promo-title">Na co zamieniasz pionka?</div>
              <div className="promo-row">
                {(['q', 'r', 'b', 'n'] as const).map((t, i) => (
                  <button
                    key={t}
                    style={{ animationDelay: `${i * 60}ms` }}
                    onClick={() => {
                      onMove?.(promo.from + promo.to + t);
                      setPromo(null);
                    }}
                  >
                    <img src={url((chess?.turn() ?? 'w') + t.toUpperCase())} alt={t} />
                  </button>
                ))}
              </div>
              <button className="btn ghost small" onClick={() => setPromo(null)}>
                Anuluj
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const isSquare = (s: string): s is Square => /^[a-h][1-8]$/.test(s);
