import type { CSSProperties } from 'react';

import s from './tv.module.css';

/**
 * The TV tree's ornaments: one for each of the latest players, coloured by the kind
 * of Christmas they got. Drawn over the plain tree (Scene's Tree, 440 × 580).
 *
 * Nothing here is about a person: an ornament is only a kind and a place on the tree.
 * An ornament keeps its place as newer ones arrive (its place comes from its number,
 * not its rank), so the tree fills up instead of reshuffling every few seconds.
 */

export const ORNAMENT_COLOUR: Record<string, string> = {
  fireplace: '#E8423F',
  reindeer: '#C98250',
  candle: '#FFD66B',
  bell: '#7FB8E8',
};

/** Rows across the tree's tiers: [y, x from, x to, how many]. */
const ROWS: [number, number, number, number][] = [
  [140, 186, 254, 2],
  [190, 158, 282, 3],
  [240, 134, 306, 4],
  [292, 108, 332, 4],
  [338, 88, 352, 5],
  [386, 66, 374, 5],
  [434, 46, 394, 6],
];
export const SLOTS: [number, number][] = ROWS.flatMap(([y, a, b, n]) =>
  Array.from({ length: n }, (_, i) => [Math.round(a + ((b - a) * (i + 0.5)) / n) + (y % 20 === 0 ? 0 : 4), y + (i % 2 ? 8 : 0)] as [number, number]),
);
/** 29 is prime, so stepping by 11 visits every slot before repeating. */
const place = (n: number) => SLOTS[(n * 11) % SLOTS.length];

/**
 * `kinds` is newest first; `total` is how many have ever finished, so the newest
 * is number `total`, the next `total - 1`, and so on.
 */
export function Ornaments({ kinds, total }: { kinds: string[]; total: number }) {
  return (
    <div className={s.ornaments} aria-hidden="true">
      {kinds.map((kind, i) => {
        const n = total - i;
        const [x, y] = place(n);
        const newest = i === 0;
        return (
          <span
            key={`${n}-${kind}`}
            className={`${s.ornament} ${newest ? s.ornamentNew : ''}`}
            style={{ left: x, top: y, '--c': ORNAMENT_COLOUR[kind] ?? '#E8423F', animationDelay: `${-(n % 7) * 0.4}s` } as CSSProperties}
          />
        );
      })}
    </div>
  );
}
