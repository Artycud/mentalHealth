import type { ReactNode } from 'react';

import type { ChristmasIconName } from '@/content/th/christmas';

/**
 * The Christmas booth's small pictures: one per question, and one per kind of
 * Christmas on the result. Drawn like the rest of the site: flat ink fills printed
 * a little off their navy outline (the fills sit 2px down and right).
 *
 * Decorative: the words next to each picture say what it is.
 */
const N = '#1B2B5E';
const R = '#E8423F';
const S = '#FFB511';
const G = '#00A95C';
const B = '#0078BF';
const P = '#FF48B0';
const C = '#FCF1E6';

const line = { fill: 'none', stroke: N, strokeWidth: 2.5 } as const;

const icons: Record<ChristmasIconName, ReactNode> = {
  ornament: (
    <>
      <g transform="translate(2 2)">
        <circle cx="32" cy="38" r="19" fill={R} />
        <path d="M13.5 35 Q22.5 29 32 35 T50.5 35 L50.8 41 Q41.5 47 32 41 T13.2 41 Z" fill={S} />
      </g>
      <circle cx="32" cy="38" r="19" {...line} />
      <rect x="27" y="14" width="10" height="6" rx="1.5" fill={C} stroke={N} strokeWidth="2.5" />
      <path d="M29.5 14 Q32 7 34.5 14" {...line} />
      <path d="M21 32 Q24 27 29 25.5" fill="none" stroke={C} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  lights: (
    <>
      <path d="M4 14 Q18 30 32 20 T60 14" {...line} strokeLinecap="round" />
      <g transform="translate(2 2)">
        <ellipse cx="15" cy="34" rx="7" ry="10" fill={R} />
        <ellipse cx="32" cy="36" rx="7" ry="10" fill={S} />
        <ellipse cx="49" cy="31" rx="7" ry="10" fill={G} />
      </g>
      <ellipse cx="15" cy="34" rx="7" ry="10" {...line} />
      <ellipse cx="32" cy="36" rx="7" ry="10" {...line} />
      <ellipse cx="49" cy="31" rx="7" ry="10" {...line} />
      <path d="M15 21 V24 M32 21 V26 M49 18 V21" stroke={N} strokeWidth="5" />
      <path d="M32 52 V58 M22 50 L18 55 M42 50 L46 55" stroke={S} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  wrap: (
    <>
      <g transform="translate(2 2)">
        <rect x="10" y="26" width="32" height="28" fill={B} />
        <rect x="23" y="26" width="6" height="28" fill={S} />
        <circle cx="51" cy="46" r="8" fill={R} />
      </g>
      <rect x="10" y="26" width="32" height="28" {...line} />
      <path d="M26 26 C18 13 9 20 18 26 M26 26 C34 13 43 20 34 26" {...line} strokeLinecap="round" />
      <circle cx="51" cy="46" r="8" {...line} />
      <circle cx="51" cy="46" r="2.5" fill={N} />
      <path d="M51 38 C52 24 62 22 56 10 C52 4 44 10 48 15" fill="none" stroke={R} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  house: (
    <>
      <g transform="translate(2 2)">
        <path d="M12 30 L32 13 L52 30 V54 H12 Z" fill={R} />
        <rect x="18" y="35" width="11" height="10" fill={S} />
      </g>
      <path d="M12 30 L32 13 L52 30 V54 H12 Z" {...line} strokeLinejoin="round" />
      <path d="M42 21 V12 H48 V26" fill={C} stroke={N} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M8 32 L32 11 L56 32 L52 34 L32 17 L12 34 Z" fill={C} stroke={N} strokeWidth="2" strokeLinejoin="round" />
      <rect x="18" y="35" width="11" height="10" {...line} />
      <path d="M36 54 V41 H45 V54" {...line} />
    </>
  ),
  snowman: (
    <>
      <g transform="translate(2 2)">
        <circle cx="32" cy="45" r="13" fill={C} />
        <circle cx="32" cy="25" r="9" fill={C} />
        <path d="M22 32 H42 L40 37 H24 Z" fill={R} />
        <path d="M38 34 L44 44 L39 45 Z" fill={R} />
      </g>
      <circle cx="32" cy="45" r="13" {...line} />
      <circle cx="32" cy="25" r="9" {...line} />
      <rect x="26" y="6" width="12" height="10" fill={N} />
      <path d="M21 16.5 H43" stroke={N} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 26 L39 28 L32 29.5 Z" fill={S} stroke={N} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="28.5" cy="22.5" r="1.6" fill={N} />
      <circle cx="35.5" cy="22.5" r="1.6" fill={N} />
      <circle cx="32" cy="43" r="1.8" fill={N} />
      <circle cx="32" cy="50" r="1.8" fill={N} />
    </>
  ),
  party: (
    <>
      <g transform="translate(2 2)">
        <path d="M10 56 L22 24 L42 44 Z" fill={P} />
        <path d="M17 38 L30 51" stroke={S} strokeWidth="5" />
      </g>
      <path d="M10 56 L22 24 L42 44 Z" {...line} strokeLinejoin="round" />
      <path d="M31 30 Q32 18 42 17 M37 36 Q48 30 56 36" {...line} strokeLinecap="round" />
      <circle cx="49" cy="12" r="4" fill={S} stroke={N} strokeWidth="2" />
      <circle cx="55" cy="25" r="3.5" fill={G} stroke={N} strokeWidth="2" />
      <circle cx="30" cy="10" r="3.5" fill={R} stroke={N} strokeWidth="2" />
    </>
  ),
  mug: (
    <>
      <g transform="translate(2 2)">
        <rect x="13" y="24" width="30" height="28" rx="5" fill={P} />
        <path d="M13 31 H43" stroke={C} strokeWidth="4" />
      </g>
      <rect x="13" y="24" width="30" height="28" rx="5" {...line} />
      <path d="M43 30 H48 A6 6 0 0 1 48 42 H43" {...line} />
      <path d="M22 18 Q19 14 22 10 T22 4 M32 18 Q29 14 32 10 T32 4" {...line} strokeLinecap="round" />
    </>
  ),
  gift: (
    <>
      <g transform="translate(2 2)">
        <rect x="11" y="28" width="42" height="26" fill={G} />
        <rect x="9" y="20" width="46" height="9" fill={G} />
        <rect x="29" y="20" width="6" height="34" fill={R} />
      </g>
      <rect x="11" y="28" width="42" height="26" {...line} />
      <rect x="9" y="20" width="46" height="9" {...line} />
      <path d="M32 20 C24 7 15 14 24 20 M32 20 C40 7 49 14 40 20" {...line} strokeLinecap="round" />
    </>
  ),
  music: (
    <>
      <g transform="translate(2 2)">
        <path d="M23 18 L47 12 V18 L23 24 Z" fill={S} />
        <ellipse cx="18" cy="46" rx="7" ry="5.5" fill={B} />
        <ellipse cx="42" cy="40" rx="7" ry="5.5" fill={B} />
      </g>
      <path d="M24 46 V18 L48 12 V40" {...line} strokeLinejoin="round" />
      <ellipse cx="18" cy="46" rx="7" ry="5.5" {...line} />
      <ellipse cx="42" cy="40" rx="7" ry="5.5" {...line} />
      <path d="M54 52 L56 48 L58 52 L62 52 L59 55" fill="none" stroke={R} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  sock: (
    <>
      <g transform="translate(2 2)">
        <path d="M22 18 H40 V36 L50 44 C56 50 49 59 41 55 L24 44 C22 42 22 40 22 37 Z" fill={R} />
        <rect x="19" y="9" width="24" height="10" rx="3" fill={C} />
      </g>
      <path d="M22 18 H40 V36 L50 44 C56 50 49 59 41 55 L24 44 C22 42 22 40 22 37 Z" {...line} strokeLinejoin="round" />
      <rect x="19" y="9" width="24" height="10" rx="3" {...line} />
      <path d="M22 27 H40" stroke={C} strokeWidth="3" />
      <path d="M44 55 Q45 47 52 46" {...line} />
    </>
  ),
  snowflake: (
    <>
      <circle cx="34" cy="34" r="24" fill={B} />
      <circle cx="32" cy="32" r="24" {...line} />
      <path
        d="M32 14 V50 M16.4 23 L47.6 41 M16.4 41 L47.6 23 M27 16 L32 21 L37 16 M27 48 L32 43 L37 48"
        fill="none"
        stroke={C}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

export function ChristmasIcon({ name }: { name: ChristmasIconName }) {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">
      {icons[name]}
    </svg>
  );
}
