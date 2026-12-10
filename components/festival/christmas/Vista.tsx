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
  // 2 · "your energy like the tree's lights": a big tree, its bulbs blinking
  {
    sky: ['#2f4f86', '#6f93c4'],
    tint: 'rgba(120,190,255,0.18)',
    art: (
      <>
        <Ground y={168} />
        <Tree x={70} y={170} k={1.1} />
        <Tree x={494} y={170} />
        <rect x="270" y="164" width="20" height="18" fill="#8a5434" />
        <path d="M280 14 L338 76 H312 L362 124 H332 L386 168 H174 L228 124 H198 L248 76 H222 Z" fill="#1c7a45" />
        {[[272, 48], [296, 68], [258, 82], [290, 100], [322, 112], [240, 114], [268, 130], [214, 152], [256, 158], [306, 148], [348, 156]].map(([x, y], i) => (
          <circle key={i} className={s.twinkle} style={{ animationDelay: `${i * 0.3}s`, ...GLOW }} cx={x} cy={y} r="6" fill={['#FFD66B', '#E8423F', '#9EF0B8'][i % 3]} />
        ))}
        <path d="M280 2 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 Z" fill="#FFD66B" style={GLOW} />
      </>
    ),
  },
  // 3 · "your head like present wrapping": a table of boxes, paper and loose ribbon
  {
    sky: ['#bfe3fa', '#f1faff'],
    tint: 'rgba(160,220,255,0.18)',
    art: (
      <>
        <rect width="560" height="200" fill="#cfe6df" />
        <rect y="152" width="560" height="48" fill="#b5703e" />
        <rect y="152" width="560" height="7" fill="#8a5434" />
        {[
          [70, 100, 72, 52, '#E8423F', '#FFD66B'],
          [150, 118, 50, 34, '#0078BF', '#FFF8EC'],
          [232, 92, 88, 60, '#2BB673', '#E8423F'],
          [250, 56, 52, 36, '#FF48B0', '#FFD66B'],
          [336, 112, 56, 40, '#FFB511', '#0078BF'],
        ].map(([x, y, w, h, box, tie]) => (
          <g key={`${x}-${y}`}>
            <rect x={x as number} y={y as number} width={w as number} height={h as number} fill={box as string} />
            <rect x={(x as number) + (w as number) / 2 - 5} y={y as number} width="10" height={h as number} fill={tie as string} />
          </g>
        ))}
        <rect x="408" y="130" width="100" height="22" rx="11" fill="#FFF8EC" stroke="#d9c9b0" strokeWidth="2" />
        <circle cx="497" cy="141" r="6" fill="#d9c9b0" />
        <circle cx="46" cy="142" r="12" fill="none" stroke="#E8423F" strokeWidth="7" />
        <path d="M46 154 C90 190 130 150 190 176 S300 150 340 182 S440 160 500 180" fill="none" stroke="#E8423F" strokeWidth="5" strokeLinecap="round" />
        <g className={s.pin}>
          <path d="M276 40 c-18 -22 -34 -4 -12 6 M276 40 c18 -22 34 -4 12 6" fill="none" stroke="#E8423F" strokeWidth="6" strokeLinecap="round" />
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
  // 6 · "where you stand at the party": dance floor, snack table, sofa by a tree, curtain
  {
    sky: ['#ffd0c2', '#fff0e6'],
    tint: 'rgba(255,140,150,0.2)',
    art: (
      <>
        <rect width="560" height="200" fill="#f4c9b8" />
        <rect y="158" width="560" height="42" fill="#c98a52" />
        <path d="M0 22 Q140 46 280 22 T560 22" fill="none" stroke="#1c7a45" strokeWidth="7" strokeLinecap="round" />
        {[30, 110, 190, 270, 350, 430, 510].map((x, i) => (
          <circle key={x} className={s.twinkle} style={{ animationDelay: `${i * 0.25}s` }} cx={x} cy={i % 2 ? 40 : 32} r="4" fill={['#FFD66B', '#E8423F', '#9EF0B8'][i % 3]} />
        ))}
        {/* sofa beside a tree */}
        <Tree x={100} y={160} k={1.6} />
        <rect x="108" y="122" width="72" height="30" rx="10" fill="#0078BF" />
        <rect x="102" y="142" width="84" height="22" rx="8" fill="#005f99" />
        {/* dance floor */}
        <ellipse cx="248" cy="174" rx="62" ry="14" fill="#FF7EB6" opacity="0.7" />
        <g className={s.dance}>
          <circle cx="228" cy="132" r="10" fill="#ffd0a0" />
          <path d="M214 172 Q228 124 242 172 Z" fill="#E8423F" />
        </g>
        <g className={`${s.dance} ${s.late}`}>
          <circle cx="268" cy="132" r="10" fill="#ffd0a0" />
          <path d="M254 172 Q268 124 282 172 Z" fill="#2BB673" />
        </g>
        {/* snacks and drinks */}
        <rect x="326" y="136" width="104" height="10" rx="2" fill="#FFF8EC" />
        <path d="M336 146 V174 M420 146 V174" stroke="#8a5434" strokeWidth="6" />
        <rect x="340" y="114" width="16" height="22" rx="3" fill="#E8423F" />
        <circle cx="378" cy="129" r="7" fill="#b5703e" />
        <circle cx="393" cy="129" r="7" fill="#c98250" />
        <rect x="406" y="120" width="12" height="16" rx="3" fill="#FFD66B" />
        {/* the way out, behind a curtain */}
        <rect x="462" y="66" width="62" height="96" fill="#6b3d22" />
        <path d="M454 62 H500 Q492 112 470 128 Q486 146 480 164 H454 Z" fill="#a81e1e" />
        <circle cx="514" cy="116" r="4" fill="#FFD66B" />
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
  // 8 · the party: a stage of coloured lights, music notes drifting up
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
  // 9 · Santa's house: a big lit house, magic sparkles, a sleigh crossing the sky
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
