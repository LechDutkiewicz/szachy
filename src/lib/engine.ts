// Small alpha-beta engine on top of chess.js internals.
// Used by the bot (with human-like noise depending on rating) and by the coach (blunder checks, hints).
import { Chess } from 'chess.js';

type PT = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
type Col = 'w' | 'b';
interface IMove {
  color: Col;
  from: number;
  to: number;
  piece: PT;
  captured?: PT;
  promotion?: PT;
  flags: number;
}
interface Internal {
  _board: ({ type: PT; color: Col } | undefined)[];
  _turn: Col;
  _moves(o: { legal: boolean }): IMove[];
  _makeMove(m: IMove): void;
  _undoMove(): unknown;
  _isKingAttacked(c: Col): boolean;
}

export const MATE = 100000;
export const VAL: Record<PT, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// piece-square tables, white's point of view, index 0 = a8
const PST: Record<PT, number[]> = {
  p: [
    0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5,
    -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  n: [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15,
    0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  b: [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10,
    -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  r: [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0,
  ],
  q: [
    -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5,
    5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  k: [
    -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20,
  ],
};
const KING_END = [
  -50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30,
  40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50,
];

export const sqName = (s: number) => 'abcdefgh'[s & 7] + (8 - (s >> 4));
const uci = (m: IMove) => sqName(m.from) + sqName(m.to) + (m.promotion ?? '');
const I = (c: Chess) => c as unknown as Internal;

/** static evaluation from the side to move's point of view (centipawns) */
export function evaluate(c: Chess): number {
  const b = I(c)._board;
  let score = 0;
  let nonPawn = 0;
  const kings: { sq: number; color: Col }[] = [];
  const mat = { w: 0, b: 0 };
  for (let s = 0; s < 128; s++) {
    if (s & 0x88) {
      s += 7;
      continue;
    }
    const p = b[s];
    if (!p) continue;
    const row = s >> 4,
      col = s & 7;
    const idx = p.color === 'w' ? row * 8 + col : (7 - row) * 8 + col;
    if (p.type === 'k') {
      kings.push({ sq: idx, color: p.color });
      continue;
    }
    if (p.type !== 'p') nonPawn += VAL[p.type];
    mat[p.color] += VAL[p.type];
    const v = VAL[p.type] + PST[p.type][idx];
    score += p.color === 'w' ? v : -v;
  }
  const endgame = nonPawn <= 1600;
  // passed pawns: bonus grows as the pawn advances (much bigger in the endgame)
  for (let s = 0; s < 128; s++) {
    if (s & 0x88) {
      s += 7;
      continue;
    }
    const p = b[s];
    if (!p || p.type !== 'p') continue;
    const row = s >> 4,
      col = s & 7;
    const dir = p.color === 'w' ? -1 : 1;
    let passed = true;
    for (let r = row + dir; r > 0 && r < 7 && passed; r += dir)
      for (let dc = -1; dc <= 1; dc++) {
        const cc = col + dc;
        if (cc < 0 || cc > 7) continue;
        const q = b[(r << 4) | cc];
        if (q && q.type === 'p' && q.color !== p.color) passed = false;
      }
    if (!passed) continue;
    const adv = p.color === 'w' ? 6 - row : row - 1; // 0 on the start rank, 5 one step before promotion
    const bonus = [0, 10, 20, 40, 70, 120][adv] * (endgame ? 1.5 : 0.5);
    score += p.color === 'w' ? bonus : -bonus;
  }
  for (const k of kings) {
    const v = endgame ? KING_END[k.sq] : PST.k[k.sq];
    score += k.color === 'w' ? v : -v;
  }
  // mop-up: when one side is far ahead, push the lonely king to the edge (helps the bot finish mates)
  if (endgame && Math.abs(mat.w - mat.b) >= 400 && kings.length === 2) {
    const strong: Col = mat.w > mat.b ? 'w' : 'b';
    const wk = kings.find((k) => k.color !== strong)!;
    const sk = kings.find((k) => k.color === strong)!;
    // convert back to real rows/cols
    const rc = (k: { sq: number; color: Col }) => {
      const r = Math.floor(k.sq / 8);
      return { r: k.color === 'w' ? r : 7 - r, c: k.sq % 8 };
    };
    const a = rc(wk),
      s = rc(sk);
    const centerDist = Math.max(3 - a.r, a.r - 4) + Math.max(3 - a.c, a.c - 4);
    const kingDist = Math.abs(a.r - s.r) + Math.abs(a.c - s.c);
    const bonus = centerDist * 10 + (14 - kingDist) * 4;
    score += strong === 'w' ? bonus : -bonus;
  }
  return I(c)._turn === 'w' ? score : -score;
}

const orderScore = (m: IMove) => {
  let s = 0;
  if (m.captured) s += 10 * VAL[m.captured] - VAL[m.piece] / 10 + 1000;
  if (m.promotion) s += VAL[m.promotion] + 900;
  return s;
};

interface Ctx {
  nodes: number;
  limit: number;
}

function quiesce(c: Chess, alpha: number, beta: number, qd: number, ply: number, ctx: Ctx): number {
  ctx.nodes++;
  const ci = I(c);
  const all = ci._moves({ legal: true });
  if (!all.length) return ci._isKingAttacked(ci._turn) ? -MATE + ply : 0;
  const stand = evaluate(c);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (qd <= 0) return stand;
  const moves = all.filter((m) => m.captured || m.promotion);
  moves.sort((a, b) => orderScore(b) - orderScore(a));
  for (const m of moves) {
    ci._makeMove(m);
    const sc = -quiesce(c, -beta, -alpha, qd - 1, ply + 1, ctx);
    ci._undoMove();
    if (sc >= beta) return sc;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

function search(c: Chess, depth: number, alpha: number, beta: number, ply: number, ctx: Ctx): number {
  if (depth <= 0) return quiesce(c, alpha, beta, 6, ply, ctx);
  ctx.nodes++;
  const ci = I(c);
  const moves = ci._moves({ legal: true });
  if (!moves.length) return ci._isKingAttacked(ci._turn) ? -MATE + ply : 0;
  moves.sort((a, b) => orderScore(b) - orderScore(a));
  let best = -Infinity;
  for (const m of moves) {
    ci._makeMove(m);
    const sc = -search(c, depth - 1, -beta, -alpha, ply + 1, ctx);
    ci._undoMove();
    if (sc > best) best = sc;
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) break;
    if (ctx.nodes > ctx.limit && best > -Infinity) break;
  }
  return best;
}

export interface Scored {
  uci: string;
  san: string;
  score: number; // from the mover's point of view, after full search
  capture?: string;
}

/** score every legal root move (exact scores, no pruning at the root) */
export function analyze(fen: string, depth = 2, nodeLimit = 60000): Scored[] {
  const c = new Chess(fen);
  const ci = I(c);
  const sanMoves = c.moves({ verbose: true });
  const sanOf = new Map(sanMoves.map((m) => [m.from + m.to + (m.promotion ?? ''), m.san]));
  const moves = ci._moves({ legal: true });
  const ctx: Ctx = { nodes: 0, limit: nodeLimit };
  const out: Scored[] = [];
  for (const m of moves) {
    ci._makeMove(m);
    const sc = -search(c, depth - 1, -MATE - 1, MATE + 1, 1, { nodes: 0, limit: Math.max(2000, ctx.limit / moves.length) });
    ci._undoMove();
    const u = uci(m);
    out.push({ uci: u, san: sanOf.get(u) ?? u, score: sc, capture: m.captured });
  }
  out.sort((a, b) => b.score - a.score);
  return out;
}

/** mate distance in moves (for the side to move) if the score is a mate score */
export const mateIn = (score: number) => (Math.abs(score) > MATE - 100 ? Math.ceil((MATE - Math.abs(score)) / 2) * Math.sign(score) : 0);

// ---------- bot ----------

export interface BotParams {
  depth: number;
  noise: number; // std dev in centipawns
  blind: number; // chance to "not see" the reply (static eval only, misses recaptures)
}

export function botParams(rating: number): BotParams {
  const r = Math.max(100, Math.min(2000, rating));
  return {
    depth: r < 650 ? 1 : r < 1100 ? 2 : 3,
    noise: Math.max(8, Math.min(240, 260 - 0.22 * r)),
    blind: Math.max(0, Math.min(0.6, 0.72 - r / 1300)),
  };
}

const gauss = () => {
  let u = 0,
    v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

export function botMove(fen: string, rating: number): string | null {
  const p = botParams(rating);
  const c = new Chess(fen);
  const ci = I(c);
  const moves = ci._moves({ legal: true });
  if (!moves.length) return null;
  const blind = Math.random() < p.blind;
  let best: { u: string; s: number } | null = null;
  const sanity = analyze(fen, Math.max(1, p.depth), 40000);
  const exact = new Map(sanity.map((s) => [s.uci, s.score]));
  for (const m of moves) {
    const u = uci(m);
    let s: number;
    if (blind) {
      ci._makeMove(m);
      const over = !ci._moves({ legal: true }).length;
      s = over ? (ci._isKingAttacked(ci._turn) ? MATE : 0) : -evaluate(c);
      ci._undoMove();
    } else s = exact.get(u)!;
    // weak bots don't always see mates, strong ones always do
    if (Math.abs(s) > MATE - 100 && Math.random() < p.blind * 0.6) s = Math.sign(s) * 600;
    s += gauss() * p.noise;
    if (!best || s > best.s) best = { u, s };
  }
  return best!.u;
}
