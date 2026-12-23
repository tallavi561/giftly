import { useId, type ReactNode } from 'react';
import { calcAge } from '../lib/utils.js';

interface Props {
  name: string;
  gender?: string | null;
  birthDate?: string | null;
  avatarMode?: 'illustrated' | 'silhouette' | 'photo' | null;
  avatarUrl?: string | null;
  size?: number;
  className?: string;
}

function initial(name: string) {
  return name?.trim()?.[0] ?? '?';
}

type AgeBracket = 'child' | 'teen' | 'young_adult' | 'adult' | 'senior' | 'elder';

function ageBracket(age: number | null): AgeBracket {
  if (age == null) return 'young_adult';
  if (age <= 13) return 'child';
  if (age <= 18) return 'teen';
  if (age <= 29) return 'young_adult';
  if (age <= 50) return 'adult';
  if (age <= 70) return 'senior';
  return 'elder';
}

const BRACKET_CONFIG: Record<AgeBracket, { headScale: number; bodyScale: number; hair?: string; glasses: boolean }> = {
  child:       { headScale: 1.1,  bodyScale: 0.78, glasses: false },
  teen:        { headScale: 1.04, bodyScale: 0.9,  glasses: false },
  young_adult: { headScale: 1,    bodyScale: 1,    glasses: false },
  adult:       { headScale: 1,    bodyScale: 1,    glasses: false },
  senior:      { headScale: 1,    bodyScale: 1,    hair: '#9b9a9d', glasses: true },
  elder:       { headScale: 1,    bodyScale: 0.96, hair: '#e6e4e1', glasses: true },
};

const SKIN = '#f0bd98';
const SKIN_SHADE = '#dc9f79';
const INK = '#2b2430';
const HAIR = ['#2c2229', '#4b2f27', '#7a4a2f', '#a8693c'];
const CLOTHES = ['#d13b43', '#2b6f92', '#1d2638', '#ffffff', '#e8a13a'];
const BACKDROPS = ['#fcd5d1', '#cbe8f6', '#e6dff0'];

/** Each style has a layer behind the head and one in front of it. */
type HairStyle = { back?: ReactNode; front: ReactNode };

