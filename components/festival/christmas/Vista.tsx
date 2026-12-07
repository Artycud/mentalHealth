import type { CSSProperties, ReactNode } from 'react';

import s from './vista.module.css';

/**
 * The view from the Christmas room's window, one for each question: the booth is a
 * walk through Christmas Eve, and the picture changes with every stop. It sits
 * under the question's words, on the left, in the wall; the answers are on the right.
 *
 * Each scene has its own sky, one small thing that moves, and a tint the whole room
 * takes on. Moving to the next question slides the old view out and the new one in,
 * like the camera turning; going back slides the other way.
 *
 * Decorative (aria-hidden): the question's words say where we are.
 */

interface Scene {
  sky: [string, string];
  /** The room's mood: a soft colour laid over the wall. */
  tint: string;
  art: ReactNode;
}

const W = '#FFFFFF';
const CREAM = '#FFF8EC';
const ROOF = '#FFF8EC';
const WOOD = '#b5703e';
const LIT = '#FFD86B';
const GLOW = { filter: 'drop-shadow(0 0 6px #FFC94A)' } as CSSProperties;

/** Snowy ground shared by every scene. */
const Ground = ({ y = 150 }: { y?: number }) => (
  <>
    <path d={`M0 ${y} Q140 ${y - 16} 280 ${y - 4} T560 ${y - 8} V200 H0 Z`} fill="#e9f3fb" />
    <path d={`M0 ${y + 26} Q160 ${y + 10} 320 ${y + 22} T560 ${y + 18} V200 H0 Z`} fill={W} />
  </>
);

const House = ({ x, y, w, h, wood = WOOD, lit = true, chimney = false }: { x: number; y: number; w: number; h: number; wood?: string; lit?: boolean; chimney?: boolean }) => (
  <g>
    {chimney && <rect x={x + w * 0.68} y={y - h * 0.7} width={w * 0.14} height={h * 0.5} fill="#8a5434" />}
    <rect x={x} y={y - h} width={w} height={h} fill={wood} />
    <path d={`M${x - 8} ${y - h + 2} L${x + w / 2} ${y - h - w * 0.4} L${x + w + 8} ${y - h + 2} Z`} fill={ROOF} stroke="#d9c9b0" strokeWidth="2" />
    <g fill={lit ? LIT : '#a9c4d8'} style={lit ? GLOW : undefined}>
      <rect x={x + w * 0.14} y={y - h * 0.62} width={w * 0.22} height={h * 0.28} rx="2" />
      <rect x={x + w * 0.62} y={y - h * 0.62} width={w * 0.22} height={h * 0.28} rx="2" />
    </g>
    <rect x={x + w * 0.4} y={y - h * 0.42} width={w * 0.2} height={h * 0.42} rx={w * 0.1} fill="#7a4425" />
  </g>
);

const Tree = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0 -50 L16 -22 H-16 Z M0 -34 L22 0 H-22 Z" fill="#1c7a45" />
    <path d="M0 -50 L7 -38 H-7 Z" fill={W} />
  </g>
);

