import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { Board } from './Board';
import type { Arrow, MarkKind } from '../data/types';
import { analyzeAsync, botMoveAsync } from '../lib/engineClient';
import { MATE, type Scored } from '../lib/engine';
import { botOf, nextBotRating, rankOf, updatedRating } from '../lib/level';
import { WEAK_LESSON, lessonTitle } from '../lib/progress';
import type { GameRecord, GameStats, Profile } from '../lib/storage';
import { sfx } from '../lib/sound';
import { pieceUrl, useLook } from '../lib/theme';
import { confetti } from '../lib/fx';
import { Medallion, Owl } from './Owl';

interface Props {
  user: Profile;
  update: (fn: (p: Profile) => Profile) => void;
  onExit: () => void;
  onLesson: (id: string) => void;
  onAgain: () => void;
}

type PT = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
const VALUE: Record<PT, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NAME: Record<PT, { nom: string; acc: string }> = {
  p: { nom: 'pionek', acc: 'pionka' },
  n: { nom: 'skoczek', acc: 'skoczka' },
  b: { nom: 'goniec', acc: 'gońca' },
  r: { nom: 'wieża', acc: 'wieżę' },
  q: { nom: 'hetman', acc: 'hetmana' },
  k: { nom: 'król', acc: 'króla' },
};
const GLYPH: Record<string, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };
const START_COUNT: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isMate = (s: number) => s > MATE - 100;
const emptyStats = (): GameStats => ({ blunders: 0, missedWins: 0, missedMates: 0, captures: 0 });

const OPENING_TIPS = ['Zacznij od centrum: e4 albo d4!', 'Wyprowadzaj skoczki i gońce.', 'Pamiętaj o roszadzie — schowaj króla!', 'Nie wychodź hetmanem za wcześnie.'];

/** pieces that can be won: attacked and undefended, or attacked by a cheaper piece */
function hanging(c: Chess): { sq: string; color: 'w' | 'b'; type: PT }[] {
  const out: { sq: string; color: 'w' | 'b'; type: PT }[] = [];
  for (const row of c.board())
    for (const p of row) {
      if (!p || p.type === 'k') continue;
      const opp = p.color === 'w' ? 'b' : 'w';
      const att = c.attackers(p.square, opp);
      if (!att.length) continue;
      const def = c.attackers(p.square, p.color);
      const minAtt = Math.min(...att.map((s) => (c.get(s)!.type === 'k' ? 100 : VALUE[c.get(s)!.type as PT])));
      if (!def.length || minAtt < VALUE[p.type as PT]) {
        // a lone king cannot take a defended piece
        if (def.length && minAtt === 100) continue;
        out.push({ sq: p.square, color: p.color, type: p.type as PT });
      }
    }
  return out;
}

function captured(c: Chess) {
  const left: Record<'w' | 'b', Record<string, number>> = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const row of c.board()) for (const p of row) if (p && p.type !== 'k') left[p.color][p.type]++;
  const lost = (col: 'w' | 'b') => Object.entries(START_COUNT).flatMap(([t, n]) => Array(Math.max(0, n - left[col][t])).fill(t) as string[]);
  const mat = (col: 'w' | 'b') => Object.entries(left[col]).reduce((s, [t, n]) => s + VALUE[t as PT] * n, 0);
  return { lostW: lost('w'), lostB: lost('b'), diff: mat('w') - mat('b') };
}

interface Result {
  result: GameRecord['result'];
  reason: string;
  before: number;
  after: number;
  rankUp: boolean;
  stats: GameStats;
  weakKey?: string;
}

