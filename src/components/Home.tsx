import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CHAPTERS, LESSONS, lessonById } from '../data/lessons';
import { botOf, nextBotRating, rankOf } from '../lib/level';
import { isUnlocked, recommend, totalStars } from '../lib/progress';
import { deleteProfile, exportProfile, importProfile, saveProfile, type Profile } from '../lib/storage';
import { sfx } from '../lib/sound';
import { BOARD_THEMES, PIECE_SETS, pieceUrl, isUnlockedLook, needProgress, unlockedLookKeys, type LookItem } from '../lib/theme';
import { lookStats } from '../lib/progress';
import { confetti } from '../lib/fx';
import { Medallion, Owl } from './Owl';

interface Props {
  user: Profile;
  update: (fn: (p: Profile) => Profile) => void;
  onLesson: (id: string) => void;
  onPlay: () => void;
  onLogout: () => void;
}

export function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="stars" style={{ fontSize: size }}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? 'on' : ''}>
          ★
        </span>
      ))}
    </span>
  );
}

export function Home({ user, update, onLesson, onPlay, onLogout }: Props) {
  const rank = rankOf(user.rating);
  const botRating = user.current?.bot ?? nextBotRating(user);
  const bot = botOf(botRating);
  const rec = recommend(user);
  const [settings, setSettings] = useState(false);
  const stars = totalStars(user);
  const done = LESSONS.filter((l) => user.lessons[l.id]?.done).length;
  const wins = user.games.filter((g) => g.result === 'win').length;
  const hour = new Date().getHours();
  const hello = hour < 11 ? 'Dzień dobry' : hour < 18 ? 'Cześć' : 'Dobry wieczór';
  let gi = 0;
  const st = lookStats({ ...user, settings: { ...user.settings, unlockAll: false } });
  const fresh = unlockedLookKeys(st).filter((k) => k !== 'p:maestro' && k !== 'b:wood' && !(user.settings.seenLooks ?? []).includes(k));

  return (
    <div className="home">
      <header className="topbar">
        <Medallion icon={user.avatar} color={user.color} size={42} />
        <div className="who-box">
          <b>{user.name}</b>
          <div className="rank-line">
            <span className="rank-badge" title={`Ranking: ${user.rating}`}>
              {rank.icon} {rank.name}
            </span>
            <div className="rank-bar" title={rank.next ? `Do rangi ${rank.next.name}` : 'Najwyższa ranga!'}>
              <div style={{ width: `${rank.progress * 100}%` }} />
            </div>
            {rank.next && <span className="small muted">{rank.next.icon}</span>}
          </div>
        </div>
        <span className="spacer" />
        <span className="pill gold" title="Zdobyte gwiazdki">
          ★ {stars}
        </span>
        <button className="icon-btn" title="Dźwięk" onClick={() => update((p) => ({ ...p, settings: { ...p.settings, sound: !p.settings.sound } }))}>
          {user.settings.sound ? '🔊' : '🔇'}
        </button>
        <button className="icon-btn" title="Ustawienia" onClick={() => setSettings(true)}>
          ⚙️
        </button>
        <button className="icon-btn" title="Wyloguj" onClick={onLogout}>
          🚪
        </button>
      </header>

      <main className="home-main">
        <section className="greet">
          <Owl mood="happy" size={92} />
          <div className="greet-bubble">
            <b>
              {hello}, {user.name}!
            </b>{' '}
            {rec ? (
              <>
                Dziś polecam lekcję <b>„{lessonById(rec.id)?.title}”</b> — a potem partię z przeciwnikiem {bot.name}.
              </>
            ) : (
              <>Ukończyłeś wszystkie lekcje! Czas na partię.</>
            )}
          </div>
        </section>

        <section className="stat-row">
          <div className="stat">
            <span className="stat-ico">{rank.icon}</span>
            <b>{rank.name}</b>
            <span className="muted small">ranga</span>
          </div>
          <div className="stat">
            <span className="stat-ico gold">★</span>
            <b>{stars}</b>
            <span className="muted small">gwiazdek</span>
          </div>
          <div className="stat">
            <span className="stat-ico">📚</span>
            <b>
              {done}/{LESSONS.length}
            </b>
            <span className="muted small">lekcji</span>
          </div>
          <div className="stat">
            <span className="stat-ico">🏆</span>
            <b>{wins}</b>
            <span className="muted small">wygranych</span>
          </div>
        </section>

        <section className="hero-cards">
          <button
            className="card-big play-card"
            onClick={() => {
              sfx('click');
              onPlay();
            }}
          >
            <Medallion icon={bot.icon} size={72} color="#4b6b33" />
            <div>
              <div className="card-kicker">{user.current ? 'Partia czeka' : 'Zagraj partię'}</div>
              <h2>{user.current ? 'Dokończ partię' : bot.name}</h2>
              <p className="small muted">„{bot.say}”</p>
            </div>
            <span className="go">▶</span>
          </button>
          {rec && (
            <button className="card-big coach" onClick={() => onLesson(rec.id)}>
              <span className="card-icon">{lessonById(rec.id)?.icon}</span>
              <div>
                <div className="card-kicker">Polecana lekcja</div>
                <h2>{lessonById(rec.id)?.title}</h2>
                <p className="small">{rec.reason}</p>
              </div>
              <span className="go">▶</span>
            </button>
          )}
        </section>

        <section className="map">
          {CHAPTERS.map((ch, ci) => {
            const pts = ch.lessons.map((_, k) => {
              const g = gi + k;
              return { x: Math.sin(g * 1.15) * 95, y: 70 + k * 128 };
            });
            gi += ch.lessons.length;
            const h = 70 + (ch.lessons.length - 1) * 128 + 90;
            let d = '';
            pts.forEach((p, k) => {
              if (!k) d = `M ${p.x} ${p.y}`;
              else {
                const a = pts[k - 1];
                d += ` C ${a.x} ${a.y + 64}, ${p.x} ${p.y - 64}, ${p.x} ${p.y}`;
              }
            });
            const chDone = ch.lessons.filter((l) => user.lessons[l.id]?.done).length;
            return (
              <div key={ch.id} className="chapter" style={{ ['--ch' as string]: ch.color }}>
                <div className="chapter-banner">
                  <span className="chapter-num">{ci + 1}</span>
                  <span className="chapter-name">{ch.title}</span>
                  <span className="chapter-prog">
                    {chDone}/{ch.lessons.length}
                  </span>
                </div>
                <div className="path" style={{ height: h }}>
                  <svg className="path-line" viewBox={`-200 0 400 ${h}`} preserveAspectRatio="xMidYMin meet" style={{ height: h }}>
                    <path d={d} className="path-bg" />
                    <path d={d} className="path-fg" style={{ strokeDasharray: 1000, strokeDashoffset: 1000 - (1000 * chDone) / Math.max(1, ch.lessons.length - 1) }} pathLength={1000} />
                  </svg>
                  {ch.lessons.map((l, k) => {
                    const open = isUnlocked(user, l.id);
                    const pr = user.lessons[l.id];
                    const p = pts[k];
                    const isRec = rec?.id === l.id;
                    return (
                      <div key={l.id} className={`node-wrap${p.x > 10 ? ' right' : ''}`} style={{ left: `calc(50% + ${p.x}px)`, top: p.y, animationDelay: `${k * 70}ms` }}>
                        {isRec && <div className="node-tag">{pr?.done ? 'Popraw!' : 'Zacznij!'}</div>}
                        <button
                          className={`node${open ? '' : ' locked'}${pr?.done ? ' done' : ''}${isRec ? ' rec' : ''}`}
                          disabled={!open}
                          onClick={() => {
                            sfx('click');
                            onLesson(l.id);
                          }}
                          title={l.title}
                        >
                          <span className="node-icon">{open ? l.icon : '🔒'}</span>
                          {pr?.done && <span className="node-check">✓</span>}
                        </button>
                        <div className="node-label">
                          <span>{l.title}</span>
                          <Stars n={pr?.stars ?? 0} size={15} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {user.games.length > 0 && (
          <section className="history">
            <h3>Ostatnie partie</h3>
            {[...user.games]
              .slice(-8)
              .reverse()
              .map((g) => (
                <div key={g.date} className="hist-row">
                  <span className={`res-dot ${g.result}`}>{g.result === 'win' ? 'W' : g.result === 'draw' ? 'R' : 'P'}</span>
                  <span>
                    {botOf(g.bot).icon} {botOf(g.bot).name}
                  </span>
                  <span className="muted small">{new Date(g.date).toLocaleDateString('pl-PL')}</span>
                  <span className="spacer" />
                  <span className={g.ratingAfter >= g.ratingBefore ? 'pos' : 'neg'}>
                    {g.ratingAfter >= g.ratingBefore ? '+' : ''}
                    {g.ratingAfter - g.ratingBefore}
                  </span>
                </div>
              ))}
          </section>
        )}
      </main>
      {fresh.length > 0 && !settings && <UnlockModal keys={fresh} user={user} update={update} />}
      {settings && <SettingsModal user={user} update={update} onClose={() => setSettings(false)} onDeleted={onLogout} />}
    </div>
  );
}

function SettingsModal({ user, update, onClose, onDeleted }: { user: Profile; update: Props['update']; onClose: () => void; onDeleted: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const set = (k: 'helper' | 'glasses' | 'unlockAll', v: boolean) => update((p) => ({ ...p, settings: { ...p.settings, [k]: v } }));
  const st = lookStats(user);
  const look = {
    pieces: PIECE_SETS.find((x) => x.id === user.settings.pieces && isUnlockedLook(x, st))?.id ?? 'maestro',
    board: BOARD_THEMES.find((x) => x.id === user.settings.board && isUnlockedLook(x, st))?.id ?? 'wood',
  };

  const download = () => {
    const blob = new Blob([exportProfile(user)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `szachy-${user.name}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = async (f: File) => {
    try {
      const p = importProfile(await f.text());
      saveProfile(p);
      setMsg(`Wczytano kopię gracza ${p.name}. Zaloguj się ponownie.`);
      setTimeout(onDeleted, 1500);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h3>Ustawienia</h3>
        <div className="set-label">Wygląd figur</div>
        <div className="look-row">
          {PIECE_SETS.map((ps) => (
            <LookPick key={ps.id} item={ps} st={st} on={look.pieces === ps.id} pick={() => update((p) => ({ ...p, settings: { ...p.settings, pieces: ps.id } }))}>
              <span className="look-pieces">
                <img src={pieceUrl(ps.id, 'wN')} alt="" />
                <img src={pieceUrl(ps.id, 'bQ')} alt="" />
              </span>
            </LookPick>
          ))}
        </div>
        <div className="set-label">Plansza</div>
        <div className="look-row">
          {BOARD_THEMES.map((b) => (
            <LookPick key={b.id} item={b} st={st} on={look.board === b.id} pick={() => update((p) => ({ ...p, settings: { ...p.settings, board: b.id } }))}>
              <BoardSwatch id={b.id} />
            </LookPick>
          ))}
        </div>
        <label className="switch-row">
          <input type="checkbox" checked={user.settings.helper} onChange={(e) => set('helper', e.target.checked)} />
          <span>
            <b>Pomocnik</b> — ostrzega przed oddaniem figury za darmo
          </span>
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={user.settings.glasses} onChange={(e) => set('glasses', e.target.checked)} />
          <span>
            <b>Okulary 👓</b> — pokazują wiszące figury w czasie gry
          </span>
        </label>
        <details className="parent">
          <summary>Dla rodzica</summary>
          <p className="small muted">
            Ranking: <b>{user.rating}</b> · rozegrane partie: {user.games.length}. Postęp zapisuje się w tej przeglądarce. Zrób kopię, żeby przenieść go na inne urządzenie.
          </p>
          <label className="switch-row">
            <input type="checkbox" checked={!!user.settings.unlockAll} onChange={(e) => set('unlockAll', e.target.checked)} />
            <span>Odblokuj wszystkie lekcje</span>
          </label>
          <div className="row-btns left">
            <button className="btn" onClick={download}>
              💾 Zapisz kopię
            </button>
            <button className="btn" onClick={() => file.current?.click()}>
              📂 Wczytaj kopię
            </button>
            <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </div>
          <div className="row-btns left">
            <button
              className="btn danger small"
              onClick={() => {
                if (prompt(`Aby usunąć konto, wpisz imię: ${user.name}`) === user.name) {
                  deleteProfile(user.id);
                  onDeleted();
                }
              }}
            >
              Usuń konto
            </button>
          </div>
        </details>
        {msg && <p className="msg">{msg}</p>}
        <div className="row-btns">
          <button className="btn primary" onClick={onClose}>
            Gotowe
          </button>
        </div>
      </div>
    </div>
  );
}

function BoardSwatch({ id }: { id: string }) {
  const b = BOARD_THEMES.find((x) => x.id === id)!;
  return (
    <span className={`look-board theme-${b.id}`}>
      <i style={{ background: b.light }} />
      <i style={{ background: b.dark }} />
      <i style={{ background: b.dark }} />
      <i style={{ background: b.light }} />
    </span>
  );
}

function LookPick({ item, st, on, pick, children }: { item: LookItem; st: ReturnType<typeof lookStats>; on: boolean; pick: () => void; children: ReactNode }) {
  const open = isUnlockedLook(item, st);
  return (
    <button className={`look-pick${on ? ' on' : ''}${open ? '' : ' locked'}`} disabled={!open} onClick={pick} title={open ? item.name : item.how}>
      <span className="look-prev">
        {children}
        {!open && <span className="look-lock">🔒</span>}
      </span>
      <span className="look-name">{item.name}</span>
      {!open && <span className="look-need">{needProgress(item, st)}</span>}
    </button>
  );
}

/** "new look unlocked!" celebration, shown on the home screen */
function UnlockModal({ keys, user, update }: { keys: string[]; user: Profile; update: Props['update'] }) {
  useEffect(() => {
    const t = setTimeout(() => {
      confetti({ count: 90 });
      sfx('star');
    }, 250);
    return () => clearTimeout(t);
  }, []);
  const items = keys.map((k) => ({ k, kind: k[0], item: (k[0] === 'p' ? PIECE_SETS : BOARD_THEMES).find((x) => x.id === k.slice(2))! })).filter((x) => x.item);
  const close = (wear?: { kind: string; id: string }) =>
    update((p) => {
      const settings = { ...p.settings, seenLooks: [...new Set([...(p.settings.seenLooks ?? []), ...keys])] };
      if (wear?.kind === 'p') settings.pieces = wear.id;
      if (wear?.kind === 'b') settings.board = wear.id;
      return { ...p, settings };
    });
  return (
    <div className="modal">
      <div className="modal-box unlock-box">
        <div className="unlock-rays" />
        <h3>{items.length > 1 ? 'Nowe wyglądy!' : 'Nowy wygląd!'}</h3>
        <p className="muted">{user.name}, za twoje postępy odblokowujesz:</p>
        <div className="unlock-row">
          {items.map(({ k, kind, item }, i) => (
            <button key={k} className="unlock-item" style={{ animationDelay: `${0.15 + i * 0.12}s` }} onClick={() => close({ kind, id: item.id })} title="Załóż!">
              {kind === 'p' ? (
                <span className="look-pieces big">
                  <img src={pieceUrl(item.id, 'wN')} alt="" />
                  <img src={pieceUrl(item.id, 'bQ')} alt="" />
                  <img src={pieceUrl(item.id, 'wK')} alt="" />
                </span>
              ) : (
                <span className="unlock-board">
                  <BoardSwatch id={item.id} />
                </span>
              )}
              <b>{item.name}</b>
              <span className="small muted">{kind === 'p' ? 'figury' : 'plansza'} · ✓ {item.how}</span>
              <span className="unlock-wear">Załóż!</span>
            </button>
          ))}
        </div>
        <p className="small muted">Zmienisz to kiedy chcesz w ⚙️ Ustawieniach.</p>
        <div className="row-btns">
          <button className="btn primary" onClick={() => close()}>
            Super!
          </button>
        </div>
      </div>
    </div>
  );
}
