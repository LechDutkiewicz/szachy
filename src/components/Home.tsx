import { useRef, useState } from 'react';
import { CHAPTERS, LESSONS, lessonById } from '../data/lessons';
import { botOf, nextBotRating, rankOf } from '../lib/level';
import { isUnlocked, recommend, totalStars } from '../lib/progress';
import { deleteProfile, exportProfile, importProfile, saveProfile, type Profile } from '../lib/storage';
import { sfx } from '../lib/sound';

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

  return (
    <div className="home">
      <header className="topbar">
        <span className="avatar" style={{ background: user.color }}>
          {user.avatar}
        </span>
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
        <span className="pill" title="Zdobyte gwiazdki">
          ⭐ {stars}
        </span>
        <button
          className="icon-btn"
          title="Dźwięk"
          onClick={() => update((p) => ({ ...p, settings: { ...p.settings, sound: !p.settings.sound } }))}
        >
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
        <section className="hero-cards">
          <button
            className="card-big play-card"
            onClick={() => {
              sfx('click');
              onPlay();
            }}
          >
            <span className="bot-face">{bot.icon}</span>
            <div>
              <h2>{user.current ? 'Dokończ partię' : 'Zagraj partię'}</h2>
              <p>
                Przeciwnik: <b>{bot.name}</b>
              </p>
              <p className="small muted">„{bot.say}”</p>
            </div>
            <span className="go">▶</span>
          </button>
          {rec && (
            <button className="card-big coach" onClick={() => onLesson(rec.id)}>
              <span className="bot-face">{lessonById(rec.id)?.icon}</span>
              <div>
                <h2>{lessonById(rec.id)?.title}</h2>
                <p className="small">{rec.reason}</p>
              </div>
              <span className="go">▶</span>
            </button>
          )}
        </section>

        <section className="map">
          <h3>
            Twoja droga <span className="small muted">— ukończone lekcje: {done} z {LESSONS.length}</span>
          </h3>
          {CHAPTERS.map((ch, ci) => (
            <div key={ch.id} className="chapter" style={{ ['--ch' as string]: ch.color }}>
              <div className="chapter-title">
                <span className="chapter-num">{ci + 1}</span> {ch.title}
              </div>
              <div className="lesson-row">
                {ch.lessons.map((l) => {
                  const open = isUnlocked(user, l.id);
                  const pr = user.lessons[l.id];
                  return (
                    <button
                      key={l.id}
                      className={`lesson-tile${open ? '' : ' locked'}${pr?.done ? ' done' : ''}${rec?.id === l.id ? ' rec' : ''}`}
                      disabled={!open}
                      onClick={() => {
                        sfx('click');
                        onLesson(l.id);
                      }}
                    >
                      <span className="lesson-icon">{open ? l.icon : '🔒'}</span>
                      <span className="lesson-name">{l.title}</span>
                      <Stars n={pr?.stars ?? 0} size={14} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {user.games.length > 0 && (
          <section className="history">
            <h3>Ostatnie partie</h3>
            {[...user.games]
              .slice(-8)
              .reverse()
              .map((g) => (
                <div key={g.date} className="hist-row">
                  <span>{g.result === 'win' ? '🏆' : g.result === 'draw' ? '🤝' : '💪'}</span>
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
      {settings && <SettingsModal user={user} update={update} onClose={() => setSettings(false)} onDeleted={onLogout} />}
    </div>
  );
}

function SettingsModal({ user, update, onClose, onDeleted }: { user: Profile; update: Props['update']; onClose: () => void; onDeleted: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const set = (k: keyof Profile['settings'], v: boolean) => update((p) => ({ ...p, settings: { ...p.settings, [k]: v } }));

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
