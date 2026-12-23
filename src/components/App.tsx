import { useCallback, useEffect, useState } from 'react';
import { Login } from './Login';
import { Home } from './Home';
import { LessonView } from './LessonView';
import { PlayView } from './PlayView';
import { getProfile, saveProfile, type Profile } from '../lib/storage';
import { setSound } from '../lib/sound';
import { LookContext, DEFAULT_LOOK, PIECE_SETS, BOARD_THEMES, isUnlockedLook } from '../lib/theme';
import { lookStats } from '../lib/progress';

type Screen = { name: 'home' } | { name: 'lesson'; id: string } | { name: 'play'; n: number };

export function App() {
  const [user, setUser] = useState<Profile | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  const update = useCallback((fn: (p: Profile) => Profile) => {
    setUser((u) => {
      if (!u) return u;
      // always start from the stored copy, so two quick updates don't overwrite each other
      const base = getProfile(u.id) ?? u;
      const next = fn(base);
      saveProfile(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (user) setSound(user.settings.sound);
  }, [user]);

  const look = { ...DEFAULT_LOOK };
  if (user) {
    const st = lookStats(user);
    const ps = PIECE_SETS.find((x) => x.id === user.settings.pieces);
    const bt = BOARD_THEMES.find((x) => x.id === user.settings.board);
    if (ps && isUnlockedLook(ps, st)) look.pieces = ps.id;
    if (bt && isUnlockedLook(bt, st)) look.board = bt.id;
  }
  const key = !user ? 'login' : screen.name === 'lesson' ? 'l-' + screen.id : screen.name === 'play' ? 'p-' + screen.n : 'home';
  let view: React.ReactNode;
  if (!user)
    view = (
      <Login
        onLogin={(p) => {
          setUser(p);
          setScreen({ name: 'home' });
        }}
      />
    );
  else if (screen.name === 'lesson')
    view = <LessonView user={user} update={update} lessonId={screen.id} onExit={() => setScreen({ name: 'home' })} onOpen={(id) => setScreen({ name: 'lesson', id })} />;
  else if (screen.name === 'play')
    view = (
      <PlayView
        user={user}
        update={update}
        onExit={() => setScreen({ name: 'home' })}
        onLesson={(id) => setScreen({ name: 'lesson', id })}
        onAgain={() => setScreen({ name: 'play', n: screen.n + 1 })}
      />
    );
  else view = <Home user={user} update={update} onLesson={(id) => setScreen({ name: 'lesson', id })} onPlay={() => setScreen({ name: 'play', n: 0 })} onLogout={() => setUser(null)} />;
  return (
    <LookContext.Provider value={look}>
      <Backdrop />
      <div className="screen" key={key}>
        {view}
      </div>
    </LookContext.Provider>
  );
}

/** slowly drifting chess pieces in the background */
function Backdrop() {
  const glyphs = ['♞', '♜', '♝', '♛', '♚', '♟', '♞', '♝', '♜', '♟', '♛', '♞'];
  return (
    <div className="backdrop" aria-hidden>
      {glyphs.map((g, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 83) % 100}%`,
            animationDuration: `${26 + ((i * 7) % 18)}s`,
            animationDelay: `${-i * 4.3}s`,
            fontSize: `${38 + ((i * 13) % 50)}px`,
          }}
        >
          {g}
        </span>
      ))}
    </div>
  );
}
