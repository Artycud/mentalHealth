import type { CSSProperties, ReactNode } from 'react';

import s from './scene.module.css';

/**
 * The Christmas booth's room, drawn for the kiosk's 1180 × 820 stage
 * (app/booth/kiosk/ChristmasKiosk): a tartan wall and a red carpet, an arched
 * window onto a snowy gingerbread village, a pine garland with nine stockings
 * (one per question), the tree, and snow falling.
 *
 * All decorative (aria-hidden): the words on the stage say everything.
 */

export type Screen = 'idle' | 'quiz' | 'result';

/** Where the stockings hang: the garland's nine hooks. */
/** `width` is the stage's width: 1180 on an iPad Air, wider on a 16:9 screen. */
export const hookX = (i: number, width = 1180) => 74 + (i * (width - 148)) / 8;

/* A seeded random, so the server and the browser scatter the snow the same way. */
let seed = 11;
const rnd = () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};
interface Flake {
  x: number;
  size: number;
  opacity: number;
  dx: number;
  rest: number;
  duration: number;
  delay: number;
}
const flake = (width: number, size: [number, number], opacity: [number, number], speed: [number, number]): Flake => ({
  x: Math.round(rnd() * width),
  size: Math.round(size[0] + rnd() * (size[1] - size[0])),
  opacity: Number((opacity[0] + rnd() * (opacity[1] - opacity[0])).toFixed(2)),
  dx: Math.round(-50 + rnd() * 100),
  rest: Math.round(rnd() * 780),
  duration: Number((speed[0] + rnd() * (speed[1] - speed[0])).toFixed(1)),
  delay: -Number((rnd() * 18).toFixed(1)),
});
const ROOM_FLAKES = Array.from({ length: 16 }, () => flake(1180, [3, 7], [0.55, 0.95], [10, 18]));
const NEAR_FLAKES = Array.from({ length: 8 }, () => flake(1180, [8, 14], [0.7, 0.7], [6, 10]));
const WINDOW_FLAKES = Array.from({ length: 40 }, () => flake(420, [2, 6], [0.7, 1], [6, 12]));

const flakeStyle = (f: Flake, width = 1180) =>
  ({
    left: `${(f.x / width) * 100}%`,
    width: f.size,
    height: f.size,
    opacity: f.opacity,
    '--dx': `${f.dx}px`,
    '--ry': `${f.rest}px`,
    animationDuration: `${f.duration}s`,
    animationDelay: `${f.delay}s`,
  }) as CSSProperties;

/** The garland's curve: hung at each hook (y 14), sagging to y 29 between. */
function garlandPath(w: number) {
  let d = `M -20 8 Q 25 26 ${hookX(0, w)} 14`;
  for (let i = 0; i < 8; i += 1) d += ` Q ${(hookX(i, w) + hookX(i + 1, w)) / 2} 44 ${hookX(i + 1, w)} 14`;
  return `${d} Q ${w - 25} 26 ${w + 20} 8`;
}
const garlandY = (x: number, w: number) => {
  if (x < hookX(0, w) || x > hookX(8, w)) return 18;
  const step = (w - 148) / 8;
  const u = ((x - hookX(0, w)) % step) / step;
  return Math.round(14 + 60 * u * (1 - u));
};
const LIGHT_COLOURS = ['#FFE9A8', '#FF8A7A', '#9EF0B8'];
const lightsFor = (w: number) =>
  Array.from({ length: Math.floor((w - 34) / 74) + 1 }, (_, i) => {
    const x = 34 + i * 74;
    return { x, y: garlandY(x + 4, w) + 6, colour: LIGHT_COLOURS[i % 3], delay: `${(-i * 0.31).toFixed(2)}s` };
  });
const STRING = [6, 20, 32, 20, 6, 20, 32, 20, 6];

