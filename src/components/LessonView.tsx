import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from './Board';
import { Stars } from './Home';
import { LESSONS, lessonById } from '../data/lessons';
import type { Arrow, DrillExercise, Exercise, MarkKind, MoveExercise, Slide, TapExercise } from '../data/types';
import type { Profile } from '../lib/storage';
import { analyzeAsync, botMoveAsync } from '../lib/engineClient';
import { sfx } from '../lib/sound';
import { burstAt, confetti } from '../lib/fx';
import { Owl } from './Owl';

interface Props {
  user: Profile;
  update: (fn: (p: Profile) => Profile) => void;
  lessonId: string;
  onExit: () => void;
  onOpen: (id: string) => void;
}

const turnOf = (fen: string) => (fen.split(' ')[1] === 'b' ? 'b' : 'w') as 'w' | 'b';
const toArr = (x: string | string[]) => (Array.isArray(x) ? x : [x]);
const play = (c: Chess, u: string) => {
  try {
    return c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  } catch {
    return null;
  }
};
const moveSound = (m: { captured?: string; san: string } | null) => sfx(!m ? 'move' : m.san.includes('+') || m.san.includes('#') ? 'check' : m.captured ? 'capture' : 'move');

export function LessonView({ user, update, lessonId, onExit, onOpen }: Props) {
  const lesson = lessonById(lessonId)!;
  const nSlides = lesson.slides.length;
  const total = nSlides + lesson.exercises.length;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState({ mistakes: 0, hints: 0 });
  const [finished, setFinished] = useState<number | null>(null);
  const [showParent, setShowParent] = useState(false);

  const next = () => {
    if (idx + 1 < total) setIdx(idx + 1);
    else finish();
  };
  const finish = () => {
    const pts = score.mistakes + score.hints * 0.5;
    const stars = pts <= 1 ? 3 : pts <= 4 ? 2 : 1;
    setFinished(stars);
    sfx('star');
    setTimeout(() => confetti({ count: 60 + stars * 40 }), 150);
    update((p) => ({ ...p, lessons: { ...p.lessons, [lesson.id]: { done: true, stars: Math.max(stars, p.lessons[lesson.id]?.stars ?? 0) } } }));
  };
  const li = LESSONS.findIndex((l) => l.id === lesson.id);
  const nextLesson = LESSONS[li + 1];

  return (
    <div className="lesson">
      <header className="topbar">
        <button className="btn ghost" onClick={onExit}>
          ← Mapa
        </button>
        <span className="title">
          {lesson.icon} {lesson.title}
        </span>
        <span className="spacer" />
        <div className="dots">
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} className={`dot${i < nSlides ? ' theory' : ''}${i < idx || finished ? ' done' : ''}${i === idx && !finished ? ' cur' : ''}`} />
          ))}
        </div>
        <button className="icon-btn" title="Dla rodzica" onClick={() => setShowParent((s) => !s)}>
          👨‍👦
        </button>
      </header>
      {showParent && (
        <div className="parent-note" onClick={() => setShowParent(false)}>
          <b>Dla rodzica:</b> {lesson.parent}
        </div>
      )}
      {finished !== null ? (
        <div className="finish">
          <div className="finish-box">
            <div className="finish-owl pop">
              <Owl mood="happy" size={130} />
            </div>
            <h2>Lekcja ukończona!</h2>
            <Stars n={finished} size={44} />
            <p className="muted">
              {finished === 3 ? 'Perfekcyjnie! Jesteś mistrzem tej lekcji.' : finished === 2 ? 'Bardzo dobrze! Spróbuj kiedyś zdobyć 3 gwiazdki.' : 'Udało się! Powtórz lekcję, żeby zdobyć więcej gwiazdek.'}
            </p>
            <div className="row-btns">
              <button className="btn" onClick={onExit}>
                Mapa
              </button>
              {nextLesson && (
                <button className="btn primary big" onClick={() => onOpen(nextLesson.id)}>
                  Następna lekcja: {nextLesson.icon} {nextLesson.title} →
                </button>
              )}
            </div>
          </div>
        </div>
      ) : idx < nSlides ? (
        <SlidePlayer key={idx} slide={lesson.slides[idx]} onNext={next} last={idx === nSlides - 1} />
      ) : (
        <ExerciseRunner
          key={idx}
          ex={lesson.exercises[idx - nSlides]}
          num={idx - nSlides + 1}
          count={lesson.exercises.length}
          onScore={(m, h) => setScore((s) => ({ mistakes: s.mistakes + m, hints: s.hints + h }))}
          onNext={next}
          user={user}
        />
      )}
    </div>
  );
}

