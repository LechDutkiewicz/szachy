import type { Scored } from './engine';

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, { ok: (v: unknown) => void; fail: (e: unknown) => void }>();

function w(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const p = pending.get(e.data.id);
      if (!p) return;
      pending.delete(e.data.id);
      if (e.data.error) p.fail(e.data.error);
      else p.ok(e.data.result);
    };
  }
  return worker;
}

function call<T>(msg: object): Promise<T> {
  const id = ++seq;
  return new Promise<T>((ok, fail) => {
    pending.set(id, { ok: ok as (v: unknown) => void, fail });
    w().postMessage({ ...msg, id });
  });
}

// cache analyses by fen+depth: the coach asks for the same position several times
const cache = new Map<string, Promise<Scored[]>>();
export function analyzeAsync(fen: string, depth = 2): Promise<Scored[]> {
  const k = depth + '|' + fen;
  let p = cache.get(k);
  if (!p) {
    p = call<Scored[]>({ type: 'analyze', fen, depth });
    cache.set(k, p);
    if (cache.size > 200) cache.delete(cache.keys().next().value!);
  }
  return p;
}
export const botMoveAsync = (fen: string, rating: number) => call<string | null>({ type: 'bot', fen, rating });
