import { analyze, botMove } from './engine';

type Req = { id: number; type: 'analyze'; fen: string; depth: number } | { id: number; type: 'bot'; fen: string; rating: number };

self.onmessage = (e: MessageEvent<Req>) => {
  const r = e.data;
  try {
    const result = r.type === 'analyze' ? analyze(r.fen, r.depth, 120000) : botMove(r.fen, r.rating);
    (self as unknown as Worker).postMessage({ id: r.id, result });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: r.id, error: String(err) });
  }
};
