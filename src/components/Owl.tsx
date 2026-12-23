export type OwlMood = 'idle' | 'happy' | 'warn' | 'think';

/** The coach: a small owl with blinking eyes that reacts to the game. */
export function Owl({ mood = 'idle', size = 64 }: { mood?: OwlMood; size?: number }) {
  return (
    <svg className={`owl owl-${mood}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id="owlBody" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#b98252" />
          <stop offset="1" stopColor="#7a4e2c" />
        </radialGradient>
        <radialGradient id="owlBelly" cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#f6e2bf" />
          <stop offset="1" stopColor="#dcb987" />
        </radialGradient>
      </defs>
      <g className="owl-body">
        <ellipse cx="50" cy="94" rx="26" ry="4" fill="rgba(0,0,0,.35)" />
        <path d="M24 30 L18 8 L38 22 Z" fill="#7a4e2c" />
        <path d="M76 30 L82 8 L62 22 Z" fill="#7a4e2c" />
        <ellipse cx="50" cy="56" rx="34" ry="37" fill="url(#owlBody)" />
        <ellipse cx="50" cy="66" rx="21" ry="24" fill="url(#owlBelly)" />
        <path d="M40 62 q4 3 8 0 M52 62 q4 3 8 0 M44 71 q4 3 8 0 M50 79 q3 2 6 0" stroke="#c49a63" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <g className="owl-wing-l">
          <path d="M17 52 q-6 18 8 30 q4 -16 0 -30 z" fill="#6b4224" />
        </g>
        <g className="owl-wing-r">
          <path d="M83 52 q6 18 -8 30 q-4 -16 0 -30 z" fill="#6b4224" />
        </g>
        {/* eyes */}
        <circle cx="36" cy="40" r="14" fill="#f3d38a" />
        <circle cx="64" cy="40" r="14" fill="#f3d38a" />
        <circle cx="36" cy="40" r="10.5" fill="#fff" />
        <circle cx="64" cy="40" r="10.5" fill="#fff" />
        <g className="owl-pupils">
          <circle cx="37" cy="41" r="5.6" fill="#2a1a0e" />
          <circle cx="65" cy="41" r="5.6" fill="#2a1a0e" />
          <circle cx="39" cy="39" r="1.8" fill="#fff" />
          <circle cx="67" cy="39" r="1.8" fill="#fff" />
        </g>
        <g className="owl-lids">
          <ellipse cx="36" cy="40" rx="11" ry="11" fill="#9a6a40" />
          <ellipse cx="64" cy="40" rx="11" ry="11" fill="#9a6a40" />
        </g>
        <g className="owl-brows">
          <path d="M24 26 L44 30" stroke="#4a2c15" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M76 26 L56 30" stroke="#4a2c15" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <path d="M46 49 L54 49 L50 57 Z" fill="#f29a2e" stroke="#c46f12" strokeWidth="1" strokeLinejoin="round" />
        {/* tiny graduation cap */}
        <g transform="translate(50 17)">
          <path d="M-16 0 L0 -7 L16 0 L0 7 Z" fill="#2b2f36" />
          <rect x="-8" y="1" width="16" height="6" rx="2" fill="#2b2f36" />
          <path d="M12 1 L13 11" stroke="#f2c14e" strokeWidth="1.6" />
          <circle cx="13" cy="12" r="2" fill="#f2c14e" />
        </g>
      </g>
    </svg>
  );
}

/** Round, gold-rimmed portrait for bots and players (like the poker seat plates). */
export function Medallion({ icon, color = '#3a414c', size = 48, active, thinking }: { icon: string; color?: string; size?: number; active?: boolean; thinking?: boolean }) {
  return (
    <span
      className={`medallion${active ? ' active' : ''}${thinking ? ' thinking' : ''}`}
      style={{ width: size, height: size, fontSize: size * 0.56, ['--mc' as string]: color }}
    >
      <span className="medallion-in">{icon}</span>
    </span>
  );
}
