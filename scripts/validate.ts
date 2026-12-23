// Checks every lesson: slide animations are legal, exercise solutions are legal and correct,
// and reports alternative moves the engine considers equally good (so the accepted lists stay fair).
import { Chess } from 'chess.js';
import { LESSONS } from '../src/data/lessons';
import { analyze, MATE } from '../src/lib/engine';
import { botMove } from '../src/lib/engine';

let errors = 0;
let warns = 0;
const err = (m: string) => {
  errors++;
  console.log('  ✗ ' + m);
};
const warn = (m: string) => {
  warns++;
  console.log('  ! ' + m);
};
const play = (c: Chess, u: string) => {
  try {
    c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    return true;
  } catch {
    return false;
  }
};
const verbose = process.argv.includes('-v');

for (const l of LESSONS) {
  console.log(`• ${l.id}`);
  l.slides.forEach((s, si) => {
    let c: Chess | null = null;
    const load = (fen: string) => {
      try {
        c = new Chess(fen);
      } catch {
        c = null;
      }
    };
    load(s.fen);
    (s.frames ?? []).forEach((f, fi) => {
      if (f.fen) load(f.fen);
      if (f.move) {
        if (!c) return err(`slide ${si} frame ${fi}: move ${f.move} on an invalid position`);
        if (!play(c, f.move)) err(`slide ${si} frame ${fi}: illegal move ${f.move} in ${(c as Chess).fen()}`);
      }
    });
  });

  l.exercises.forEach((e, ei) => {
    const tag = `ex ${ei + 1} (${e.kind})`;
    let c: Chess;
    try {
      c = new Chess(e.fen);
    } catch (x) {
      return err(`${tag}: bad FEN ${e.fen}: ${(x as Error).message}`);
    }
    if (e.kind === 'tap') {
      for (const s of e.answer) if (!c.get(s as never)) err(`${tag}: no piece on ${s}`);
      return;
    }
    if (e.kind === 'drill') {
      if (c.isGameOver()) err(`${tag}: drill position is already over`);
      // simulate: a strong "player" (bot at 2400) vs the defending bot, to confirm the goal is reachable
      const sim = new Chess(e.fen);
      const me = sim.turn();
      let ok = false;
      for (let i = 0; i < e.maxMoves * 2 + 2 && !sim.isGameOver(); i++) {
        const u = botMove(sim.fen(), sim.turn() === me ? 2400 : e.bot)!;
        const m = sim.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        if (e.goal === 'promote' && m.promotion && m.color === me) {
          ok = true;
          break;
        }
      }
      if (e.goal === 'mate' && sim.isCheckmate() && sim.turn() !== me) ok = true;
      if (!ok) warn(`${tag}: engine could not reach the goal "${e.goal}" in ${e.maxMoves} moves (only a hint for difficulty)`);
      return;
    }
    // move exercise
    const steps = e.solution;
    const userSteps = Math.ceil(steps.length / 2);
    const first = Array.isArray(steps[0]) ? steps[0] : [steps[0]];
    // legality of the main line
    const line = new Chess(e.fen);
    for (let i = 0; i < steps.length; i++) {
      const opts = Array.isArray(steps[i]) ? (steps[i] as string[]) : [steps[i] as string];
      for (const o of opts) {
        const t = new Chess(line.fen());
        if (!play(t, o)) err(`${tag}: step ${i} move ${o} illegal in ${line.fen()}`);
      }
      play(line, opts[0]);
    }
    if (e.anyMate) {
      // last player step must be mate
      if (!line.isCheckmate()) err(`${tag}: main line does not end in mate (${line.fen()})`);
      if (userSteps === 1) {
        const mates = c.moves({ verbose: true }).filter((m) => m.san.endsWith('#')).map((m) => m.from + m.to + (m.promotion ?? ''));
        for (const o of first) if (!mates.includes(o)) err(`${tag}: ${o} is not mate`);
        if (verbose) console.log(`    mates: ${mates.join(' ')}`);
      } else {
        const res = analyze(e.fen, userSteps * 2 - 1, 400000);
        const mating = res.filter((r) => r.score >= MATE - (userSteps * 2 - 1)).map((r) => r.uci);
        for (const o of first) if (!mating.includes(o)) err(`${tag}: ${o} does not force mate in ${userSteps}`);
        const extra = mating.filter((m) => !first.includes(m));
        if (extra.length) warn(`${tag}: other moves also mate in ${userSteps}: ${extra.join(' ')}`);
      }
      return;
    }
    // material / positional single-step exercises: compare with the engine
    const res = analyze(e.fen, 3, 300000);
    const best = res[0].score;
    const acc = res.filter((r) => first.includes(r.uci));
    const minAcc = Math.min(...acc.map((r) => r.score));
    for (const r of acc) if (r.score < best - 150) warn(`${tag}: accepted ${r.san} scores ${r.score} vs best ${res[0].san} ${best}`);
    const missing = res.filter((r) => !first.includes(r.uci) && r.score >= Math.max(minAcc, best - 60));
    if (missing.length) warn(`${tag}: not accepted but as good: ${missing.map((r) => `${r.san}(${r.uci}) ${r.score}`).join(', ')}`);
    if (verbose) console.log(`    top: ${res.slice(0, 6).map((r) => `${r.san} ${r.score}`).join(', ')} | accepted: ${acc.map((r) => `${r.san} ${r.score}`).join(', ')}`);
  });
}
console.log(`\n${errors} errors, ${warns} warnings`);
process.exit(errors ? 1 : 0);
