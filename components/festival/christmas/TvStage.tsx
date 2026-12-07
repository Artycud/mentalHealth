'use client';

import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';

import { FallingSnow, Room, Stockings } from './Scene';
import s from './tv.module.css';

/** The TV pages are drawn on a 1600 × 900 stage and scaled to the screen. */
export const TV_W = 1600;
export const TV_H = 900;

/**
 * The Christmas TVs' room (/booth/display and /greeting): the kiosk's tartan wall,
 * garland, stockings and falling snow, with the page's own things on top. A 16:9
 * screen fills it exactly; any other shape grows the stage and the content spreads
 * (`--gx` / `--gy` are the extra width and height), as on the kiosk.
 */
export function TvStage({ children }: { children: ReactNode }) {
  const [fit, setFit] = useState<{ scale: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const scale = Math.min(w / TV_W, h / TV_H);
      setFit({ scale, width: w / scale, height: h / scale });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const width = fit ? Math.round(Math.max(fit.width, TV_W)) : TV_W;
  const height = fit ? Math.round(Math.max(fit.height, TV_H)) : TV_H;

  return (
    <main className={s.viewport} data-festival="christmas">
      <div
        className={s.stage}
        style={
          {
            width,
            height,
            '--gx': `${width - TV_W}px`,
            '--gy': `${height - TV_H}px`,
            transform: fit ? `scale(${fit.scale})` : undefined,
            visibility: fit ? 'visible' : 'hidden',
          } as CSSProperties
        }
      >
        <Room screen="quiz" width={width} bare />
        <FallingSnow />
        <Stockings screen="idle" step={-1} width={width} />
        <div className={s.frame}>{children}</div>
        <FallingSnow near />
      </div>
    </main>
  );
}
