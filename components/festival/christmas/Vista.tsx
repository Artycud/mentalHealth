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
  // 1 · "which object are you this year?": a mantel of cosy things, a "?" bobbing above
  {
    sky: ['#ffd9b0', '#fff0d6'],
    tint: 'rgba(255,170,80,0.22)',
    art: (
      <>
        <rect width="560" height="200" fill="#f6cf9f" />
        <rect y="150" width="560" height="50" fill="#c98a52" />
        <path d="M0 40 Q140 70 280 40 T560 40" fill="none" stroke="#1c7a45" strokeWidth="9" strokeLinecap="round" />
        {[40, 120, 200, 280, 360, 440, 520].map((x, i) => (
          <circle key={x} className={s.twinkle} style={{ animationDelay: `${i * 0.3}s` }} cx={x} cy={i % 2 ? 60 : 50} r="4.5" fill={['#FFD66B', '#E8423F', '#9EF0B8'][i % 3]} />
        ))}
        <rect x="40" y="130" width="480" height="12" rx="3" fill="#8a5434" />
        <rect x="40" y="142" width="480" height="5" fill="#000" opacity="0.12" />
        {/* a mug, a teddy, a snow globe, a candle, a present, a bell, books */}
        <rect x="64" y="102" width="30" height="28" rx="4" fill="#FF48B0" />
        <path d="M94 108 q14 0 14 10 q0 10 -14 10" fill="none" stroke="#FF48B0" strokeWidth="5" />
        <circle cx="150" cy="116" r="15" fill="#b5703e" />
        <circle cx="150" cy="94" r="12" fill="#c98250" />
        <circle cx="141" cy="84" r="5" fill="#b5703e" />
        <circle cx="159" cy="84" r="5" fill="#b5703e" />
        <circle cx="146" cy="93" r="1.8" fill="#1B2B5E" />
        <circle cx="154" cy="93" r="1.8" fill="#1B2B5E" />
        <path d="M143 106 H157" stroke="#E8423F" strokeWidth="4" />
        <circle cx="228" cy="104" r="25" fill="#cfe9fb" opacity="0.9" stroke="#fff" strokeWidth="2" />
        <path d="M228 86 l8 14 h-16 Z M228 94 l11 18 h-22 Z" fill="#1c7a45" />
        <rect x="212" y="124" width="32" height="8" rx="2" fill="#E8423F" />
        <rect x="296" y="96" width="14" height="34" rx="2" fill="#FFF8EC" />
        <ellipse cx="303" cy="90" rx="4.5" ry="8" fill="#FFD66B" className={s.twinkle} style={GLOW} />
        <rect x="350" y="104" width="38" height="26" fill="#E8423F" />
        <rect x="364" y="104" width="10" height="26" fill="#FFD66B" />
        <path d="M369 104 q-14 -16 -18 -4 q4 6 18 4 q14 2 18 -4 q-4 -12 -18 4 Z" fill="#FFD66B" />
        <path d="M438 128 q0 -26 14 -26 q14 0 14 26 Z" fill="#FFD66B" stroke="#b8892a" strokeWidth="2" />
        <circle cx="452" cy="130" r="4" fill="#b8892a" />
        <rect x="488" y="114" width="40" height="8" fill="#2BB673" />
        <rect x="484" y="122" width="44" height="8" fill="#0078BF" />
        <g className={s.pin}>
          <circle cx="290" cy="42" r="22" fill="#fff" stroke="#1B2B5E" strokeWidth="3" />
          <circle cx="262" cy="70" r="5" fill="#fff" stroke="#1B2B5E" strokeWidth="2" />
          <text x="290" y="52" textAnchor="middle" fontSize="30" fontWeight="700" fill="#E8423F" fontFamily="sans-serif">?</text>
        </g>
      </>
    ),
  },
  // 2 · "your energy like a phone's battery": a big battery charging off a candy-cane cable
  {
    sky: ['#9fd2f2', '#e2f3fe'],
    tint: 'rgba(120,190,255,0.18)',
    art: (
      <>
        <Ground y={160} />
        <Tree x={60} y={168} k={1.3} />
        <Tree x={510} y={168} k={1.2} />
        <path d="M30 120 Q80 100 130 112" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <path d="M30 120 Q80 100 130 112" fill="none" stroke="#E8423F" strokeWidth="9" strokeDasharray="9 9" strokeLinecap="round" />
        <rect x="128" y="62" width="300" height="100" rx="20" fill="#FFF8EC" stroke="#1B2B5E" strokeWidth="5" />
        <rect x="428" y="94" width="20" height="36" rx="6" fill="#1B2B5E" />
        {['#E8423F', '#FF8A3D', '#FFD66B', '#9ad96f', '#2BB673'].map((c, i) => (
          <rect key={c} className={s.charge} style={{ animationDelay: `${i * 0.45}s` }} x={146 + i * 54} y={78} width="44" height="68" rx="8" fill={c} />
        ))}
        <path d="M284 40 l-18 30 h14 l-6 26 l22 -34 h-14 Z" transform="translate(0 -22)" fill="#FFD66B" stroke="#b8892a" strokeWidth="2" className={s.twinkle} />
        {[150, 210, 270, 330, 390].map((x, i) => (
          <circle key={x} className={s.twinkle} style={{ animationDelay: `${i * 0.3}s` }} cx={x} cy={58} r="4" fill={['#FFD66B', '#E8423F', '#9EF0B8'][i % 3]} />
        ))}
      </>
    ),
  },
  // 3 · "your head like a screen": a monitor in a Santa hat, tabs open, a loader spinning
  {
    sky: ['#bfe3fa', '#f1faff'],
    tint: 'rgba(160,220,255,0.18)',
    art: (
      <>
        <Ground y={168} />
        <Tree x={64} y={170} k={1.3} />
        <Tree x={506} y={170} k={1.2} />
        <g transform="translate(50 47) scale(0.82)">
        <rect x="236" y="150" width="88" height="10" rx="3" fill="#8a5434" />
        <rect x="262" y="136" width="36" height="16" fill="#6b3d22" />
        <rect x="140" y="24" width="280" height="116" rx="12" fill="#1B2B5E" />
        <rect x="150" y="34" width="260" height="96" rx="4" fill="#FFF8EC" />
        <rect x="150" y="34" width="260" height="16" fill="#e6d6bd" />
        <rect x="156" y="38" width="56" height="12" rx="3" fill="#E8423F" />
        <rect x="216" y="38" width="56" height="12" rx="3" fill="#2BB673" />
        <rect x="276" y="38" width="56" height="12" rx="3" fill="#FFD66B" />
        <rect x="336" y="38" width="56" height="12" rx="3" fill="#0078BF" />
        <circle className={s.spin} cx="280" cy="90" r="22" fill="none" stroke="#E8423F" strokeWidth="7" strokeDasharray="30 108" strokeLinecap="round" />
        <rect x="166" y="64" width="62" height="6" rx="3" fill="#d9c9b0" />
        <rect x="166" y="78" width="46" height="6" rx="3" fill="#d9c9b0" />
        <rect x="334" y="64" width="62" height="6" rx="3" fill="#d9c9b0" />
        <rect x="350" y="78" width="46" height="6" rx="3" fill="#d9c9b0" />
        <path d="M382 28 L420 -4 L440 34 Z" fill="#E8423F" />
        <path d="M376 32 Q408 40 444 30" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="422" cy="-4" r="9" fill="#fff" />
        </g>
      </>
    ),
  },
  // 4 · "time with family": a cutaway house, a family round a lit table
  {
    sky: ['#ffc98a', '#ffe9c4'],
    tint: 'rgba(255,190,90,0.28)',
    art: (
      <>
        <Ground y={166} />
        <rect x="360" y="14" width="26" height="46" fill="#8a5434" />
        <g className={s.puff}>
          <circle cx="373" cy="10" r="9" fill="#fff" opacity="0.85" />
          <circle cx="381" cy="-8" r="12" fill="#fff" opacity="0.7" />
        </g>
        <rect x="130" y="62" width="300" height="104" fill="#b5703e" />
        <path d="M112 66 L280 4 L448 66 Z" fill={ROOF} stroke="#d9c9b0" strokeWidth="3" />
        <path d="M130 70 H430" stroke="#FFF8EC" strokeWidth="6" strokeDasharray="1 11" strokeLinecap="round" />
        <rect x="150" y="82" width="260" height="84" rx="4" fill="#ffd978" style={GLOW} />
        <rect x="190" y="132" width="180" height="9" rx="2" fill="#8a5434" />
        <path d="M204 141 V166 M356 141 V166" stroke="#6b3d22" strokeWidth="6" />
        <ellipse cx="280" cy="128" rx="22" ry="8" fill="#c9553f" />
        {[256, 304].map((x, i) => (
          <g key={x}>
            <rect x={x - 3} y="112" width="6" height="16" fill="#FFF8EC" />
            <ellipse cx={x} cy="108" rx="3" ry="5" fill="#E8423F" className={s.twinkle} style={{ animationDelay: `${i * 0.6}s` }} />
          </g>
        ))}
        {[
          [176, '#E8423F'],
          [226, '#0078BF'],
          [334, '#FF48B0'],
          [384, '#2BB673'],
        ].map(([x, c], i) => (
          <g key={x as number} className={s.hop} style={{ animationDelay: `${i * 0.28}s` }}>
            <circle cx={x as number} cy="110" r="10" fill="#ffd0a0" />
            <path d={`M${(x as number) - 14} 134 Q${x} 100 ${(x as number) + 14} 134 Z`} fill={c as string} />
          </g>
        ))}
        <Tree x={64} y={172} k={1.3} />
        <Tree x={500} y={172} k={1.2} />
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
  // 6 · "where you sit in class": rows of desks, one seat glowing with a star above
  {
    sky: ['#c9e6f7', '#f3fbff'],
    tint: 'rgba(200,225,255,0.16)',
    art: (
      <>
        <rect width="560" height="200" fill="#cfe6df" />
        <rect y="168" width="560" height="32" fill="#c98a52" />
        <path d="M0 22 Q140 46 280 22 T560 22" fill="none" stroke="#1c7a45" strokeWidth="7" strokeLinecap="round" />
        {[30, 110, 190, 270, 350, 430, 510].map((x, i) => (
          <circle key={x} className={s.twinkle} style={{ animationDelay: `${i * 0.25}s` }} cx={x} cy={i % 2 ? 40 : 32} r="4" fill={['#FFD66B', '#E8423F', '#9EF0B8'][i % 3]} />
        ))}
        <rect x="170" y="52" width="220" height="62" rx="4" fill="#1f5a3c" stroke="#8a5434" strokeWidth="6" />
        <path d="M280 62 l14 22 h-28 Z M280 72 l18 28 h-36 Z" fill="#fff" opacity="0.85" />
        <path d="M200 100 H250 M310 100 H360" stroke="#fff" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
        {[0, 1].map((row) =>
          [0, 1, 2, 3, 4].map((col) => {
            const x = 90 + col * 95 + row * 24;
            const y = 124 + row * 36;
            const me = row === 1 && col === 2;
            return (
              <g key={`${row}-${col}`}>
                <rect x={x} y={y + 12} width="54" height="8" rx="2" fill={me ? '#FFD66B' : '#fff8ec'} style={me ? GLOW : undefined} />
                <path d={`M${x + 8} ${y + 20} V${y + 34} M${x + 46} ${y + 20} V${y + 34}`} stroke="#8a5434" strokeWidth="4" />
                <rect x={x + 10} y={y - 4} width="34" height="14" rx="4" fill={me ? '#E8423F' : ['#0078BF', '#2BB673', '#FF48B0'][col % 3]} opacity={me ? 1 : 0.9} />
              </g>
            );
          }),
        )}
        <g className={s.pin} style={{ filter: 'drop-shadow(0 0 6px #FFC94A)' }}>
          <path d="M280 96 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 Z" transform="translate(40 0)" fill="#FFD66B" stroke="#b8892a" strokeWidth="2" />
        </g>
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
        {[[214, '#E8423F', 26], [258, '#0078BF', 34], [314, '#2BB673', 28]].map(([x, c, w], i) => (
          <g key={x as number} className={s.hop} style={{ animationDelay: `${i * 0.35}s` }}>
            <rect x={x as number} y={190 - (w as number)} width={w as number} height={w as number} fill={c as string} />
            <rect x={(x as number) + (w as number) / 2 - 3} y={190 - (w as number)} width="6" height={w as number} fill="#FFD66B" />
          </g>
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
                <svg viewBox="0 0 560 200" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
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