/** The wall's furniture: floor, window, light, garland, out-of-focus boughs. */
/** `bare` leaves out the arched window and its daylight: the TV pages have their own things on the wall. */
export function Room({ screen, width = 1180, bare = false }: { screen: Screen; width?: number; bare?: boolean }) {
  const idle = screen === 'idle';
  const garland = garlandPath(width);
  const lights = lightsFor(width);
  // Only the start screen has things standing on the carpet; elsewhere it is a slim strip.
  const slim = !idle;
  return (
    <div aria-hidden="true">
      <span className={s.bokeh} style={{ left: -70, top: 690, width: 170, height: 170, background: 'rgba(255,214,107,0.9)' }} />
      <span
        className={s.bokeh}
        style={{ right: -30, top: 600, width: 140, height: 140, background: 'rgba(255,150,90,0.8)', animationDelay: '-4s' }}
      />
      <div className={`${s.floor} ${slim ? s.floorSlim : ''}`} />
      <div className={`${s.baseboard} ${slim ? s.baseboardSlim : ''}`} />

      <div className={s.frame}>
      {!bare && (
      <>
      <div className={`${s.window} ${idle ? '' : s.windowSoft}`}>
        <div className={s.glass}>
          <div className={s.sun} />
          <Village />
          {WINDOW_FLAKES.map((f, i) => (
            <span key={i} className={`${s.flake} ${s.flakeOutside}`} style={flakeStyle(f, 420)} />
          ))}
          <div className={s.sheen} />
          <div className={s.barV} />
          <div className={s.barH} />
        </div>
        <div className={s.sill} />
      </div>

      <div className={s.shaft} style={{ opacity: idle ? 1 : 0.45 }} />
      <div className={s.scrim} style={{ opacity: idle ? 0 : 1 }} />
      </>
      )}
      </div>

      <div className={s.garlandBar} />
      <div className={`${s.frame} ${s.hung}`}>
      <svg className={s.garland} style={{ width }} viewBox={`0 0 ${width} 80`}>
        <path d={garland} fill="none" stroke="#0a3f21" strokeWidth="32" strokeLinecap="round" />
        <path d={garland} fill="none" stroke="#17703d" strokeWidth="24" strokeDasharray="2 4" strokeLinecap="round" />
        <path d={garland} fill="none" stroke="#2bb673" strokeWidth="12" strokeDasharray="1 7" strokeLinecap="round" />
        <path d={garland} fill="none" stroke="#FFD66B" strokeWidth="2.5" strokeDasharray="1 11" strokeLinecap="round" />
      </svg>
      {Array.from({ length: 9 }, (_, i) => (
        <svg key={i} className={s.bow} style={{ left: hookX(i, width) - 15 }} viewBox="0 0 30 24">
          <path
            d="M15 11 C9 1 1 3 4 11 C6 17 11 15 15 11 Z M15 11 C21 1 29 3 26 11 C24 17 19 15 15 11 Z"
            fill="#E8423F"
            stroke="#7d1c1c"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M13 13 L9 23 M17 13 L21 23" stroke="#E8423F" strokeWidth="4" strokeLinecap="round" />
          <circle cx="15" cy="11" r="3.5" fill="#FFD66B" />
        </svg>
      ))}
      {lights.map((l) => (
        <span
          key={l.x}
          className={`${s.light} ${s.twinkle}`}
          style={{ left: l.x, top: l.y, background: l.colour, boxShadow: `0 0 10px 3px ${l.colour}`, animationDelay: l.delay }}
        />
      ))}
      </div>
      <Bough className={s.boughLeft} bauble="#E8423F" />
      <Bough className={s.boughRight} bauble="#FFD66B" />
      <div className={s.vignette} />
    </div>
  );
}

