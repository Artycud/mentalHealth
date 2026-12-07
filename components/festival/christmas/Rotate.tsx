'use client';

import { useEffect, useState, type ReactNode } from 'react';

import s from './tv.module.css';

/**
 * Takes turns between the TV's scenes, cross-fading over the room. Each scene stays
 * mounted (only hidden), so a switch never reloads its art or restarts its snow.
 */
export function ChristmasRotate({ scenes, seconds = 12 }: { scenes: ReactNode[]; seconds?: number }) {
  const [on, setOn] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setOn((i) => (i + 1) % scenes.length), seconds * 1000);
    return () => clearInterval(id);
  }, [scenes.length, seconds]);

  return scenes.map((scene, i) => (
    <div key={i} className={s.scene} data-on={i === on ? '' : undefined} aria-hidden={i !== on}>
      {scene}
    </div>
  ));
}
