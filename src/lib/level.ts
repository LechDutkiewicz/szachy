import type { GameRecord, Profile } from './storage';

export const RANKS = [
  { min: 0, name: 'Pionek', icon: '♟' },
  { min: 450, name: 'Skoczek', icon: '♞' },
  { min: 650, name: 'Goniec', icon: '♝' },
  { min: 850, name: 'Wieża', icon: '♜' },
  { min: 1100, name: 'Hetman', icon: '♛' },
  { min: 1400, name: 'Król', icon: '♚' },
];

export function rankOf(rating: number) {
  let i = 0;
  while (i + 1 < RANKS.length && rating >= RANKS[i + 1].min) i++;
  const r = RANKS[i];
  const next = RANKS[i + 1];
  const progress = next ? (rating - r.min) / (next.min - r.min) : 1;
  return { ...r, index: i, next, progress: Math.max(0, Math.min(1, progress)) };
}

export const BOTS = [
  { max: 350, name: 'Żółwik Tadek', icon: '🐢', say: 'Gram powolutku…' },
  { max: 500, name: 'Kot Mruczek', icon: '🐱', say: 'Miau! Lubię łapać pionki.' },
  { max: 650, name: 'Lisek Rudy', icon: '🦊', say: 'Jestem sprytny, uważaj!' },
  { max: 800, name: 'Sowa Zosia', icon: '🦉', say: 'Hu-hu! Myślę zanim zagram.' },
  { max: 1000, name: 'Niedźwiedź Bruno', icon: '🐻', say: 'Mocny jestem!' },
  { max: 1250, name: 'Orzeł Olek', icon: '🦅', say: 'Widzę całą szachownicę z góry.' },
  { max: 99999, name: 'Smok Szachmistrz', icon: '🐉', say: 'Zmierzysz się ze mną?' },
];
export const botOf = (rating: number) => BOTS.find((b) => rating < b.max)!;

/** Opponent strength for the next game: a bit below the player, adjusted by the recent streak. */
export function nextBotRating(p: Profile): number {
  const recent = p.games.slice(-3);
  let r = p.rating - 40;
  const losses = recent.filter((g) => g.result === 'loss').length;
  const wins = recent.filter((g) => g.result === 'win').length;
  if (recent.length >= 2 && recent.slice(-2).every((g) => g.result === 'loss')) r -= 80;
  if (losses >= 3) r -= 60;
  if (wins >= 3) r += 60;
  return Math.max(150, Math.round(r));
}

export function updatedRating(p: Profile, bot: number, result: GameRecord['result']): number {
  const k = p.games.length < 10 ? 48 : 28;
  const expected = 1 / (1 + Math.pow(10, (bot - p.rating) / 400));
  const score = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
  return Math.max(100, Math.round(p.rating + k * (score - expected)));
}
