import type { LookStats } from './theme';
import { LESSONS, lessonById } from '../data/lessons';
import type { Profile } from './storage';

export function isUnlocked(p: Profile, id: string): boolean {
  if (p.settings.unlockAll) return true;
  const i = LESSONS.findIndex((l) => l.id === id);
  if (i <= 0) return true;
  return !!p.lessons[LESSONS[i - 1].id]?.done || !!p.lessons[id]?.done;
}

/** mistake type -> lesson that trains it */
export const WEAK_LESSON: Record<string, { lesson: string; why: string }> = {
  hang: { lesson: 'wiszace', why: 'czasem oddajesz figury za darmo' },
  missWin: { lesson: 'wiszace', why: 'nie zawsze zauważasz figury, które można zbić za darmo' },
  missMate: { lesson: 'wzory', why: 'zdarza ci się przegapić mata' },
  matedFast: { lesson: 'szewczyk', why: 'zdarza ci się dostać szybkiego mata' },
  attacked: { lesson: 'obrona', why: 'atakowane figury warto ratować' },
};

export function recommend(p: Profile): { id: string; reason: string } | null {
  const weak = Object.entries(p.weak ?? {})
    .filter(([, n]) => n >= 3)
    .sort((a, b) => b[1] - a[1]);
  for (const [k] of weak) {
    const w = WEAK_LESSON[k];
    if (w && isUnlocked(p, w.lesson) && (p.lessons[w.lesson]?.stars ?? 0) < 3) return { id: w.lesson, reason: `Trener zauważył, że ${w.why}. Ta lekcja pomoże!` };
  }
  const next = LESSONS.find((l) => !p.lessons[l.id]?.done && isUnlocked(p, l.id));
  if (next) return { id: next.id, reason: 'Następna lekcja na twojej drodze.' };
  const weakest = [...LESSONS].sort((a, b) => (p.lessons[a.id]?.stars ?? 0) - (p.lessons[b.id]?.stars ?? 0))[0];
  if ((p.lessons[weakest.id]?.stars ?? 0) < 3) return { id: weakest.id, reason: 'Zdobądź tu wszystkie 3 gwiazdki!' };
  return null;
}

export const lessonTitle = (id: string) => lessonById(id)?.title ?? id;
export const totalStars = (p: Profile) => Object.values(p.lessons).reduce((s, l) => s + (l.stars || 0), 0);

export const lookStats = (p: Profile): LookStats => ({
  stars: totalStars(p),
  wins: p.games.filter((g) => g.result === 'win').length,
  rating: p.rating,
  all: !!p.settings.unlockAll,
});
