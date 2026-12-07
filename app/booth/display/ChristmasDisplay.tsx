import { Fragment } from 'react';

import { AutoRefresh } from '@/components/booth/AutoRefresh';
import { KeepAwake } from '@/components/booth/KeepAwake';
import { QrCode } from '@/components/booth/QrCode';
import { TvControls } from '@/components/booth/TvControls';
import { TvRotate } from '@/components/booth/TvRotate';
import { ChristmasIcon } from '@/components/festival/christmas/ChristmasIcon';
import { ORNAMENT_COLOUR, Ornaments } from '@/components/festival/christmas/Ornaments';
import { Tree } from '@/components/festival/christmas/Scene';
import { TvStage } from '@/components/festival/christmas/TvStage';
import { festivals, qrInvite, tv } from '@/content/th/booth';
import { christmasTv, type ChristmasIconName } from '@/content/th/christmas';
import { common } from '@/content/th/common';
import type { WallData } from '@/lib/booth-wall';
import type { EventText } from '@/lib/events';

import styles from './christmas-display.module.css';

/**
 * The Christmas booth's TV: the kiosk's room, cast to the wall. The tree is the
 * count: every player who finishes hangs one ornament, coloured by the kind of
 * Christmas they got, and the newest drops in and glows. Beside it, what the room
 * is choosing (four kinds, in bars that take turns with the awareness lines), how
 * many have played today, and the QR code to the main site.
 *
 * Anonymous by construction, like the Loy Krathong wall: counts and kinds only.
 * Never touched, so no controls (but the full-screen button for a laptop).
 */
export function ChristmasDisplay({ wall, event, qrUrl }: { wall: WallData; event: EventText; qrUrl: string }) {
  const max = Math.max(...wall.flowers.map((f) => f.count), 1);
  const theme = festivals.christmas;
  const h = christmasTv.hook;
  const a = tv.awareness;

  const bars = (
    <div className={styles.bars}>
      <p className={styles.barsTitle}>{christmasTv.barsTitle}</p>
      {wall.flowers.map((f, i) => (
        <div key={f.id} className={styles.bar}>
          <span className={styles.barIcon}>
            <ChristmasIcon name={f.id as ChristmasIconName} />
          </span>
          <span className={styles.barBody}>
            <span className={styles.barName}>{f.name}</span>
            <span className={styles.barTrack}>
              <span
                className={styles.barFill}
                style={
                  {
                    '--c': ORNAMENT_COLOUR[f.id] ?? '#E8423F',
                    '--w': `${Math.max(Math.round((f.count / max) * 100), f.count > 0 ? 4 : 0)}%`,
                    animationDelay: `${i * 90}ms`,
                  } as React.CSSProperties
                }
              />
            </span>
          </span>
          <span className={styles.barCount}>{f.count}</span>
        </div>
      ))}
    </div>
  );

  const lines = a.lines.map((line) => (
    <div key={line.text} className={styles.aware}>
      <p className={styles.awareNote}>{a.note}</p>
      <p className={styles.awareText}>{line.text}</p>
      {line.source && <p className={styles.awareSource}>ที่มา: {line.source}</p>}
    </div>
  ));

  return (
    <>
      <AutoRefresh />
      <KeepAwake />
      <TvControls label={tv.fullscreen} />
      <TvStage>
        <div className={styles.head}>
          <span className={styles.brand}>
            {common.wordmark}
            {!wall.sample && (
              <span className={styles.live}>
                <span className={styles.liveDot} />
                สด
              </span>
            )}
          </span>
          <span className={styles.when}>
            บูธ{theme.name}
            <span className={styles.dot}>·</span>
            {event.date}
            <span className={styles.dot}>·</span>
            {event.time}
          </span>
        </div>

        <div className={styles.treeHost}>
          <Tree snowGone={false} plain />
          <Ornaments kinds={wall.recent.map((r) => r.flowerId)} total={wall.total} />
        </div>
        <p className={styles.treeNote}>{wall.recent.length === 0 ? christmasTv.emptyTree : christmasTv.treeNote}</p>

        <section className={styles.hook}>
          <p className={styles.lead}>{h.lead}</p>
          <h1 className={styles.headline}>
            <Phrases text={h.headline} />
          </h1>
          <p className={styles.extra}>
            <span className={styles.amount}>{h.amount}</span>
            {h.extra}
          </p>
        </section>

        <div className={styles.panel}>
          <TvRotate primary={bars} items={lines} />
        </div>

        <div className={styles.count}>
          <span className={styles.disc}>
            <span className={styles.countNum} style={{ fontSize: wall.today >= 1000 ? 64 : wall.today >= 100 ? 88 : 112 }}>
              {wall.today}
            </span>
          </span>
          <p className={styles.countLabel}>{tv.hook.countLabel}</p>
        </div>

        <aside className={styles.qrCard}>
          <span className={styles.qrTitle}>
            <Phrases text={qrInvite.title} />
          </span>
          <div className={styles.qrBox}>
            <QrCode value={qrUrl} label={qrInvite.title} />
          </div>
          <span className={styles.qrBody}>
            <Phrases text={qrInvite.body} />
          </span>
        </aside>

        <div className={styles.foot}>
          <span>
            {event.place} · รวมทั้งหมด {wall.total} คน
          </span>
          {wall.sample && <span className={styles.sample}>ตัวอย่าง — ยังไม่ใช่ข้อมูลจริง</span>}
        </div>
      </TvStage>
    </>
  );
}

/** Lines break between phrases, never inside one (Thai has no spaces between words). */
function Phrases({ text }: { text: string }) {
  return text.split(/ (?!ๆ)/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className={styles.phrase}>{part}</span>
    </Fragment>
  ));
}
