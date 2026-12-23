import { createContext, useContext } from 'react';

/** what is needed to unlock a look: stars from lessons, won games, rating */
export interface Need {
  stars?: number;
  wins?: number;
  rating?: number;
}
export interface LookItem {
  id: string;
  name: string;
  need: Need;
  how: string;
}

export const PIECE_SETS: LookItem[] = [
  { id: 'maestro', name: 'Maestro', need: {}, how: '' },
  { id: 'cburnett', name: 'Klasyczne', need: { stars: 5 }, how: 'Zdobądź 5 gwiazdek' },
  { id: 'fantasy', name: 'Fantazja', need: { wins: 3 }, how: 'Wygraj 3 partie' },
  { id: 'staunty', name: 'Staunton', need: { rating: 650 }, how: 'Zdobądź rangę Goniec' },
  { id: 'pixel', name: 'Piksele', need: { wins: 5 }, how: 'Wygraj 5 partii' },
  { id: 'horsey', name: 'Śmieszne', need: { stars: 30 }, how: 'Zdobądź 30 gwiazdek' },
];

export const BOARD_THEMES: (LookItem & { light: string; dark: string })[] = [
  { id: 'wood', name: 'Drewno', light: '#ecd2a6', dark: '#b07a4b', need: {}, how: '' },
  { id: 'green', name: 'Turniej', light: '#eeeed2', dark: '#769656', need: { wins: 1 }, how: 'Wygraj pierwszą partię' },
  { id: 'walnut', name: 'Orzech', light: '#d9b48a', dark: '#7a4a2a', need: { rating: 450 }, how: 'Zdobądź rangę Skoczek' },
  { id: 'ocean', name: 'Ocean', light: '#dfe9f2', dark: '#6b8fb5', need: { stars: 12 }, how: 'Zdobądź 12 gwiazdek' },
  { id: 'bricks', name: 'Klocki', light: '#fff1b8', dark: '#3d8fd6', need: { stars: 9 }, how: 'Zdobądź 9 gwiazdek' },
  { id: 'elements', name: 'Żywioły', light: '#f5ecd9', dark: 'conic-gradient(#e4572e, #f2a33a, #5a9e3a, #2e86de, #e4572e)', need: { rating: 850 }, how: 'Zdobądź rangę Wieża' },
  { id: 'candy', name: 'Cukierki', light: '#fbe3ef', dark: '#c97bb0', need: { stars: 22 }, how: 'Zdobądź 22 gwiazdki' },
];

export interface LookStats {
  stars: number;
  wins: number;
  rating: number;
  all?: boolean; // parent switch "unlock everything"
}
export const isUnlockedLook = (it: LookItem, st: LookStats) =>
  !!st.all || ((it.need.stars ?? 0) <= st.stars && (it.need.wins ?? 0) <= st.wins && (it.need.rating ?? 0) <= st.rating);

/** "3/5 ★" style progress towards a locked look */
export function needProgress(it: LookItem, st: LookStats): string {
  if (it.need.stars) return `★ ${Math.min(st.stars, it.need.stars)}/${it.need.stars}`;
  if (it.need.wins) return `🏆 ${Math.min(st.wins, it.need.wins)}/${it.need.wins}`;
  if (it.need.rating) return `${Math.min(st.rating, it.need.rating)}/${it.need.rating}`;
  return '';
}

/** ids of all unlocked looks, prefixed p: (pieces) and b: (boards) */
export const unlockedLookKeys = (st: LookStats) => [
  ...PIECE_SETS.filter((x) => isUnlockedLook(x, st)).map((x) => 'p:' + x.id),
  ...BOARD_THEMES.filter((x) => isUnlockedLook(x, st)).map((x) => 'b:' + x.id),
];

export interface Look {
  pieces: string;
  board: string;
}
export const DEFAULT_LOOK: Look = { pieces: 'maestro', board: 'wood' };
export const LookContext = createContext<Look>(DEFAULT_LOOK);
export const useLook = () => useContext(LookContext);
export const pieceUrl = (set: string, code: string) => `${import.meta.env.BASE_URL}pieces/${set}/${code}.svg`;