export function PlayView({ user, update, onExit, onLesson, onAgain }: Props) {
  const saved = user.current;
  const look = useLook();
  const game = useRef(new Chess());
  const [phase, setPhase] = useState<'setup' | 'play' | 'over'>(saved ? 'play' : 'setup');
  const [color, setColor] = useState<'w' | 'b'>(saved?.color ?? 'w');
  const [botRating] = useState(saved?.bot ?? nextBotRating(user));
  const [fen, setFen] = useState(() => {
    if (saved) {
      try {
        game.current.loadPgn(saved.pgn);
      } catch {
        /* corrupted save: start fresh */
      }
    }
    return game.current.fen();
  });
  const [last, setLast] = useState<[string, string] | null>(() => {
    const h = game.current.history({ verbose: true });
    const m = h[h.length - 1];
    return m ? [m.from, m.to] : null;
  });
  const [thinking, setThinking] = useState(false);
  const [coach, setCoach] = useState<{ text: string; kind: 'tip' | 'warn' | 'good' | 'info' }>({ text: saved ? 'Wracamy do partii! Twój ruch.' : '', kind: 'info' });
  const [arrows, setArrows] = useState<Arrow[] | undefined>();
  const [warning, setWarning] = useState<{ uci: string; text: string; arrows: Arrow[] } | null>(null);
  const [hintsLeft, setHintsLeft] = useState(saved?.hintsLeft ?? 3);
  const [result, setResult] = useState<Result | null>(null);
  const [shake, setShake] = useState(0);
  const stats = useRef<GameStats>(saved?.stats ?? emptyStats());
  const alive = useRef(true);
  const helper = user.settings.helper;
  const glasses = user.settings.glasses;
  const bot = botOf(botRating);

  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );

  const chess = game.current;
  const myTurn = phase === 'play' && chess.turn() === color && !thinking && !chess.isGameOver();

  // prefetch the analysis of the current position while the player thinks
  useEffect(() => {
    if (myTurn) analyzeAsync(fen, 2).catch(() => {});
  }, [fen, myTurn]);

  // bot's turn (also after resuming a game, or when the player picked black)
  useEffect(() => {
    if (phase === 'play' && chess.turn() !== color && !chess.isGameOver() && !thinking) botTurn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, fen]);

  const persist = (hl = hintsLeft) => update((p) => ({ ...p, current: { pgn: chess.pgn(), color, bot: botRating, hintsLeft: hl, stats: { ...stats.current } } }));

  const sound = (m: { captured?: string; san: string }) => sfx(m.san.includes('+') || m.san.includes('#') ? 'check' : m.captured ? 'capture' : 'move');

  const finish = (forced?: GameRecord['result'], reason?: string) => {
    let res: GameRecord['result'];
    let why = reason ?? '';
    if (forced) res = forced;
    else if (chess.isCheckmate()) {
      res = chess.turn() === color ? 'loss' : 'win';
      why = res === 'win' ? 'Dałeś mata!' : 'Dostałeś mata.';
    } else {
      res = 'draw';
      why = chess.isStalemate() ? 'Pat — król nie ma ruchu, ale nie jest w szachu.' : chess.isThreefoldRepetition() ? 'Ta sama pozycja powtórzyła się 3 razy.' : chess.isInsufficientMaterial() ? 'Za mało figur, żeby dać mata.' : 'Remis.';
    }
    const before = user.rating;
    const after = updatedRating(user, botRating, res);
    const plies = chess.history().length;
    const weakAdd: Record<string, number> = {};
    if (stats.current.blunders) weakAdd.hang = stats.current.blunders;
    if (stats.current.missedWins) weakAdd.missWin = stats.current.missedWins;
    if (stats.current.missedMates) weakAdd.missMate = stats.current.missedMates;
    if (res === 'loss' && chess.isCheckmate() && plies <= 24) weakAdd.matedFast = 2;
    const weakKey = Object.entries(weakAdd).sort((a, b) => b[1] - a[1])[0]?.[0];
    const rec: GameRecord = {
      date: Date.now(),
      result: res,
      color,
      bot: botRating,
      ratingBefore: before,
      ratingAfter: after,
      moves: Math.ceil(plies / 2),
      blunders: stats.current.blunders,
      missed: stats.current.missedWins + stats.current.missedMates,
      pgn: chess.pgn(),
    };
    update((p) => {
      const weak = { ...p.weak };
      for (const [k, v] of Object.entries(weakAdd)) weak[k] = (weak[k] ?? 0) + v;
      // a clean game slowly "heals" the weak spots
      if (!stats.current.blunders) weak.hang = Math.max(0, (weak.hang ?? 0) - 1);
      if (!stats.current.missedWins) weak.missWin = Math.max(0, (weak.missWin ?? 0) - 1);
      if (!stats.current.missedMates) weak.missMate = Math.max(0, (weak.missMate ?? 0) - 1);
      return { ...p, rating: after, games: [...p.games, rec].slice(-60), current: undefined, weak };
    });
    setResult({ result: res, reason: why, before, after, rankUp: rankOf(after).index > rankOf(before).index, stats: { ...stats.current }, weakKey });
    setPhase('over');
    setTimeout(() => {
      sfx(res === 'win' ? 'win' : res === 'loss' ? 'lose' : 'good');
      if (res === 'win') {
        confetti({ count: 140 });
        setTimeout(() => confetti({ x: window.innerWidth * 0.2, y: window.innerHeight * 0.5, count: 60 }), 350);
        setTimeout(() => confetti({ x: window.innerWidth * 0.8, y: window.innerHeight * 0.5, count: 60 }), 600);
      }
    }, chess.isCheckmate() ? 900 : 300);
  };

  async function botTurn() {
    setThinking(true);
    const f = chess.fen();
    const [u] = await Promise.all([botMoveAsync(f, botRating), sleep(500 + Math.random() * 700)]);
    if (!alive.current || chess.fen() !== f) return;
    if (!u) return setThinking(false);
    const m = chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    sound(m);
    setFen(chess.fen());
    setLast([m.from, m.to]);
    setThinking(false);
    persist();
    if (chess.isGameOver()) return finish();
    afterBotCoach(m.captured ? (m.captured as PT) : undefined);
  }

  async function afterBotCoach(lostPiece?: PT) {
    const plies = chess.history().length;
    if (plies <= 6 && !lostPiece) {
      setCoach({ text: OPENING_TIPS[Math.floor(plies / 2) % OPENING_TIPS.length], kind: 'tip' });
      return;
    }
    if (!helper) {
      setCoach({ text: lostPiece ? `Przeciwnik zbił ci ${NAME[lostPiece].acc}.` : 'Twój ruch.', kind: 'info' });
      return;
    }
    const f = chess.fen();
    const an = await analyzeAsync(f, 2);
    if (!alive.current || chess.fen() !== f || !an.length) return;
    const best = an[0];
    if (isMate(best.score) && Math.ceil((MATE - best.score) / 2) <= 1) return setCoach({ text: 'Psst… możesz dać MATA! Poszukaj dobrze 👀', kind: 'good' });
    if (best.capture && best.score >= 200) return setCoach({ text: 'Psst… coś wisi! Może da się coś zbić za darmo? 👀', kind: 'good' });
    const mine = hanging(chess).filter((h) => h.color === color);
    if (mine.length) {
      const h = mine.sort((a, b) => VALUE[b.type] - VALUE[a.type])[0];
      return setCoach({ text: `Uwaga! Twój ${NAME[h.type].nom} na ${h.sq} jest atakowany. Uratuj go!`, kind: 'warn' });
    }
    if (chess.inCheck()) return setCoach({ text: 'Szach! Zbij, zasłoń albo uciekaj.', kind: 'warn' });
    setCoach({ text: lostPiece ? `Przeciwnik zbił ci ${NAME[lostPiece].acc}. Grajmy dalej!` : 'Twój ruch. Co atakuje przeciwnik?', kind: 'info' });
  }

  const onMove = async (u: string) => {
    if (!myTurn || warning) return;
    const before = chess.fen();
    let an: Scored[] = [];
    try {
      an = await analyzeAsync(before, 2);
    } catch {
      /* analysis unavailable: just play */
    }
    if (chess.fen() !== before) return;
    const mv = an.find((x) => x.uci === u) ?? an.find((x) => x.uci.slice(0, 4) === u.slice(0, 4));
    const best = an[0];
    if (helper && mv && best && best.score - mv.score >= 200 && mv.score <= 150) {
      const after = new Chess(before);
      after.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      const reply = (await analyzeAsync(after.fen(), 2))[0];
      let text = 'Hmm… po tym ruchu stracisz materiał. Na pewno?';
      const arr: Arrow[] = [[u.slice(0, 2), u.slice(2, 4), 'y']];
      if (reply) {
        arr.push([reply.uci.slice(0, 2), reply.uci.slice(2, 4), 'r']);
        if (isMate(reply.score)) text = 'Stop! Po tym ruchu przeciwnik może dać ci MATA!';
        else if (reply.capture) {
          const sq = reply.uci.slice(2, 4);
          const victim = (after.get(sq as Square)?.type ?? reply.capture) as PT;
          text = `Czekaj! Przeciwnik może zbić twojego ${NAME[victim].acc} na ${sq}.`;
        }
      }
      sfx('bad');
      setShake((s) => s + 1);
      setWarning({ uci: u, text, arrows: arr });
      return;
    }
    commit(u, an);
  };

  const commit = (u: string, an: Scored[]) => {
    const mv = an.find((x) => x.uci === u) ?? an.find((x) => x.uci.slice(0, 4) === u.slice(0, 4));
    const best = an[0];
    if (mv && best) {
      const drop = best.score - mv.score;
      if (isMate(best.score) && !isMate(mv.score)) stats.current.missedMates++;
      else if (drop >= 250 && mv.score <= 150) stats.current.blunders++;
      else if (best.capture && drop >= 250 && best.score >= 200) stats.current.missedWins++;
    }
    const m = chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    if (m.captured) {
      stats.current.captures++;
      setCoach({ text: `Super! Zbiłeś ${NAME[m.captured as PT].acc} (+${VALUE[m.captured as PT]}).`, kind: 'good' });
    }
    sound(m);
    setArrows(undefined);
    setWarning(null);
    setFen(chess.fen());
    setLast([m.from, m.to]);
    persist();
    if (chess.isGameOver()) finish();
  };

  const hint = async () => {
    if (!myTurn || hintsLeft <= 0) return;
    const an = await analyzeAsync(chess.fen(), 3);
    if (!an.length) return;
    const b = an[0];
    setArrows([[b.uci.slice(0, 2), b.uci.slice(2, 4), 'g']]);
    setCoach({ text: `Spróbuj tak: ${b.san}`, kind: 'tip' });
    const hl = hintsLeft - 1;
    setHintsLeft(hl);
    persist(hl);
  };

  const takeback = () => {
    if (!myTurn || chess.history().length < 2) return;
    chess.undo();
    chess.undo();
    const h = chess.history({ verbose: true });
    const m = h[h.length - 1];
    setLast(m ? [m.from, m.to] : null);
    setFen(chess.fen());
    setArrows(undefined);
    setCoach({ text: 'Cofnięte. Pomyśl jeszcze raz!', kind: 'info' });
    persist();
  };

  const marks = useMemo(() => {
    if (!glasses || phase !== 'play') return undefined;
    const out: Record<string, MarkKind> = {};
    for (const h of hanging(new Chess(fen))) out[h.sq] = h.color === color ? 'bad' : 'good';
    return out;
  }, [fen, glasses, phase, color]);

  const cap = captured(new Chess(fen));
  const myDiff = color === 'w' ? cap.diff : -cap.diff;

  if (phase === 'setup')
    return (
      <div className="play">
        <header className="topbar">
          <button className="btn ghost" onClick={onExit}>
            ← Mapa
          </button>
          <span className="title">Nowa partia</span>
        </header>
        <div className="setup">
          <div className="setup-box">
            <div className="pop"><Medallion icon={bot.icon} size={124} color="#4b6b33" /></div>
            <h2>{bot.name}</h2>
            <p className="muted">„{bot.say}”</p>
            <p>Wybierz kolor:</p>
            <div className="row-btns">
              {(['w', 'b'] as const).map((c) => (
                <button key={c} className={`color-pick${color === c ? ' on' : ''}`} onClick={() => setColor(c)}>
                  <img src={pieceUrl(look.pieces, c + 'K')} alt="" />
                  {c === 'w' ? 'Białe' : 'Czarne'}
                </button>
              ))}
              <button className="color-pick" onClick={() => setColor(Math.random() < 0.5 ? 'w' : 'b')}>
                🎲 Losuj
              </button>
            </div>
            <div className="toggles">
              <label className="switch-row">
                <input type="checkbox" checked={helper} onChange={(e) => update((p) => ({ ...p, settings: { ...p.settings, helper: e.target.checked } }))} />
                <span>
                  <b>Pomocnik</b> — ostrzeże przed błędem
                </span>
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={glasses} onChange={(e) => update((p) => ({ ...p, settings: { ...p.settings, glasses: e.target.checked } }))} />
                <span>
                  <b>Okulary 👓</b> — pokażą wiszące figury
                </span>
              </label>
            </div>
            <button
              className="btn primary big glow"
              onClick={() => {
                game.current = new Chess();
                stats.current = emptyStats();
                setFen(game.current.fen());
                setLast(null);
                setCoach({ text: color === 'w' ? 'Zaczynasz! ' + OPENING_TIPS[0] : `${bot.name} zaczyna. Powodzenia!`, kind: 'tip' });
                setPhase('play');
              }}
            >
              Graj! ▶
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="play">
      <header className="topbar">
        <button className="btn ghost" onClick={onExit} title="Partia zostanie zapisana">
          ← Mapa
        </button>
        <span className="title">Partia</span>
        <span className="spacer" />
        <span className="pill">{user.settings.helper ? '🛟 Pomocnik' : ''}</span>
        <button
          className={`icon-btn${glasses ? ' on' : ''}`}
          title="Okulary — pokazują wiszące figury"
          onClick={() => update((p) => ({ ...p, settings: { ...p.settings, glasses: !p.settings.glasses } }))}
        >
          👓
        </button>
      </header>
      <div className="stage">
        <div className="board-wrap">
          <div className="player-strip top">
            <Medallion icon={bot.icon} size={40} color="#4b6b33" active={!myTurn && phase === 'play'} thinking={thinking} />
            <div className="strip-name">
              <b>{bot.name}</b>
              {thinking ? (
                <span className="thinking">
                  myśli<span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              ) : (
                <span className="muted small">ranking {botRating}</span>
              )}
            </div>
            <span className="spacer" />
            <span className="caps">{(color === 'w' ? cap.lostW : cap.lostB).map((t, i) => <span key={i}>{GLYPH[t]}</span>)}</span>
            {myDiff < 0 && <span className="adv">+{-myDiff}</span>}
          </div>
          <Board
            fen={fen}
            orientation={color}
            movable={myTurn && !warning ? color : null}
            onMove={onMove}
            lastMove={last}
            arrows={warning ? warning.arrows : arrows}
            marks={marks}
            shake={shake}
          />
          <div className="player-strip">
            <Medallion icon={user.avatar} size={40} color={user.color} active={myTurn} />
            <div className="strip-name">
              <b>{user.name}</b>
              <span className="muted small">{myTurn ? 'twój ruch' : `ranking ${user.rating}`}</span>
            </div>
            <span className="spacer" />
            <span className="caps">{(color === 'w' ? cap.lostB : cap.lostW).map((t, i) => <span key={i}>{GLYPH[t]}</span>)}</span>
            {myDiff > 0 && <span className="adv">+{myDiff}</span>}
          </div>
        </div>
        <div className="panel">
          <div className="coach">
            <Owl mood={warning || coach.kind === 'warn' ? 'warn' : thinking ? 'think' : coach.kind === 'good' ? 'happy' : 'idle'} size={70} />
            <div className={`bubble ${warning ? 'warn' : coach.kind}`} key={warning?.text ?? coach.text}>
              <Typewriter text={warning ? warning.text : coach.text || (myTurn ? 'Twój ruch!' : '…')} />
            </div>
          </div>
          {warning && (
            <div className="row-btns left">
              <button
                className="btn primary big"
                onClick={() => {
                  setWarning(null);
                  setCoach({ text: 'Dobrze! Poszukaj lepszego ruchu.', kind: 'tip' });
                }}
              >
                ↩ Zmienię ruch
              </button>
              <button className="btn" onClick={async () => commit(warning.uci, await analyzeAsync(fen, 2))}>
                Zagram tak
              </button>
            </div>
          )}
          {!warning && phase === 'play' && (
            <div className="game-btns">
              <button className="btn" onClick={hint} disabled={!myTurn || hintsLeft <= 0}>
                💡 Podpowiedź ({hintsLeft})
              </button>
              {helper && (
                <button className="btn" onClick={takeback} disabled={!myTurn || chess.history().length < 2}>
                  ↶ Cofnij
                </button>
              )}
              <button
                className="btn ghost"
                onClick={() => {
                  if (confirm('Na pewno chcesz się poddać?')) finish('loss', 'Poddałeś partię.');
                }}
              >
                🏳 Poddaj się
              </button>
            </div>
          )}
          {glasses && phase === 'play' && (
            <p className="small muted legend">
              <span className="lg bad" /> twoja figura w niebezpieczeństwie &nbsp; <span className="lg good" /> figura przeciwnika do zbicia
            </p>
          )}
          <MoveList chess={chess} fen={fen} />
        </div>
      </div>
      {result && (
        <div className="modal">
          <div className="modal-box result-box">
            <div className="big-emoji pop">{result.result === 'win' ? '🏆' : result.result === 'draw' ? '🤝' : '💪'}</div>
            <h2>{result.result === 'win' ? 'Wygrałeś!' : result.result === 'draw' ? 'Remis!' : 'Tym razem przegrana'}</h2>
            <p className="muted">{result.reason}</p>
            <div className="rating-change">
              Ranking: {result.before} → <b><CountUp from={result.before} to={result.after} /></b>{' '}
              <span className={result.after >= result.before ? 'pos' : 'neg'}>
                ({result.after >= result.before ? '+' : ''}
                {result.after - result.before})
              </span>
            </div>
            {result.rankUp && (
              <div className="rank-up pop">
                🎉 Nowa ranga: {rankOf(result.after).icon} <b>{rankOf(result.after).name}</b>!
              </div>
            )}
            <div className="summary">
              <h4>
                <Owl size={34} mood={result.result === 'loss' ? 'think' : 'happy'} /> Trener podsumowuje:
              </h4>
              <ul>
                <li>Zbite figury: {result.stats.captures}</li>
                <li>{result.stats.blunders ? `Figury oddane za darmo: ${result.stats.blunders}` : 'Ani razu nie oddałeś figury za darmo! 👏'}</li>
                {result.stats.missedWins > 0 && <li>Przegapione darmowe bicia: {result.stats.missedWins}</li>}
                {result.stats.missedMates > 0 && <li>Przegapione maty: {result.stats.missedMates}</li>}
              </ul>
              {result.weakKey && WEAK_LESSON[result.weakKey] && (
                <button className="btn coach-rec" onClick={() => onLesson(WEAK_LESSON[result.weakKey!].lesson)}>
                  Poćwicz: {lessonTitle(WEAK_LESSON[result.weakKey].lesson)} →
                </button>
              )}
              {result.result === 'loss' && <p className="small muted">Komputer dopasuje się do ciebie — następny przeciwnik będzie trochę łatwiejszy.</p>}
              {result.result === 'win' && <p className="small muted">Następny przeciwnik będzie trochę silniejszy!</p>}
            </div>
            <div className="row-btns">
              <button className="btn" onClick={onExit}>
                Mapa
              </button>
              <button
                className="btn primary big"
                onClick={onAgain}
              >
                Zagraj jeszcze raz ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MoveList({ chess, fen }: { chess: Chess; fen: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const h = chess.history();
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [fen]);
  const rows = [];
  for (let i = 0; i < h.length; i += 2)
    rows.push(
      <div key={i} className="mv-row">
        <span className="mv-n">{i / 2 + 1}.</span>
        <span>{h[i]}</span>
        <span>{h[i + 1] ?? ''}</span>
      </div>,
    );
  return (
    <div className="movelist" ref={ref}>
      {rows}
    </div>
  );
}

/** reveals the coach's text letter by letter */
function Typewriter({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const t = setInterval(() => setN((k) => (k >= text.length ? (clearInterval(t), k) : k + 2)), 18);
    return () => clearInterval(t);
  }, [text]);
  return (
    <>
      {text.slice(0, n)}
      <span className="tw-rest">{text.slice(n)}</span>
    </>
  );
}

function CountUp({ from, to }: { from: number; to: number }) {
  const [v, setV] = useState(from);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setV(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [from, to]);
  return <>{v}</>;
}