// ------------------------------------------------------------------ theory

interface FrameState {
  fen: string;
  lastMove: [string, string] | null;
  arrows?: Arrow[];
  marks?: Record<string, MarkKind>;
  area?: string;
  badges?: Record<string, string>;
  say?: string;
  ms: number;
  sound?: { captured?: string; san: string };
}

function buildFrames(s: Slide): FrameState[] {
  const out: FrameState[] = [{ fen: s.fen, lastMove: null, ms: 900 }];
  let fen = s.fen;
  let say: string | undefined;
  for (const f of s.frames ?? []) {
    let lastMove: [string, string] | null = null;
    let sound: FrameState['sound'];
    if (f.fen) fen = f.fen;
    if (f.move) {
      const c = new Chess(fen);
      const m = play(c, f.move);
      if (m) {
        fen = c.fen();
        lastMove = [m.from, m.to];
        sound = { captured: m.captured, san: m.san };
      }
    }
    if (f.say) say = f.say;
    out.push({ fen, lastMove, arrows: f.arrows, marks: f.marks, area: f.area, badges: f.badges, say, ms: f.ms ?? 1300, sound });
  }
  return out;
}

function SlidePlayer({ slide, onNext, last }: { slide: Slide; onNext: () => void; last: boolean }) {
  const frames = useMemo(() => buildFrames(slide), [slide]);
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const playing = i < frames.length - 1;
  useEffect(() => {
    if (i >= frames.length - 1) return;
    const t = setTimeout(() => {
      const nf = frames[i + 1];
      if (nf.sound) moveSound(nf.sound);
      setI(i + 1);
    }, frames[i].ms);
    return () => clearTimeout(t);
  }, [i, frames, run]);
  const f = frames[i];
  return (
    <div className="stage">
      <div className="board-wrap">
        <Board fen={f.fen} orientation="w" lastMove={f.lastMove} arrows={f.arrows} marks={f.marks} area={f.area} badges={f.badges} />
      </div>
      <div className="panel">
        <div className="tag theory">📖 Teoria</div>
        <h2>{slide.title}</h2>
        <p className="lead">{slide.text}</p>
        <div className="say-row">
          <Owl size={54} mood={f.say ? 'happy' : 'idle'} />
          <div className={`say${f.say ? ' on' : ''}`} key={f.say}>
            {f.say ?? 'Patrz uważnie na szachownicę…'}
          </div>
        </div>
        <div className="row-btns left">
          <button
            className="btn"
            onClick={() => {
              setI(0);
              setRun((r) => r + 1);
            }}
            disabled={playing && i < 1}
          >
            ⟲ Pokaż jeszcze raz
          </button>
          <button className={`btn primary big${playing ? '' : ' glow'}`} onClick={onNext}>
            {last ? 'Do zadań! →' : 'Dalej →'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ exercises

interface RunnerProps {
  ex: Exercise;
  num: number;
  count: number;
  onScore: (mistakes: number, hints: number) => void;
  onNext: () => void;
  user: Profile;
}

function ExerciseRunner(p: RunnerProps) {
  if (p.ex.kind === 'tap') return <TapRunner {...p} ex={p.ex} />;
  if (p.ex.kind === 'drill') return <DrillRunner {...p} ex={p.ex} />;
  return <MoveRunner {...p} ex={p.ex} />;
}

type Feedback = { type: 'ok' | 'bad' | 'info'; text: string } | null;

function ExercisePanel({
  num,
  count,
  task,
  feedback,
  solved,
  hint,
  onHint,
  onNext,
  extra,
  turn,
}: {
  num: number;
  count: number;
  task: string;
  feedback: Feedback;
  solved: boolean;
  hint?: string;
  onHint?: () => void;
  onNext: () => void;
  extra?: React.ReactNode;
  turn?: 'w' | 'b';
}) {
  return (
    <div className="panel">
      <div className="tag task">
        🧩 Zadanie {num} z {count}
        {turn && <span className={`turn-chip ${turn}`}>{turn === 'w' ? 'grasz białymi' : 'grasz czarnymi'}</span>}
      </div>
      <h2 className="task-text">{task}</h2>
      {feedback && (
        <div className={`feedback-row ${feedback.type}`}>
          <Owl size={50} mood={feedback.type === 'ok' ? 'happy' : feedback.type === 'bad' ? 'warn' : 'idle'} />
          <div className={`feedback ${feedback.type}`} key={feedback.text}>
            {feedback.text}
          </div>
        </div>
      )}
      {hint && !solved && <div className="hint-box">💡 {hint}</div>}
      {extra}
      <div className="row-btns left">
        {!solved && onHint && (
          <button className="btn" onClick={onHint}>
            💡 Podpowiedź
          </button>
        )}
        {solved && (
          <button className="btn primary big glow" onClick={onNext}>
            Dalej →
          </button>
        )}
      </div>
    </div>
  );
}

function MoveRunner({ ex, num, count, onScore, onNext }: RunnerProps & { ex: MoveExercise }) {
  const [fen, setFen] = useState(ex.fen);
  const [step, setStep] = useState(0);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [fb, setFb] = useState<Feedback>(null);
  const [solved, setSolved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState<string | undefined>();
  const [marks, setMarks] = useState<Record<string, MarkKind> | undefined>();
  const [arrows, setArrows] = useState<Arrow[] | undefined>();
  const [shake, setShake] = useState(0);
  const hintsUsed = useRef(0);
  const me = turnOf(ex.fen);
  const lastUserStep = ex.solution.length - 1 - ((ex.solution.length - 1) % 2);

  const showHint = (level: number) => {
    const first = toArr(ex.solution[step])[0];
    setHint(ex.hint ?? 'Pomyśl, która figura może to zrobić.');
    setMarks({ [first.slice(0, 2)]: 'pulse' });
    if (level >= 2) setArrows([[first.slice(0, 2), first.slice(2, 4), 'g']]);
  };

  const onMove = (u: string) => {
    if (busy || solved) return;
    const c = new Chess(fen);
    const m = play(c, u);
    if (!m) return;
    const opts = toArr(ex.solution[step]);
    const isLast = step >= lastUserStep;
    const ok = opts.includes(u) || opts.includes(u.slice(0, 4)) || (!!ex.anyMate && isLast && c.isCheckmate());
    moveSound(m);
    setFen(c.fen());
    setLast([m.from, m.to]);
    setArrows(undefined);
    setMarks(undefined);
    if (ok) {
      if (isLast) {
        setSolved(true);
        setFb({ type: 'ok', text: (c.isCheckmate() ? 'MAT! ' : 'Brawo! ') + (ex.why ?? '') });
        setTimeout(() => {
          sfx('good');
          burstAt(document.querySelector('.board .sq.to'), c.isCheckmate() ? 50 : 30);
        }, 280);
        onScore(mistakes, hintsUsed.current);
        return;
      }
      setBusy(true);
      setFb({ type: 'info', text: 'Dobrze! Przeciwnik odpowiada…' });
      const reply = async () => {
        const planned = ex.solution[step + 1] as string;
        let rm = play(c, planned);
        if (!rm) {
          const best = (await analyzeAsync(c.fen(), 2))[0];
          rm = best ? play(c, best.uci) : null;
        }
        moveSound(rm);
        setFen(c.fen());
        if (rm) setLast([rm.from, rm.to]);
        setStep(step + 2);
        setBusy(false);
        setFb({ type: 'info', text: 'Twój ruch — dokończ!' });
        setHint(undefined);
      };
      setTimeout(reply, 700);
      return;
    }
    // wrong: show it for a moment, then take it back
    setBusy(true);
    const n = mistakes + 1;
    setMistakes(n);
    let text = 'Nie tym razem. Spróbuj jeszcze raz!';
    if (ex.anyMate && c.isCheck()) text = 'To szach, ale nie mat — król może się uratować. Szukaj dalej!';
    else if (ex.anyMate) text = 'To nie jest mat. Szukaj szacha, po którym król nie ma ucieczki!';
    setFb({ type: 'bad', text });
    setTimeout(() => {
      sfx('bad');
      setShake((s) => s + 1);
      setFen(fen);
      setLast(null);
      setBusy(false);
      if (n >= 2) showHint(n >= 3 ? 2 : 1);
    }, 650);
  };

  return (
    <div className="stage">
      <div className="board-wrap">
        <Board fen={fen} orientation={me} movable={busy || solved ? null : me} onMove={onMove} lastMove={last} marks={marks} arrows={arrows} shake={shake} />
      </div>
      <ExercisePanel
        num={num}
        count={count}
        task={ex.task}
        feedback={fb}
        solved={solved}
        hint={hint}
        turn={me}
        onHint={() => {
          hintsUsed.current++;
          showHint(hint ? 2 : 1);
        }}
        onNext={onNext}
      />
    </div>
  );
}

function TapRunner({ ex, num, count, onScore, onNext }: RunnerProps & { ex: TapExercise }) {
  const [found, setFound] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [fb, setFb] = useState<Feedback>(null);
  const [solved, setSolved] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState<string | undefined>();
  const [shake, setShake] = useState(0);
  const hints = useRef(0);

  const onTap = (sq: string) => {
    if (solved || found.includes(sq)) return;
    if (ex.answer.includes(sq)) {
      const f = [...found, sq];
      setFound(f);
      if (!ex.all || f.length === ex.answer.length) {
        setSolved(true);
        sfx('good');
        setTimeout(() => burstAt(document.querySelector('.board .mark.good'), 30), 50);
        setFb({ type: 'ok', text: 'Brawo! ' + (ex.why ?? '') });
        onScore(mistakes, hints.current);
      } else {
        sfx('click');
        setFb({ type: 'info', text: `Dobrze! Jeszcze ${ex.answer.length - f.length}…` });
      }
    } else {
      sfx('bad');
      setWrong(sq);
      setShake((s) => s + 1);
      setMistakes((m) => m + 1);
      setFb({ type: 'bad', text: 'To nie to pole. Spróbuj jeszcze raz!' });
      if (mistakes >= 1) setHint(ex.hint);
      setTimeout(() => setWrong(null), 600);
    }
  };
  const marks: Record<string, MarkKind> = {};
  found.forEach((s) => (marks[s] = 'good'));
  if (wrong) marks[wrong] = 'bad';
  if (solved) ex.answer.forEach((s) => (marks[s] = 'good'));
  return (
    <div className="stage">
      <div className="board-wrap tap">
        <Board fen={ex.fen} orientation={turnOf(ex.fen)} onTap={onTap} marks={marks} shake={shake} />
      </div>
      <ExercisePanel
        num={num}
        count={count}
        task={ex.task}
        feedback={fb}
        solved={solved}
        hint={hint}
        onHint={() => {
          hints.current++;
          setHint(ex.hint ?? 'Przyjrzyj się dokładnie, co atakuje każda figura.');
        }}
        onNext={onNext}
        extra={<p className="small muted">👆 Kliknij pole na szachownicy.</p>}
      />
    </div>
  );
}

function DrillRunner({ ex, num, count, onScore, onNext }: RunnerProps & { ex: DrillExercise }) {
  const me = turnOf(ex.fen);
  const [fen, setFen] = useState(ex.fen);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState<'play' | 'won' | 'lost'>('play');
  const [fb, setFb] = useState<Feedback>({ type: 'info', text: `Masz ${ex.maxMoves} ruchów. Powodzenia!` });
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const [arrows, setArrows] = useState<Arrow[] | undefined>();
  const [hint, setHint] = useState<string | undefined>();
  const hints = useRef(0);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );

  const lose = (text: string) => {
    setStatus('lost');
    setFb({ type: 'bad', text });
    sfx('bad');
  };

  const onMove = async (u: string) => {
    if (busy || status !== 'play') return;
    const c = new Chess(fen);
    const m = play(c, u);
    if (!m) return;
    moveSound(m);
    setArrows(undefined);
    setFen(c.fen());
    setLast([m.from, m.to]);
    const n = moves + 1;
    setMoves(n);
    if ((ex.goal === 'promote' && m.promotion) || c.isCheckmate()) {
      if (c.isStalemate()) return lose('Pat! To remis. Zostaw królowi przeciwnika wolne pole.');
      setStatus('won');
      setFb({ type: 'ok', text: ex.goal === 'mate' ? `MAT w ${n} ruchach! Świetnie!` : 'Nowy hetman! Udało się!' });
      setTimeout(() => {
        sfx('win');
        confetti({ count: 90 });
      }, 300);
      onScore(tries, hints.current);
      return;
    }
    if (c.isStalemate()) return lose('Pat! Czarny król nie ma ruchu, ale nie jest w szachu — to remis. Spróbuj jeszcze raz!');
    if (c.isDraw()) return lose('Remis — za mało figur do mata. Spróbuj jeszcze raz!');
    if (n >= ex.maxMoves) return lose('Skończyły się ruchy. Spróbuj jeszcze raz — szybciej!');
    setBusy(true);
    setFb({ type: 'info', text: `Ruch ${n} z ${ex.maxMoves}. Przeciwnik myśli…` });
    const [reply] = await Promise.all([botMoveAsync(c.fen(), ex.bot), new Promise((r) => setTimeout(r, 450))]);
    if (!alive.current) return;
    const rm = reply ? play(c, reply) : null;
    moveSound(rm);
    setFen(c.fen());
    if (rm) setLast([rm.from, rm.to]);
    setBusy(false);
    if (ex.goal === 'promote' && !c.board().flat().some((p) => p && p.type === 'p' && p.color === me)) return lose('Przeciwnik zbił pionka. Spróbuj jeszcze raz!');
    if (c.isGameOver()) return lose('Remis. Spróbuj jeszcze raz!');
    setFb({ type: 'info', text: `Twój ruch (${n + 1} z ${ex.maxMoves}).` });
  };

  const retry = () => {
    setFen(ex.fen);
    setLast(null);
    setMoves(0);
    setStatus('play');
    setTries((t) => t + 1);
    setArrows(undefined);
    setFb({ type: 'info', text: `Jeszcze raz! Masz ${ex.maxMoves} ruchów.` });
  };

  return (
    <div className="stage">
      <div className="board-wrap">
        <Board fen={fen} orientation={me} movable={busy || status !== 'play' ? null : me} onMove={onMove} lastMove={last} arrows={arrows} />
      </div>
      <ExercisePanel
        num={num}
        count={count}
        task={ex.task}
        feedback={fb}
        solved={status === 'won'}
        hint={hint}
        turn={me}
        onHint={
          status === 'play'
            ? async () => {
                hints.current++;
                setHint(ex.hint);
                const best = (await analyzeAsync(fen, 3))[0];
                if (best) setArrows([[best.uci.slice(0, 2), best.uci.slice(2, 4), 'g']]);
              }
            : undefined
        }
        onNext={onNext}
        extra={
          status === 'lost' && (
            <div className="row-btns left">
              <button className="btn primary big" onClick={retry}>
                ⟲ Spróbuj jeszcze raz
              </button>
            </div>
          )
        }
      />
    </div>
  );
}