function Village() {
  return (
    <svg className={s.village} viewBox="0 0 420 210">
      <path d="M0 112 Q80 82 160 102 T320 92 T420 100 V210 H0 Z" fill="#e6f2fb" />
      <path d="M22 112 l10 -26 l10 26 Z M48 108 l8 -20 l8 20 Z M352 104 l10 -26 l10 26 Z M380 108 l8 -20 l8 20 Z" fill="#9dbfd8" />
      <rect x="40" y="130" width="72" height="50" fill="#a5683f" />
      <path d="M30 132 L76 96 L122 132 Z" fill="#FFF8EC" stroke="#d9c9b0" strokeWidth="2" />
      <path d="M34 132 L118 132" stroke="#FFF8EC" strokeWidth="6" strokeDasharray="1 9" strokeLinecap="round" />
      <rect x="152" y="116" width="92" height="64" fill="#b5703e" />
      <rect x="214" y="80" width="14" height="26" fill="#8a5434" />
      <path d="M140 118 L198 74 L256 118 Z" fill="#FFF8EC" stroke="#d9c9b0" strokeWidth="2" />
      <rect x="292" y="134" width="82" height="46" fill="#9a5a33" />
      <path d="M282 136 L333 100 L384 136 Z" fill="#FFF8EC" stroke="#d9c9b0" strokeWidth="2" />
      <g fill="#FFD86B" style={{ filter: 'drop-shadow(0 0 6px #FFC94A)' }}>
        <rect x="52" y="144" width="14" height="14" rx="2" />
        <rect x="86" y="144" width="14" height="14" rx="2" />
        <rect x="166" y="132" width="16" height="16" rx="2" />
        <rect x="214" y="132" width="16" height="16" rx="2" />
        <rect x="190" y="152" width="16" height="28" rx="8" />
        <rect x="306" y="146" width="14" height="14" rx="2" />
        <rect x="346" y="146" width="14" height="14" rx="2" />
      </g>
      <path d="M112 140 Q132 150 152 140 M244 136 Q268 148 292 140" fill="none" stroke="#5a3019" strokeWidth="1.5" />
      <circle cx="122" cy="144" r="2.5" fill="#E8423F" />
      <circle cx="134" cy="146" r="2.5" fill="#FFD66B" />
      <circle cx="144" cy="143" r="2.5" fill="#2BB673" />
      <circle cx="256" cy="141" r="2.5" fill="#FFD66B" />
      <circle cx="270" cy="144" r="2.5" fill="#E8423F" />
      <circle cx="282" cy="142" r="2.5" fill="#2BB673" />
      <path d="M0 176 Q120 162 220 172 T420 168 V210 H0 Z" fill="#FFFFFF" />
    </svg>
  );
}

