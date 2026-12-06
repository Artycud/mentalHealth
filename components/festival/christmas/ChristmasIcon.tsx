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
const T = '#D9A066';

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
  battery: (
    <>
      <g transform="translate(2 2)">
        <rect x="9" y="21" width="24" height="22" rx="2" fill={G} />
      </g>
      <rect x="6" y="18" width="46" height="28" rx="6" {...line} />
      <rect x="52" y="26" width="6" height="12" rx="2" fill={N} />
      <path d="M40 22 L34 33 H41 L37 42" fill="none" stroke={R} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  laptop: (
    <>
      <g transform="translate(2 2)">
        <rect x="12" y="14" width="40" height="27" rx="3" fill={B} />
        <path d="M6 45 H58 L54 51 H10 Z" fill={S} />
      </g>
      <rect x="12" y="14" width="40" height="27" rx="3" {...line} />
      <path d="M6 45 H58 L54 51 H10 Z" {...line} strokeLinejoin="round" />
      <path d="M17 20 H24 M28 20 H35 M39 20 H46" stroke={C} strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="31" r="5" fill="none" stroke={C} strokeWidth="2.5" strokeDasharray="22 10" />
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
  seat: (
    <>
      <g transform="translate(2 2)">
        <rect x="6" y="20" width="32" height="7" rx="1.5" fill={S} />
        <rect x="38" y="34" width="18" height="6" rx="1.5" fill={B} />
      </g>
      <rect x="6" y="20" width="32" height="7" rx="1.5" {...line} />
      <path d="M10 27 V54 M34 27 V54" stroke={N} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="38" y="34" width="18" height="6" rx="1.5" {...line} />
      <path d="M54 34 V14 M41 40 V54 M53 40 V54" stroke={N} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M14 14 L16 10 L18 14 L22 14 L19 17 L20 21" fill="none" stroke={R} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
  fireplace: (
    <>
      <g transform="translate(2 2)">
        <rect x="8" y="18" width="48" height="38" fill={R} />
        <path d="M18 56 V39 A14 14 0 0 1 46 39 V56 Z" fill={N} />
        <path d="M32 54 C22 50 26 41 30 36 C30 42 34 42 33 34 C40 40 43 50 32 54 Z" fill={S} />
      </g>
      <rect x="8" y="18" width="48" height="38" {...line} />
      <path d="M18 56 V39 A14 14 0 0 1 46 39 V56" {...line} />
      <path d="M8 28 H15 M49 28 H56 M8 40 H15 M49 40 H56" stroke={C} strokeWidth="2" />
      <rect x="4" y="12" width="56" height="7" rx="1.5" fill={C} stroke={N} strokeWidth="2.5" />
    </>
  ),
  reindeer: (
    <>
      <path d="M21 31 L11 28 L19 36 Z" fill={T} stroke={N} strokeWidth="2" strokeLinejoin="round" />
      <path d="M43 31 L53 28 L45 36 Z" fill={T} stroke={N} strokeWidth="2" strokeLinejoin="round" />
      <g transform="translate(2 2)">
        <ellipse cx="32" cy="38" rx="13" ry="15" fill={T} />
        <circle cx="32" cy="50" r="5" fill={R} />
      </g>
      <ellipse cx="32" cy="38" rx="13" ry="15" {...line} />
      <path d="M25 25 C21 18 15 16 13 8 M18 17 L11 18 M39 25 C43 18 49 16 51 8 M46 17 L53 18" {...line} strokeLinecap="round" />
      <circle cx="27" cy="36" r="2" fill={N} />
      <circle cx="37" cy="36" r="2" fill={N} />
      <circle cx="32" cy="50" r="5" {...line} />
    </>
  ),
  candle: (
    <>
      <g transform="translate(2 2)">
        <rect x="24" y="24" width="16" height="30" fill={C} />
        <path d="M24 31 L40 27 M24 39 L40 35 M24 47 L40 43" stroke={R} strokeWidth="3" />
        <path d="M32 5 C26 13 28 19 32 20 C36 19 38 13 32 5 Z" fill={S} />
        <path d="M10 56 C12 50 18 50 21 54 C17 58 13 58 10 56 Z M54 56 C52 50 46 50 43 54 C47 58 51 58 54 56 Z" fill={G} />
      </g>
      <rect x="24" y="24" width="16" height="30" {...line} />
      <path d="M32 5 C26 13 28 19 32 20 C36 19 38 13 32 5 Z" fill="none" stroke={N} strokeWidth="2" />
      <path d="M32 20 V24 M14 56 H50" stroke={N} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  bell: (
    <>
      <g transform="translate(2 2)">
        <path d="M32 12 C20 12 18 24 18 34 C18 40 14 44 12 46 H52 C50 44 46 40 46 34 C46 24 44 12 32 12 Z" fill={S} />
        <circle cx="32" cy="50" r="4.5" fill={R} />
      </g>
      <path d="M32 12 C20 12 18 24 18 34 C18 40 14 44 12 46 H52 C50 44 46 40 46 34 C46 24 44 12 32 12 Z" {...line} strokeLinejoin="round" />
      <circle cx="32" cy="50" r="4.5" {...line} />
      <path d="M28 12 Q32 5 36 12" {...line} />
      <path d="M8 22 L4 18 M7 30 L2 30 M56 22 L60 18 M57 30 L62 30" stroke={N} strokeWidth="2.5" strokeLinecap="round" />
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
