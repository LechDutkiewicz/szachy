// Local profiles + progress (GitHub Pages is static, so everything lives in localStorage).
export interface LessonProgress {
  stars: number; // 0..3 best result
  done: boolean;
}
export interface GameRecord {
  date: number;
  result: 'win' | 'loss' | 'draw';
  color: 'w' | 'b';
  bot: number;
  ratingBefore: number;
  ratingAfter: number;
  moves: number;
  blunders: number;
  missed: number;
  pgn: string;
}
export interface SavedGame {
  pgn: string;
  color: 'w' | 'b';
  bot: number;
  hintsLeft: number;
  stats: GameStats;
}
export interface GameStats {
  blunders: number; // own moves that dropped a lot of material
  missedWins: number; // free material not taken
  missedMates: number;
  captures: number;
}
export interface Settings {
  helper: boolean; // warn before a blunder
  glasses: boolean; // show hanging pieces
  sound: boolean;
  unlockAll?: boolean; // parent switch: all lessons open
  pieces?: string; // piece set id
  board?: string; // board theme id
  seenLooks?: string[]; // unlocked looks already announced to the player
}
export interface Profile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  pattern: string; // SHA-256 of the pattern
  created: number;
  rating: number;
  games: GameRecord[];
  lessons: Record<string, LessonProgress>;
  current?: SavedGame;
  settings: Settings;
  weak: Record<string, number>; // counters of mistake types (for lesson recommendations)
}

const KEY = 'szachy_v1';
interface Store {
  profiles: Profile[];
  last?: string;
}

function read(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '') as Store;
    if (s && Array.isArray(s.profiles)) return s;
  } catch {
    /* empty */
  }
  return { profiles: [] };
}
function write(s: Store) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export const listProfiles = () => read().profiles;
export const lastProfileId = () => read().last;
export const getProfile = (id: string) => read().profiles.find((p) => p.id === id);

export function saveProfile(p: Profile) {
  const s = read();
  const i = s.profiles.findIndex((x) => x.id === p.id);
  if (i >= 0) s.profiles[i] = p;
  else s.profiles.push(p);
  write(s);
}
export function deleteProfile(id: string) {
  const s = read();
  s.profiles = s.profiles.filter((p) => p.id !== id);
  if (s.last === id) s.last = undefined;
  write(s);
}
export function setLast(id: string) {
  const s = read();
  s.last = id;
  write(s);
}

export async function hashPattern(name: string, pattern: number[]): Promise<string> {
  const data = new TextEncoder().encode(`szachy:${name}:${pattern.join('-')}`);
  if (crypto?.subtle) {
    const h = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(h))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // fallback for insecure contexts (plain http on a LAN)
  let h = 5381;
  for (const b of data) h = ((h << 5) + h + b) | 0;
  return 'x' + (h >>> 0).toString(16);
}

export function newProfile(name: string, avatar: string, color: string, pattern: string, rating: number): Profile {
  return {
    id: Math.random().toString(36).slice(2, 10),
    name,
    avatar,
    color,
    pattern,
    created: Date.now(),
    rating,
    games: [],
    lessons: {},
    settings: { helper: true, glasses: rating < 600, sound: true },
    weak: {},
  };
}

// ---------- backup ----------
export function exportProfile(p: Profile): string {
  return JSON.stringify({ type: 'szachy-backup', version: 1, profile: p });
}
export function importProfile(json: string): Profile {
  const j = JSON.parse(json);
  if (j?.type !== 'szachy-backup' || !j.profile?.id) throw new Error('To nie jest plik kopii zapasowej.');
  return j.profile as Profile;
}