function Bough({ className, bauble }: { className: string; bauble: string }) {
  return (
    <svg className={`${s.bough} ${className}`} viewBox="0 0 270 180">
      <path d="M0 46 Q120 76 250 64" fill="none" stroke="#08361c" strokeWidth="44" strokeLinecap="round" />
      <path d="M0 46 Q120 76 250 64" fill="none" stroke="#156334" strokeWidth="34" strokeDasharray="3 6" strokeLinecap="round" />
      <path d="M20 100 Q100 110 186 140" fill="none" stroke="#08361c" strokeWidth="28" strokeLinecap="round" />
      <path d="M20 100 Q100 110 186 140" fill="none" stroke="#1e8449" strokeWidth="20" strokeDasharray="3 6" strokeLinecap="round" />
      <circle cx="176" cy="114" r="22" fill={bauble} />
      <circle cx="168" cy="106" r="7" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
}

/** Snow in the room: a back layer behind the words, or a few big soft flakes in front. */
export function FallingSnow({ near = false }: { near?: boolean }) {
  return (
    <div aria-hidden="true">
      {(near ? NEAR_FLAKES : ROOM_FLAKES).map((f, i) => (
        <span key={i} className={`${s.flake} ${near ? s.flakeNear : ''}`} style={flakeStyle(f)} />
      ))}
    </div>
  );
}

/**
 * The nine stockings: answered ones hold a present, the current one swings and
 * glows, the rest wait as outlines. On the start and result screens all are full.
 */
export function Stockings({ screen, step, width = 1180 }: { screen: Screen; step: number; width?: number }) {
  return (
    <div className={s.hung} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const quiz = screen === 'quiz';
        const now = quiz && i === step;
        const full = !quiz || i < step;
        const on = full || now;
        const red = i % 2 === 0;
        const ink = on ? '#1B2B5E' : 'rgba(255,248,236,0.8)';
        const dash = on ? undefined : '4 4';
        return (
          <div
            key={i}
            className={`${s.stocking} ${now ? s.swing : quiz ? '' : s.sway}`}
            style={{ left: hookX(i, width) - 20, animationDelay: `${(-i * 0.37).toFixed(2)}s` }}
          >
            <span className={s.string} style={{ height: STRING[i] }} />
            <svg width="40" height="66" viewBox="0 0 40 66">
              <g opacity={full ? 1 : 0}>
                <rect x="13" y="2" width="15" height="13" fill="#FFD66B" stroke="#1B2B5E" strokeWidth="1.6" />
                <path d="M20.5 2 V15" stroke="#E8423F" strokeWidth="3" />
              </g>
              <path
                d="M9 22 H31 V42 Q31 49 26 53 L17 61 Q10 67 4 61 Q-1 55 5 49 L9 45 Z"
                fill={on ? (red ? '#E8423F' : '#FFF8EC') : 'rgba(255,255,255,0.08)'}
                stroke={ink}
                strokeWidth="2"
                strokeDasharray={dash}
                strokeLinejoin="round"
              />
              <rect
                x="7"
                y="12"
                width="26"
                height="11"
                rx="3"
                fill={on ? (red ? '#FFF8EC' : '#E8423F') : 'rgba(255,255,255,0.06)'}
                stroke={ink}
                strokeWidth="2"
                strokeDasharray={dash}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

/**
 * The tree on the start screen, in front of the window. `plain` is the same tree
 * with no ornaments of its own, for the TV, which hangs one per player. `snowGone` once someone
 * has brushed it: each tier's snow slides off its own way, uncovering ornaments.
 */
export function Tree({ snowGone, plain = false }: { snowGone: boolean; plain?: boolean }) {
  const cap = (n: 1 | 2 | 3) => `${s.cap} ${snowGone ? s[`capGone${n}`] : ''}`;
  return (
    <>
      <div className={s.treeGlow} aria-hidden="true" />
      <div className={s.treeShadow} aria-hidden="true" />
      <div className={s.tree} aria-hidden="true">
        <svg width="440" height="580" viewBox="0 0 440 580">
          <g className={s.twinkle} stroke="#FFE9A8" strokeWidth="3" strokeLinecap="round" opacity="0.8">
            <path d="M220 -8 V-30 M254 10 L272 -6 M186 10 L168 -6 M268 44 H292 M172 44 H148" />
          </g>
          <rect x="196" y="438" width="48" height="66" fill="#6b3d22" stroke="#4a2814" strokeWidth="3" />
          <path d="M220 250 L404 448 Q312 432 220 442 Q128 432 36 448 Z" fill="#0e5a30" />
          <path d="M220 180 L370 346 Q295 334 220 342 Q145 334 70 346 Z" fill="#147a3f" />
          <path d="M220 116 L326 248 Q273 238 220 244 Q167 238 114 248 Z" fill="#1c9450" />
          <path d="M220 62 L286 158 Q253 150 220 155 Q187 150 154 158 Z" fill="#27ad62" />
          <g transform="translate(-5 4)" fill="none" stroke="#FFD66B" strokeWidth="2.5" strokeLinejoin="round" opacity="0.9">
            <path d="M220 250 L404 448 Q312 432 220 442 Q128 432 36 448 Z" />
            <path d="M220 180 L370 346 Q295 334 220 342 Q145 334 70 346 Z" />
            <path d="M220 116 L326 248 Q273 238 220 244 Q167 238 114 248 Z" />
            <path d="M220 62 L286 158 Q253 150 220 155 Q187 150 154 158 Z" />
          </g>
          <path
            d="M164 146 Q220 166 278 142 M122 234 Q220 266 318 228 M80 330 Q220 372 360 322 M48 428 Q220 470 392 420"
            fill="none"
            stroke="#FFD66B"
            strokeWidth="6"
            strokeDasharray="1 8"
            strokeLinecap="round"
          />
          {!plain && BAUBLES.map(([x, y, r, fill, shine]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={r} fill={fill} />
              <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.26} fill={shine} />
            </g>
          ))}
          <circle cx="220" cy="318" r="16" fill="#B5703E" stroke="#4f2a15" strokeWidth="2.5" />
          <circle cx="220" cy="318" r="10" fill="none" stroke="#FFF4E6" strokeWidth="2.5" strokeDasharray="2 5" strokeLinecap="round" />
          <circle cx="222" cy="418" r="16" fill="#B5703E" stroke="#4f2a15" strokeWidth="2.5" />
          <path d="M213 416 q9 8 18 0" fill="none" stroke="#FFF4E6" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="217" cy="410" r="2" fill="#FFF4E6" />
          <circle cx="227" cy="410" r="2" fill="#FFF4E6" />
          {!plain && <CandyCane x={186} y={360} />}
          {!plain && <CandyCane x={262} y={252} />}
          <g className={s.twinkle}>
            {GOLD_LIGHTS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#FFE9A8" style={{ filter: 'drop-shadow(0 0 7px #FFD66B)' }} />
            ))}
          </g>
          <g className={s.twinkleLate}>
            {RED_LIGHTS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#FF8A7A" style={{ filter: 'drop-shadow(0 0 7px #E8423F)' }} />
            ))}
          </g>
          <g className={cap(1)}>
            <path
              d="M220 62 L252 108 Q243 116 234 110 Q227 120 218 112 Q208 120 200 110 Q194 116 186 108 Z"
              fill="#FFFFFF"
              stroke="#d6ebfa"
              strokeWidth="2"
            />
            <ellipse cx="158" cy="157" rx="14" ry="6" fill="#FFFFFF" />
            <ellipse cx="282" cy="157" rx="14" ry="6" fill="#FFFFFF" />
          </g>
          <g className={cap(2)}>
            <path
              d="M220 116 L266 172 Q256 182 246 174 Q236 186 224 177 Q212 186 200 175 Q188 182 174 172 Z"
              fill="#FFFFFF"
              stroke="#d6ebfa"
              strokeWidth="2"
            />
            <ellipse cx="118" cy="246" rx="18" ry="7" fill="#FFFFFF" />
            <ellipse cx="322" cy="246" rx="18" ry="7" fill="#FFFFFF" />
          </g>
          <g className={cap(3)}>
            <path
              d="M220 180 L280 244 Q268 254 256 246 Q244 258 230 249 Q218 258 204 248 Q192 256 180 246 Q170 252 160 244 Z"
              fill="#FFFFFF"
              stroke="#d6ebfa"
              strokeWidth="2"
            />
            <ellipse cx="74" cy="344" rx="22" ry="8" fill="#FFFFFF" />
            <ellipse cx="366" cy="344" rx="22" ry="8" fill="#FFFFFF" />
            <ellipse cx="40" cy="446" rx="24" ry="8" fill="#FFFFFF" />
            <ellipse cx="400" cy="446" rx="24" ry="8" fill="#FFFFFF" />
          </g>
          <polygon
            points="220,12 229,37 255,38 234,54 242,80 220,65 198,80 206,54 185,38 211,37"
            fill="#FFD66B"
            stroke="#FFF8EC"
            strokeWidth="3"
            strokeLinejoin="round"
            style={{ filter: 'drop-shadow(0 0 14px #FFD66B)' }}
          />
          <Present x={64} y={470} w={96} h={66} fill="#E8423F" ribbon="#FFD66B" />
          <rect x="170" y="494" width="76" height="42" fill="#B5703E" stroke="#4a2814" strokeWidth="3" />
          <rect x="170" y="508" width="76" height="12" fill="#1e8449" />
          <Present x={256} y={478} w={90} h={58} fill="#FFF8EC" ribbon="#E8423F" />
          <path d="M60 472 Q86 460 112 468 Q136 460 164 472 L164 478 L60 478 Z" fill="#FFFFFF" className={cap(2)} />
        </svg>
      </div>
    </>
  );
}

