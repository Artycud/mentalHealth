import { Fragment } from 'react';

import { QrCode } from '@/components/booth/QrCode';
import { TvControls } from '@/components/booth/TvControls';
import { KeepAwake } from '@/components/booth/KeepAwake';
import { ChristmasIcon } from '@/components/festival/christmas/ChristmasIcon';
import { ChristmasRotate } from '@/components/festival/christmas/Rotate';
import { Tree } from '@/components/festival/christmas/Scene';
import { TvStage } from '@/components/festival/christmas/TvStage';
import { qrInvite, tv } from '@/content/th/booth';
import { christmasGreeting as g } from '@/content/th/christmas';
import { common } from '@/content/th/common';
import { greeting as base } from '@/content/th/greeting';
import type { EventText } from '@/lib/events';

import styles from './christmas-greeting.module.css';
import { Smores } from './Smores';

/**
 * The Christmas booth's entrance TV: the kiosk's room on the wall, three scenes
 * taking turns. The poster (the event, its date and place, the tree), what is on
 * (karaoke, ice cream, the booth), and the main site's QR code. No data about
 * anyone, nothing to touch.
 */
export function ChristmasGreeting({ event, qrUrl }: { event: EventText; qrUrl: string }) {
  const p = g.poster;

  const poster = (
    <>
      <div className={styles.poster}>
        <p className={styles.brand}>
          {common.wordmark}
          <span className={styles.by}>{p.by}</span>
        </p>
        <h1 className={styles.headline}>
          {p.headline.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className={styles.sub}>{p.sub}</p>
        <p className={styles.quote}>{p.quote}</p>
        <div className={styles.when}>
          <p className={styles.date}>{event.date}</p>
          <p className={styles.where}>
            {p.time(event.time)}
            <span className={styles.dot}>·</span>
            {p.place(event.place)}
          </p>
        </div>
      </div>
      <div className={styles.bigTree}>
        <Tree snowGone={false} />
      </div>
    </>
  );

  const cards = [
    { key: 'decorate', art: <ChristmasIcon name="ornament" />, ...g.items.decorate },
    { key: 'smores', art: <Smores />, ...g.items.smores },
    { key: 'booth', art: <ChristmasIcon name="gift" />, ...g.items.booth },
  ];

  const offers = (
    <div className={styles.offers}>
      <p className={styles.brandCentre}>{common.wordmark}</p>
      <h2 className={styles.title}>{g.title}</h2>
      <ul className={styles.cards}>
        {cards.map((c, i) => (
          <li key={c.key} className={styles.card} style={{ animationDelay: `${-i * 1.3}s` }}>
            <span className={styles.ribbon} aria-hidden="true" />
            <Bow />
            <div className={styles.art} data-art={c.key}>
              {c.art}
            </div>
            <h3 className={styles.name}>{c.name}</h3>
            <p className={styles.line}>{c.line}</p>
          </li>
        ))}
      </ul>
    </div>
  );

  const qr = (
    <div className={styles.qrScene}>
      <div className={styles.qrCard}>
        <span className={styles.qrRibbon} aria-hidden="true" />
        <div className={styles.qrBox}>
          <QrCode value={qrUrl} label={qrInvite.title} />
        </div>
      </div>
      <div className={styles.qrText}>
        <p className={styles.qrKicker}>{base.qr.kicker}</p>
        <h2 className={styles.qrTitle}>
          <Phrases text={qrInvite.title} />
        </h2>
        <p className={styles.qrLine}>{qrInvite.body}</p>
        <p className={styles.qrUrl}>{qrUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
        <p className={styles.qrNote}>{base.qr.noName}</p>
      </div>
    </div>
  );

  return (
    <>
      <KeepAwake />
      <TvControls label={tv.fullscreen} />
      <TvStage>
        <ChristmasRotate
          scenes={[
            <Fragment key="poster">{poster}</Fragment>,
            <Fragment key="offers">{offers}</Fragment>,
            <Fragment key="qr">{qr}</Fragment>,
          ]}
        />
      </TvStage>
    </>
  );
}

function Bow() {
  return (
    <svg className={styles.bow} viewBox="0 0 56 34" aria-hidden="true">
      <path
        d="M28 20 C18 4 4 8 10 20 C14 28 22 26 28 20 Z M28 20 C38 4 52 8 46 20 C42 28 34 26 28 20 Z"
        fill="#E8423F"
        stroke="#1B2B5E"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="20" r="6" fill="#FFD66B" stroke="#1B2B5E" strokeWidth="2.5" />
    </svg>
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
