import { useState } from 'react';
import { PatternLock } from './PatternLock';
import { pieceUrl } from '../lib/theme';
import { hashPattern, listProfiles, lastProfileId, newProfile, saveProfile, setLast, type Profile } from '../lib/storage';

const AVATARS = ['🦁', '🐯', '🐼', '🦊', '🐸', '🐵', '🦄', '🐲', '🚀', '⚽', '🤖', '🧙'];
const COLORS = ['#e05252', '#f2a541', '#f2c14e', '#6fd06f', '#4c9be8', '#b07cf2', '#e86fb3', '#4fc3c3'];
const LEVELS = [
  { label: 'Znam tylko zasady', sub: 'zaczynamy od podstaw', rating: 350 },
  { label: 'Trochę już gram', sub: 'czasem wygrywam', rating: 550 },
  { label: 'Gram całkiem dobrze', sub: 'znam maty i widełki', rating: 800 },
];

type Step = 'pick' | 'name' | 'level' | 'pattern' | 'reset';

export function Login({ onLogin }: { onLogin: (p: Profile) => void }) {
  const [profiles, setProfiles] = useState<Profile[]>(() => listProfiles());
  const [step, setStep] = useState<Step>(() => (listProfiles().length ? 'pick' : 'name'));
  const [sel, setSel] = useState<Profile | null>(() => {
    const id = lastProfileId();
    return listProfiles().find((p) => p.id === id) ?? (listProfiles().length === 1 ? listProfiles()[0] : null);
  });
  const [name, setName] = useState(profiles.length ? '' : 'Janek');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [color, setColor] = useState(COLORS[4]);
  const [rating, setRating] = useState(350);
  const [first, setFirst] = useState<number[] | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState(false);
  const [ok, setOk] = useState(false);
  const [fails, setFails] = useState(0);
  const [gate, setGate] = useState<{ a: number; b: number; answer: string } | null>(null);

  const login = async (p: number[]) => {
    if (!sel) return;
    setErr(false);
    const h = await hashPattern(sel.id, p);
    if (h === sel.pattern) {
      setOk(true);
      setMsg(`Cześć, ${sel.name}! 👋`);
      setLast(sel.id);
      setTimeout(() => onLogin(sel), 450);
    } else {
      setErr(true);
      setFails((f) => f + 1);
      setMsg(fails >= 2 ? 'To nie ten wzór. Poproś rodzica o pomoc.' : 'To nie ten wzór — spróbuj jeszcze raz.');
    }
  };

  const setPattern = async (p: number[], onSaved: (pattern: string) => void, id: string) => {
    setErr(false);
    if (p.length < 4) {
      setErr(true);
      setMsg('Połącz co najmniej 4 kropki.');
      return;
    }
    if (!first) {
      setFirst(p);
      setMsg('Super! Narysuj ten sam wzór jeszcze raz.');
      return;
    }
    if (first.join() !== p.join()) {
      setFirst(null);
      setErr(true);
      setMsg('Wzory się różnią — zacznij od nowa.');
      return;
    }
    setOk(true);
    onSaved(await hashPattern(id, p));
  };

  const create = (p: number[]) => {
    const prof = newProfile(name.trim() || 'Gracz', avatar, color, '', rating);
    return setPattern(
      p,
      (h) => {
        prof.pattern = h;
        saveProfile(prof);
        setLast(prof.id);
        setMsg('Konto gotowe! Zapamiętaj swój wzór. 🎉');
        setTimeout(() => onLogin(prof), 900);
      },
      prof.id,
    );
  };

  const reset = (p: number[]) =>
    setPattern(
      p,
      (h) => {
        const prof = { ...sel!, pattern: h };
        saveProfile(prof);
        setProfiles(listProfiles());
        setSel(prof);
        setLast(prof.id);
        setMsg('Nowy wzór zapisany!');
        setTimeout(() => onLogin(prof), 900);
      },
      sel!.id,
    );

  const startGate = () => {
    const a = 6 + Math.floor(Math.random() * 4),
      b = 6 + Math.floor(Math.random() * 4);
    setGate({ a, b, answer: '' });
  };

  const go = (s: Step) => {
    setStep(s);
    setFirst(null);
    setErr(false);
    setOk(false);
    setMsg(s === 'pattern' || s === 'reset' ? 'Narysuj swój tajny wzór (min. 4 kropki).' : '');
  };

  return (
    <div className="login">
      <div className="login-box">
        <div className="logo">
          <img src={pieceUrl('maestro', 'wN')} alt="" />
          <div>
            <h1>Szachowa Przygoda</h1>
            <p className="sub">Ucz się grając — krok po kroku</p>
          </div>
        </div>

        {step === 'pick' && (
          <>
            <div className="who">Kto gra?</div>
            <div className="player-grid">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  className={`player-btn${sel?.id === p.id ? ' on' : ''}`}
                  style={{ borderColor: p.color }}
                  onClick={() => {
                    setSel(p);
                    setErr(false);
                    setOk(false);
                    setFails(0);
                    setMsg('Narysuj swój wzór.');
                  }}
                >
                  <span className="avatar big" style={{ background: p.color }}>
                    {p.avatar}
                  </span>
                  <b>{p.name}</b>
                </button>
              ))}
              <button className="player-btn add" onClick={() => go('name')}>
                <span className="avatar big">＋</span>
                <b>Nowy gracz</b>
              </button>
            </div>
            {sel && (
              <>
                <PatternLock onDone={login} error={err} ok={ok} />
                <p className={`msg ${err ? 'err' : ''}`}>{msg || 'Narysuj swój wzór.'}</p>
                {fails >= 2 && !gate && (
                  <button className="btn ghost small" onClick={startGate}>
                    Nie pamiętam wzoru (dla rodzica)
                  </button>
                )}
                {gate && (
                  <div className="gate">
                    <span>
                      Pytanie dla rodzica: {gate.a} × {gate.b} =
                    </span>
                    <input className="input" inputMode="numeric" value={gate.answer} onChange={(e) => setGate({ ...gate, answer: e.target.value })} autoFocus />
                    <button
                      className="btn"
                      onClick={() => {
                        if (+gate.answer === gate.a * gate.b) {
                          setGate(null);
                          go('reset');
                        } else setGate({ ...gate, answer: '' });
                      }}
                    >
                      OK
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {step === 'name' && (
          <>
            <div className="who">{profiles.length ? 'Nowy gracz' : 'Cześć! Stwórzmy twoje konto.'}</div>
            <label className="field">
              Jak masz na imię?
              <input className="input big" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} autoFocus />
            </label>
            <div className="field">Wybierz swój znaczek:</div>
            <div className="avatar-row">
              {AVATARS.map((a) => (
                <button key={a} className={`avatar big pick${a === avatar ? ' on' : ''}`} style={{ background: color }} onClick={() => setAvatar(a)}>
                  {a}
                </button>
              ))}
            </div>
            <div className="color-row">
              {COLORS.map((c) => (
                <button key={c} className={`swatch${c === color ? ' on' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
              ))}
            </div>
            <div className="row-btns">
              {profiles.length > 0 && (
                <button className="btn ghost" onClick={() => go('pick')}>
                  Wróć
                </button>
              )}
              <button className="btn primary big" disabled={!name.trim()} onClick={() => go('level')}>
                Dalej →
              </button>
            </div>
          </>
        )}

        {step === 'level' && (
          <>
            <div className="who">{name}, jak dobrze grasz w szachy?</div>
            <div className="level-list">
              {LEVELS.map((l) => (
                <button key={l.rating} className={`level-btn${rating === l.rating ? ' on' : ''}`} onClick={() => setRating(l.rating)}>
                  <b>{l.label}</b>
                  <span>{l.sub}</span>
                </button>
              ))}
            </div>
            <p className="small muted">Nie martw się — komputer sam dopasuje się do twojej gry.</p>
            <div className="row-btns">
              <button className="btn ghost" onClick={() => go('name')}>
                Wróć
              </button>
              <button className="btn primary big" onClick={() => go('pattern')}>
                Dalej →
              </button>
            </div>
          </>
        )}

        {(step === 'pattern' || step === 'reset') && (
          <>
            <div className="who">
              <span className="avatar" style={{ background: step === 'reset' ? sel!.color : color }}>
                {step === 'reset' ? sel!.avatar : avatar}
              </span>{' '}
              {step === 'reset' ? `Nowy wzór dla: ${sel!.name}` : 'Ustaw swój tajny wzór'}
            </div>
            <p className="small muted">Tym wzorem będziesz się logować — jak w telefonie.</p>
            <PatternLock onDone={step === 'reset' ? reset : create} error={err} ok={ok} />
            <p className={`msg ${err ? 'err' : ''}`}>{msg}</p>
            {step === 'pattern' && (
              <button className="btn ghost" onClick={() => go('level')}>
                Wróć
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