const BAUBLES: [number, number, number, string, string][] = [
  [202, 128, 9, '#E8423F', '#fff'],
  [240, 136, 9, '#FFD66B', '#fff'],
  [162, 222, 11, '#FFF8EC', '#FFD66B'],
  [206, 202, 11, '#E8423F', '#fff'],
  [256, 224, 11, '#FFD66B', '#fff'],
  [112, 324, 12, '#FFD66B', '#fff'],
  [164, 300, 12, '#E8423F', '#fff'],
  [284, 298, 12, '#FFF8EC', '#E8423F'],
  [330, 326, 12, '#E8423F', '#fff'],
  [82, 424, 13, '#E8423F', '#fff'],
  [150, 410, 13, '#FFD66B', '#fff'],
  [292, 406, 13, '#FFD66B', '#fff'],
  [360, 424, 13, '#FFF8EC', '#E8423F'],
];
const GOLD_LIGHTS: [number, number][] = [
  [180, 150],
  [140, 240],
  [300, 236],
  [250, 352],
  [110, 444],
  [330, 440],
];
const RED_LIGHTS: [number, number][] = [
  [262, 150],
  [230, 256],
  [120, 350],
  [340, 356],
  [200, 452],
];

function CandyCane({ x, y }: { x: number; y: number }) {
  const d = `M${x} ${y} V${y + 24} M${x} ${y} a7 7 0 0 1 14 0`;
  return (
    <>
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#E8423F" strokeWidth="5" strokeDasharray="4 4" />
    </>
  );
}