const FEMALE_HAIR: HairStyle[] = [
  { // long, side-swept
    back: <path d="M27 43 C25 19 38 10 51 10 C64 10 75 19 73 43 C73 58 75 70 79 82 C71 87 63 85 60 80 L40 80 C37 85 29 87 21 82 C25 70 27 58 27 43 Z" />,
    front: <path d="M31.5 47 C28 24 40 12 52 13 C66 14 72 27 68.5 47 C67 38 63 31 56 25 C51 32 40 35 31.5 47 Z" />,
  },
  { // bob with a fringe
    back: <path d="M26 42 C24 18 38 10 50 10 C62 10 76 18 74 42 C75 53 74 60 71 65 C66 68 61 66 60 60 L40 60 C39 66 34 68 29 65 C26 60 25 53 26 42 Z" />,
    front: <path d="M31 45 C28 24 39 12 50 12 C61 12 72 24 69 45 C67.5 40 67 36 65.5 33 C56 36.5 44 36.5 34.5 33 C33 36 32.5 40 31 45 Z" />,
  },
  { // bun
    back: <circle cx="50" cy="9.5" r="8.5" />,
    front: <path d="M31.5 44 C29 25 38 14 50 14 C62 14 71 25 68.5 44 C67 35 61 27 50 24.5 C39 27 33 35 31.5 44 Z" />,
  },
  { // curls
    back: <>{[[31, 24, 10], [41, 15, 10], [54, 13, 11], [66, 20, 10], [73, 32, 9], [27, 36, 9], [25, 48, 9], [75, 45, 9], [27, 60, 8], [73, 58, 8]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</>,
    front: <>{[[36, 28, 6], [44, 23, 6.5], [53, 22, 6.5], [62, 26, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</>,
  },
];

const MALE_HAIR: HairStyle[] = [
  { front: <path d="M31 43 C27 23 38 11 54 12 C68 12 73 25 69 43 C68 37 66.5 33 64 30 C55 32.5 45 30.5 40 26 C37 31 33 35 31 43 Z" /> }, // side part
  { front: <path d="M31.5 41 C29.5 24 39 15 50 15 C61 15 70.5 24 68.5 41 C67 34 65 30 61 27.5 C54 25.5 46 25.5 39 27.5 C35 30 33 34 31.5 41 Z" /> }, // crew cut
  { front: <>{[[34, 31, 5.5], [38, 23, 6.5], [46, 18, 7], [55, 18, 7], [63, 23, 6.5], [66, 31, 5.5], [50, 24, 6]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</> }, // curls
];
const RECEDING: HairStyle = { front: <path d="M31 46 C28 36 30 27 37 23 C34 30 34 37 34 45 Z M69 46 C72 36 70 27 63 23 C66 30 66 37 66 45 Z" /> };

function hash(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  // Mix high bits down: short Hebrew names differ too little in the low ones.
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/** Flat portrait. The name picks hairstyle and colors, so people look different
 *  from each other but always like themselves; age changes proportions and hair. */
function Bust({ gender, bracket, name }: { gender: 'male' | 'female'; bracket: AgeBracket; name: string }) {
  const cfg = BRACKET_CONFIG[bracket];
  const h = hash(name.trim());
  const styles = gender === 'female' ? FEMALE_HAIR : MALE_HAIR;
  const style = gender === 'male' && bracket === 'elder' ? RECEDING : styles[h % styles.length];
  const hair = cfg.hair ?? HAIR[(h >>> 3) % HAIR.length];
  const clothes = CLOTHES[(h >>> 5) % CLOTHES.length];
  const beard = gender === 'male' && (bracket === 'adult' || bracket === 'senior') && (h >>> 7) % 2 === 0;
  const clip = useId();

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      <clipPath id={clip}><circle cx="50" cy="50" r="50" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="100" height="100" fill={BACKDROPS[(h >>> 9) % BACKDROPS.length]} />
        <g transform={`translate(50 45) scale(${cfg.headScale}) translate(-50 -41)`}>
          <g fill={hair}>{style.back}</g>
        </g>
        <g transform={`translate(50 104) scale(${cfg.bodyScale} 1) translate(-50 -100)`}>
          <path d="M42 56 H58 V76 C58 82 42 82 42 76 Z" fill={SKIN} />
          <path d="M42 63 C46 70 54 70 58 63 V68 C54 74 46 74 42 68 Z" fill={SKIN_SHADE} />
          <path d="M10 104 C11 84 25 78 40.5 74 C43 82 57 82 59.5 74 C75 78 89 84 90 104 Z" fill={clothes} />
          <path d="M40.5 74 C43 82 57 82 59.5 74 L62.5 75 C59 87 41 87 37.5 75 Z" fill={INK} opacity="0.14" />
        </g>
        <g transform={`translate(50 45) scale(${cfg.headScale}) translate(-50 -41)`}>
          <ellipse cx="32.5" cy="45" rx="3.4" ry="4.8" fill={SKIN_SHADE} />
          <ellipse cx="67.5" cy="45" rx="3.4" ry="4.8" fill={SKIN_SHADE} />
          <path d="M33 38 C33 17 67 17 67 38 V46 C67 58 58.5 66.5 50 66.5 C41.5 66.5 33 58 33 46 Z" fill={SKIN} />
          {beard && <path d="M33 45 C33 60 41 69 50 69 C59 69 67 60 67 45 C65.5 51 62.5 53.5 58 53 C53 51.5 47 51.5 42 53 C37.5 53.5 34.5 51 33 45 Z" fill={hair} />}
          <g fill={hair}>{style.front}</g>
          <g stroke={cfg.hair ? '#7d7a7e' : hair} strokeWidth="1.5" strokeLinecap="round" fill="none">
            <path d="M39.5 38.3 Q42.5 36.6 45.5 38" /><path d="M54.5 38 Q57.5 36.6 60.5 38.3" />
          </g>
          <circle cx="42.7" cy="43" r="1.7" fill={INK} /><circle cx="57.3" cy="43" r="1.7" fill={INK} />
          <path d="M50 44.5 C50.8 47 51.6 48.8 49.2 49.2" stroke={SKIN_SHADE} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M44.5 55.5 Q50 60.5 55.5 55.5" stroke={beard ? '#ffffff' : '#a8483f'} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          {cfg.glasses && (
            <g stroke={INK} strokeWidth="1.3" fill="#ffffff" fillOpacity="0.25">
              <rect x="36.5" y="38.8" width="11.5" height="9" rx="4" /><rect x="52" y="38.8" width="11.5" height="9" rx="4" />
              <path d="M48 42.5 H52" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

export default function Avatar({ name, gender, birthDate, avatarMode, avatarUrl, size = 48, className }: Props) {
  const isMale = gender === 'male';
  const isFemale = gender === 'female';

  if (avatarMode === 'photo' && avatarUrl) {
    return (
      <div className={`avatar-photo${className ? ` ${className}` : ''}`} style={{ width: size, height: size }}>
        <img src={avatarUrl} alt={name} />
      </div>
    );
  }

  if (avatarMode === 'silhouette') {
    return (
      <div
        className={`avatar-fallback${className ? ` ${className}` : ''}`}
        style={{ width: size, height: size }}
      >
        <span className="material-symbols-outlined icon-fill" style={{ fontSize: size * 0.56 }}>person</span>
      </div>
    );
  }

  if (!isMale && !isFemale) {
    return (
      <div
        className={`avatar-fallback${className ? ` ${className}` : ''}`}
        style={{ width: size, height: size, fontSize: size * 0.42 }}
      >
        {initial(name)}
      </div>
    );
  }

  return (
    <div
      className={`avatar-illustrated${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size }}
    >
      <Bust gender={isMale ? 'male' : 'female'} bracket={ageBracket(calcAge(birthDate ?? null))} name={name} />
    </div>
  );
}