const SCENES: Scene[] = [
  // 1 · living room: dusk-warm view of the village, lamps coming on
  {
    sky: ['#ffd9b0', '#fff0d6'],
    tint: 'rgba(255,170,80,0.22)',
    art: (
      <>
        <Ground />
        <House x={70} y={158} w={86} h={56} chimney />
        <House x={210} y={150} w={110} h={70} />
        <House x={380} y={158} w={90} h={58} />
        <Tree x={510} y={160} k={1.2} />
        <Tree x={30} y={165} />
        <g className={s.puff}>
          <circle cx="132" cy="64" r="9" fill="#fff" opacity="0.8" />
          <circle cx="140" cy="48" r="12" fill="#fff" opacity="0.6" />
        </g>
      </>
    ),
  },
  // 2 · the front door: a snowy path out into the street, lamps along it
  {
    sky: ['#9fd2f2', '#e2f3fe'],
    tint: 'rgba(120,190,255,0.18)',
    art: (
      <>
        <Ground y={140} />
        <path d="M250 200 Q290 160 330 150 T470 120 L500 124 Q380 148 350 168 Q318 190 360 200 Z" fill="#dbe9f4" />
        {[300, 380, 450].map((x, i) => (
          <g key={x} transform={`translate(${x} ${150 - i * 14})`}>
            <rect x="-2" y="-40" width="4" height="40" fill="#5a3019" />
            <circle cx="0" cy="-44" r="8" fill={LIT} style={GLOW} className={s.twinkle} />
          </g>
        ))}
        <House x={60} y={150} w={96} h={62} />
        <House x={440} y={130} w={70} h={44} lit={false} />
        <g className={s.walk}>
          <circle cx="170" cy="118" r="7" fill="#E8423F" />
          <path d="M162 156 Q170 126 178 156 Z" fill="#E8423F" />
        </g>
      </>
    ),
  },
  // 3 · the map: a trail through the village and a pin that bobs
  {
    sky: ['#bfe3fa', '#f1faff'],
    tint: 'rgba(160,220,255,0.18)',
    art: (
      <>
        <Ground />
        <House x={50} y={156} w={80} h={52} />
        <House x={300} y={154} w={84} h={54} />
        <Tree x={440} y={160} />
        <Tree x={170} y={162} k={0.9} />
        <path d="M80 190 Q180 168 260 176 T440 150" fill="none" stroke="#E8423F" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
        <g className={s.pin}>
          <path d="M440 130 C420 100 422 80 440 80 C458 80 460 100 440 130 Z" fill="#E8423F" stroke="#1B2B5E" strokeWidth="3" />
          <circle cx="440" cy="98" r="6" fill="#FCF1E6" />
        </g>
      </>
    ),
  },
  // 4 · warm houses: close, golden, chimney smoke curling
  {
    sky: ['#ffc98a', '#ffe9c4'],
    tint: 'rgba(255,190,90,0.28)',
    art: (
      <>
        <Ground y={160} />
        <House x={30} y={170} w={150} h={96} chimney />
        <House x={230} y={172} w={170} h={110} wood="#a5683f" chimney />
        <House x={440} y={170} w={110} h={72} />
        <g className={s.puff}>
          <circle cx="132" cy="44" r="9" fill="#fff" opacity="0.85" />
          <circle cx="142" cy="26" r="12" fill="#fff" opacity="0.7" />
        </g>
        <g className={`${s.puff} ${s.late}`}>
          <circle cx="340" cy="28" r="10" fill="#fff" opacity="0.85" />
          <circle cx="352" cy="10" r="13" fill="#fff" opacity="0.7" />
        </g>
      </>
    ),
  },
  // 5 · the snow square: a snowman, friends, heavier flakes
  {
    sky: ['#d4ecfc', '#ffffff'],
    tint: 'rgba(255,255,255,0.2)',
    art: (
      <>
        <Ground y={140} />
        <Tree x={60} y={150} k={1.3} />
        <Tree x={500} y={150} k={1.2} />
        <g className={s.wobble} transform="translate(280 150)">
          <circle cx="0" cy="-14" r="24" fill={W} stroke="#c9dcec" strokeWidth="2" />
          <circle cx="0" cy="-48" r="17" fill={W} stroke="#c9dcec" strokeWidth="2" />
          <rect x="-10" y="-78" width="20" height="14" fill="#1B2B5E" />
          <rect x="-16" y="-66" width="32" height="4" fill="#1B2B5E" />
          <path d="M0 -50 L16 -46 L0 -44 Z" fill="#FFB511" />
          <circle cx="-6" cy="-54" r="2" fill="#1B2B5E" />
          <circle cx="6" cy="-54" r="2" fill="#1B2B5E" />
          <path d="M-14 -34 H14" stroke="#E8423F" strokeWidth="6" strokeLinecap="round" />
        </g>
        <g className={s.hop}>
          <circle cx="180" cy="124" r="8" fill="#0078BF" />
          <path d="M170 160 Q180 128 190 160 Z" fill="#0078BF" />
        </g>
        <g className={`${s.hop} ${s.late}`}>
          <circle cx="390" cy="124" r="8" fill="#FF48B0" />
          <path d="M380 160 Q390 128 400 160 Z" fill="#FF48B0" />
        </g>
      </>
    ),
  },
  // 6 · the classroom: the school, its clock and a flag
  {
    sky: ['#c9e6f7', '#f3fbff'],
    tint: 'rgba(200,225,255,0.16)',
    art: (
      <>
        <Ground y={150} />
        <rect x="150" y="70" width="260" height="90" fill="#c9553f" />
        <rect x="150" y="62" width="260" height="12" fill={CREAM} />
        <rect x="250" y="20" width="60" height="50" fill="#b5483a" />
        <path d="M242 22 L280 -6 L318 22 Z" fill={ROOF} stroke="#d9c9b0" strokeWidth="2" />
        <circle cx="280" cy="44" r="14" fill={CREAM} stroke="#1B2B5E" strokeWidth="2.5" />
        <path d="M280 44 V34 M280 44 L288 48" stroke="#1B2B5E" strokeWidth="2.5" strokeLinecap="round" />
        <g fill={LIT} style={GLOW} className={s.twinkle}>
          {[172, 214, 306, 348, 382].map((x) => (
            <rect key={x} x={x} y="92" width="16" height="24" rx="2" />
          ))}
        </g>
        <rect x="268" y="120" width="26" height="40" rx="13" fill="#5a3019" />
        <g className={s.flag}>
          <rect x="420" y="30" width="3" height="130" fill="#5a3019" />
          <path d="M423 34 H470 L460 46 L470 58 H423 Z" fill="#E8423F" />
        </g>
        <Tree x={90} y={160} k={1.2} />
        <Tree x={490} y={160} />
      </>
    ),
  },
  // 7 · the drinks shop: awning, a cup sign, steam rising
  {
    sky: ['#ffd6a8', '#fff0d9'],
    tint: 'rgba(255,150,70,0.3)',
    art: (
      <>
        <Ground y={152} />
        <rect x="170" y="60" width="220" height="98" fill="#8a5434" />
        <path d="M160 60 H400 V84 H160 Z" fill="#E8423F" />
        <path d="M160 84 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0" fill="#FFF8EC" />
        <rect x="190" y="98" width="100" height="60" rx="4" fill={LIT} style={GLOW} />
        <path d="M240 98 V158 M190 128 H290" stroke="#5a3019" strokeWidth="3" />
        <rect x="316" y="104" width="52" height="54" rx="4" fill="#5a3019" />
        <g transform="translate(342 130)">
          <path d="M-14 -10 H14 L10 14 H-10 Z" fill="#FF48B0" stroke="#FFF8EC" strokeWidth="2" />
          <path d="M14 -4 q8 0 8 7 q0 7 -8 7" fill="none" stroke="#FFF8EC" strokeWidth="2" />
        </g>
        {[216, 246, 276].map((x, i) => (
          <path key={x} className={s.steam} style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} 52 q-8 -12 0 -22 q8 -10 0 -20`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        ))}
        <Tree x={90} y={160} k={1.1} />
        <Tree x={490} y={160} />
      </>
    ),
  },
  // 8 · Santa's house: a big lit house, magic sparkles, a sleigh crossing the sky
  {
    sky: ['#ffe29a', '#fff6d6'],
    tint: 'rgba(255,215,100,0.32)',
    art: (
      <>
        <Ground y={156} />
        <House x={190} y={166} w={190} h={116} wood="#c9553f" chimney />
        <path d="M200 84 L285 20 L370 84" fill="none" stroke="#FFD66B" strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" />
        <rect x="270" y="130" width="30" height="36" rx="15" fill="#FFD86B" style={GLOW} />
        <g className={s.sleigh}>
          <path d="M0 0 q14 -16 34 -6 l16 0 q-4 12 -24 12 h-26 z" fill="#E8423F" stroke="#1B2B5E" strokeWidth="2" />
          <path d="M-6 14 q30 6 62 0" fill="none" stroke="#1B2B5E" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="68" cy="2" rx="10" ry="6" fill="#B5703E" />
          <path d="M60 -2 L50 -8 M76 -2 L84 -8" stroke="#5a3019" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {[[120, 70], [450, 60], [160, 120], [430, 112]].map(([x, y], i) => (
          <path key={i} className={s.twinkle} style={{ animationDelay: `${i * 0.4}s` }} d={`M${x} ${y - 8} l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z`} fill="#FFD66B" />
        ))}
        <Tree x={90} y={162} k={1.2} />
        <Tree x={480} y={162} k={1.2} />
      </>
    ),
  },
  // 9 · the party: a stage of coloured lights, music notes drifting up
  {
    sky: ['#3a2a78', '#7a3a96'],
    tint: 'rgba(200,120,255,0.26)',
    art: (
      <>
        <rect x="0" y="150" width="560" height="50" fill="#2a1d5c" />
        <path d="M60 20 Q280 70 500 20" fill="none" stroke="#FFD66B" strokeWidth="2.5" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = 90 + i * 55;
          const y = 20 + 50 * Math.sin((i / 7) * Math.PI) * 0.9 + 6;
          return <circle key={i} className={s.party} style={{ animationDelay: `${i * 0.18}s`, fill: ['#E8423F', '#FFD66B', '#7FFFD4', '#FF7EB6'][i % 4] }} cx={x} cy={y} r="8" />;
        })}
        <path d="M120 150 L220 40 L260 150 Z M440 150 L340 40 L300 150 Z" fill="#fff" opacity="0.14" className={s.beam} />
        <rect x="190" y="120" width="180" height="40" rx="6" fill="#4a2f8a" />
        <rect x="190" y="116" width="180" height="8" rx="4" fill="#FF7EB6" />
        <g className={s.dance}>
          <circle cx="250" cy="96" r="9" fill="#FFD66B" />
          <path d="M240 118 Q250 94 260 118 Z" fill="#FFD66B" />
        </g>
        <g className={`${s.dance} ${s.late}`}>
          <circle cx="310" cy="96" r="9" fill="#7FFFD4" />
          <path d="M300 118 Q310 94 320 118 Z" fill="#7FFFD4" />
        </g>
        {[[100, 140], [470, 130], [160, 100]].map(([x, y], i) => (
          <text key={i} className={s.note} style={{ animationDelay: `${i * 0.7}s` }} x={x} y={y} fontSize="26" fill="#FFF8EC" fontFamily="serif">
            ♪
          </text>
        ))}
      </>
    ),
  },
];

/** The soft colour the whole room takes on for this question. */
export function VistaTint({ step }: { step: number }) {
  return (
    <div aria-hidden="true">
      {SCENES.map((sc, i) => (
        <div
          key={i}
          className={s.tint}
          style={{ opacity: i === step ? 1 : 0, background: `radial-gradient(ellipse at 26% 74%, ${sc.tint}, transparent 72%)` }}
        />
      ))}
    </div>
  );
}

/**
 * A window set into the wall under the question: casing, recessed pane, sill with
 * candles, curtains on a rod. It fills the space its parent gives it.
 */
export function Vista({ step }: { step: number }) {
  return (
    <div className={s.slot} aria-hidden="true">
      <div className={s.window}>
        <div className={s.curtain + ' ' + s.curtainL} />
        <div className={s.curtain + ' ' + s.curtainR} />
        <div className={s.rod} />
        <div className={s.casing}>
          <div className={s.glass}>
            {SCENES.map((sc, i) => (
              <div
                key={i}
                className={`${s.scene} ${i === step ? s.current : i < step ? s.past : s.future}`}
                style={{ background: `linear-gradient(180deg, ${sc.sky[0]}, ${sc.sky[1]})` }}
              >
                <svg viewBox="0 0 560 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
                  {sc.art}
                </svg>
              </div>
            ))}
            <div className={s.sheen} />
            <div className={s.mullion} />
            <div className={s.recess} />
          </div>
        </div>
        <div className={s.sill} />
        <svg className={s.things} viewBox="0 0 150 40">
          <rect x="14" y="14" width="12" height="26" rx="2" fill="#FFF8EC" />
          <ellipse cx="20" cy="9" rx="4" ry="7" fill="#FFD66B" className={s.twinkle} style={{ filter: 'drop-shadow(0 0 5px #FFC94A)' }} />
          <rect x="34" y="22" width="10" height="18" rx="2" fill="#E8423F" />
          <ellipse cx="39" cy="17" rx="3.5" ry="6" fill="#FFD66B" className={s.twinkle} style={{ filter: 'drop-shadow(0 0 5px #FFC94A)', animationDelay: '-1s' }} />
          <circle cx="68" cy="30" r="10" fill="#E8423F" />
          <rect x="65" y="17" width="6" height="4" fill="#FFD66B" />
          <circle cx="65" cy="27" r="3" fill="#fff" opacity="0.6" />
          <path d="M92 40 L102 14 L112 40 Z M96 30 L108 30" fill="#1c7a45" />
          <path d="M96 40 L102 24 L108 40 Z" fill="#27ad62" />
          <circle cx="102" cy="12" r="3.5" fill="#FFD66B" />
        </svg>
      </div>
    </div>
  );
}