function Present({ x, y, w, h, fill, ribbon }: { x: number; y: number; w: number; h: number; fill: string; ribbon: string }) {
  const mid = x + w / 2;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke="#4a2814" strokeWidth="3" />
      <rect x={mid - 7} y={y} width="14" height={h} fill={ribbon} />
      <path
        d={`M${mid} ${y} C${mid - 18} ${y - 22} ${mid - 36} ${y - 10} ${mid - 14} ${y} M${mid} ${y} C${mid + 18} ${y - 22} ${mid + 36} ${y - 10} ${mid + 14} ${y}`}
        fill="none"
        stroke={ribbon}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  );
}

/** The result: the picture for the student's kind of Christmas, in a wreath, with a gingerbread friend. */
export function ResultWreath({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={s.rays} aria-hidden="true" />
      <svg className={s.wreath} viewBox="0 0 440 560" aria-hidden="true">
        <circle cx="220" cy="220" r="150" fill="none" stroke="#0c4a26" strokeWidth="80" />
        <circle cx="220" cy="220" r="150" fill="none" stroke="#1e8449" strokeWidth="60" strokeDasharray="22 9" strokeLinecap="round" />
        <circle
          cx="220"
          cy="220"
          r="150"
          fill="none"
          stroke="#2bb673"
          strokeWidth="32"
          strokeDasharray="14 16"
          strokeLinecap="round"
          transform="rotate(12 220 220)"
        />
        <circle cx="220" cy="220" r="150" fill="none" stroke="#FFD66B" strokeWidth="2.5" />
        <g fill="#E8423F">
          <circle cx="361" cy="271" r="10" />
          <circle cx="374" cy="260" r="8" />
          <circle cx="79" cy="169" r="10" />
          <circle cx="92" cy="158" r="8" />
          <circle cx="169" cy="79" r="10" />
          <circle cx="283" cy="361" r="10" />
        </g>
        <g className={s.twinkle}>
          <circle cx="220" cy="70" r="7" fill="#FFF6C8" />
          <circle cx="370" cy="200" r="7" fill="#FFF6C8" />
          <circle cx="70" cy="250" r="7" fill="#FFF6C8" />
        </g>
        <path
          d="M220 370 C180 326 126 348 148 382 C164 404 196 392 220 370 Z M220 370 C260 326 314 348 292 382 C276 404 244 392 220 370 Z"
          fill="#E8423F"
          stroke="#1B2B5E"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M212 380 L186 462 L204 452 L214 470 L226 382 Z M228 380 L254 462 L236 452 L226 470 L214 382 Z"
          fill="#c4302c"
          stroke="#1B2B5E"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="220" cy="372" r="15" fill="#E8423F" stroke="#1B2B5E" strokeWidth="3" />
      </svg>
      <div className={s.emblem}>{children}</div>
      <svg className={s.gingerbread} viewBox="0 0 120 160" aria-hidden="true">
        <path
          d="M38 60 Q60 52 82 60 L106 70 Q116 80 104 88 L84 84 L88 132 Q90 144 78 144 Q70 144 66 132 L60 114 L54 132 Q50 144 42 144 Q30 144 32 132 L36 84 L16 88 Q4 80 14 70 Z"
          fill="#B5703E"
          stroke="#4f2a15"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="34" r="24" fill="#B5703E" stroke="#4f2a15" strokeWidth="3" />
        <circle cx="52" cy="30" r="3" fill="#FFF4E6" />
        <circle cx="68" cy="30" r="3" fill="#FFF4E6" />
        <path d="M50 42 Q60 50 70 42" fill="none" stroke="#FFF4E6" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 58 H76 L72 66 H48 Z" fill="#E8423F" stroke="#4f2a15" strokeWidth="2" />
        <circle cx="60" cy="82" r="4" fill="#FFD66B" />
        <circle cx="60" cy="98" r="4" fill="#E8423F" />
        <path
          d="M22 76 l4 6 l4 -6 M90 76 l4 6 l4 -6 M38 128 l4 6 l4 -6 M74 128 l4 6 l4 -6"
          fill="none"
          stroke="#FFF4E6"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </>
  );
}
