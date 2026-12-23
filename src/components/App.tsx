import { useCallback, useEffect, useState } from 'react';
import { Login } from './Login';
import { Home } from './Home';
import { LessonView } from './LessonView';
import { PlayView } from './PlayView';
import { getProfile, saveProfile, type Profile } from '../lib/storage';
import { setSound } from '../lib/sound';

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

  if (!user)
    return (
      <Login
        onLogin={(p) => {
          setUser(p);
          setScreen({ name: 'home' });
        }}
      />
    );
  if (screen.name === 'lesson')
    return <LessonView key={screen.id} user={user} update={update} lessonId={screen.id} onExit={() => setScreen({ name: 'home' })} onOpen={(id) => setScreen({ name: 'lesson', id })} />;
  if (screen.name === 'play')
    return (
      <PlayView
        key={screen.n}
        user={user}
        update={update}
        onExit={() => setScreen({ name: 'home' })}
        onLesson={(id) => setScreen({ name: 'lesson', id })}
        onAgain={() => setScreen({ name: 'play', n: screen.n + 1 })}
      />
    );
  return <Home user={user} update={update} onLesson={(id) => setScreen({ name: 'lesson', id })} onPlay={() => setScreen({ name: 'play', n: 0 })} onLogout={() => setUser(null)} />;
}
