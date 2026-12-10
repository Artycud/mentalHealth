'use client';

import { useRouter } from 'next/navigation';
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

import { KeepAwake } from '@/components/booth/KeepAwake';
import { QrCode } from '@/components/booth/QrCode';
import { TvControls } from '@/components/booth/TvControls';
import { ChristmasIcon } from '@/components/festival/christmas/ChristmasIcon';
import { Vista, VistaTint } from '@/components/festival/christmas/Vista';
import { FallingSnow, ResultWreath, Room, Stockings, Tree, type Screen } from '@/components/festival/christmas/Scene';
import { kiosk, qrInvite, tv } from '@/content/th/booth';
import { christmasKiosk, christmasQuiz, christmasResultFromChoices, type ChristmasPick } from '@/content/th/christmas';
import { cudCare } from '@/content/th/common';
import type { EventText } from '@/lib/events';
import { createTracker, type Tracker } from '@/lib/track';

import styles from './christmas.module.css';

type Stage =
  | { kind: 'idle' }
  | { kind: 'quiz'; step: number; picks: ChristmasPick[] }
  | { kind: 'reveal'; picks: ChristmasPick[] }
  | { kind: 'result'; picks: ChristmasPick[] };

/** The stage the room is drawn on: an iPad Air in landscape. */
const STAGE_W = 1180;
const STAGE_H = 820;
/** The stage's width on a screen taller than it is wide: a phone held upright. */
const PHONE_W = 420;
/** The garland and stockings are drawn this much smaller there (scene.module.css). */
const PHONE_HUNG = 0.6;
/** How long a chosen present stays lit before the next question. */
const PICK_MS = 450;
/** A finger that moves further than this is brushing snow, not tapping. */
const BRUSH_PX = 14;

const STEPS = christmasQuiz.length;

/**
 * The Christmas booth's kiosk: the one iPad at the booth, handed to each student.
 *
 * Nine questions on a walk through Christmas Eve (content/th/christmas.ts), each
 * answer a present to tap, ending in the student's kind of Christmas. The room
 * behind it (components/festival/christmas/Scene) has snow on the tree, the start
 * button, the answers and each question's picture that a finger can brush off.
 *
 * Shared-device rules, as at Loy Krathong (app/booth/kiosk/Kiosk.tsx): it always
 * returns to a clean start, staff tap "คนต่อไป" or the result resets itself after
 * kiosk.resetSeconds of no touching; nothing is kept in the browser; the session it
 * writes is anonymous; the staff's count refreshes only after the server answers.
 */
export function ChristmasKiosk({ event, given, qrUrl }: { event: EventText; given: number; qrUrl: string }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ kind: 'idle' });
  const [picked, setPicked] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number>(kiosk.resetSeconds);
  const [brushed, setBrushed] = useState<ReadonlySet<string>>(() => new Set());
  const [fit, setFit] = useState<{ scale: number; width: number; height: number; phone: boolean } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advance = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tracker = useRef<Tracker | null>(null);
  const pointer = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  useEffect(() => () => clearTimeout(advance.current), []);

  // Scale the 1180 × 820 stage to the screen. When the screen is taller than the
  // stage's shape (a 4:3 iPad), the stage grows taller instead: more wall between
  // the garland and the floor, nothing cut off.
  useLayoutEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const phone = h > w;
      const scale = phone ? w / PHONE_W : Math.min(w / STAGE_W, h / STAGE_H);
      setFit({ scale, width: w / scale, height: h / scale, phone });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const refreshCount = useCallback(async () => {
    try {
      const response = await fetch('/api/booth/ping', { cache: 'no-store' });
      if (response.ok) router.refresh();
    } catch {
      /* offline: keep the last number; the quiz never needs the network */
    }
  }, [router]);

  const reset = useCallback(() => {
    clearTimeout(advance.current);
    tracker.current = null;
    setPicked(null);
    setBrushed(new Set());
    setStage({ kind: 'idle' });
    setTimeout(() => void refreshCount(), 1200);
  }, [refreshCount]);

  // Auto-reset a finished round for the next student, if staff have not already.
  const done = stage.kind === 'reveal' || stage.kind === 'result';
  useEffect(() => {
    if (!done) return;
    const tick = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(tick);
          reset();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [done, reset]);

  // Focus follows the question, so a keyboard or screen reader keeps up.
  const step = stage.kind === 'quiz' ? stage.step : -1;
  useEffect(() => {
    if (step >= 0) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const qr = useMemo(() => <QrCode value={qrUrl} label={qrInvite.title} />, [qrUrl]);

  // Brushing: whatever snow-covered thing the pointer passes over loses its snow.
  // Read from the point under the finger, not the event's target: a touch keeps
  // sending its moves to where it started, and one swipe should brush everything
  // it crosses.
  const brush = (key: string) => setBrushed((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  const onPointerDown = (e: ReactPointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = pointer.current;
    if (p && !p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) > BRUSH_PX) p.moved = true;
    const host = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-snow]');
    if (host?.dataset.snow) brush(host.dataset.snow);
  };
  /** A swipe that ends on a button is brushing, never a choice. */
  const wasBrush = () => pointer.current?.moved === true;

  const screen: Screen = stage.kind === 'reveal' ? 'result' : stage.kind;
  const phone = fit?.phone ?? false;
  const hungWidth = phone ? PHONE_W / PHONE_HUNG : fit ? Math.round(Math.max(fit.width, STAGE_W)) : STAGE_W;

  const start = () => {
    if (wasBrush()) return;
    tracker.current = createTracker('booth');
    tracker.current.start();
    setStage({ kind: 'quiz', step: 0, picks: [] });
  };

  let content: ReactNode;

  if (stage.kind === 'idle') {
    const [first, ...rest] = christmasKiosk.title.split(' ');
    content = (
      <>
        <div className={styles.treeHost} data-snow="tree">
          <Tree snowGone={brushed.has('tree')} />
        </div>
        <div className={`${styles.idle} ${styles.rise}`}>
          <p className={styles.brand}>{christmasKiosk.brand}</p>
          <h1 className={styles.title}>
            <span className={`${styles.phrase} ${styles.titleAccent}`}>{first}</span> <Phrases text={rest.join(' ')} />
          </h1>
          <p className={styles.intro}>{christmasKiosk.intro}</p>
          <p className={`${styles.note} ${styles.invite}`}>{christmasKiosk.invite}</p>
          <div className={styles.startRow}>
            <span className={styles.snowy} data-snow="start">
              <button type="button" className={styles.primary} onClick={start}>
                {christmasKiosk.start}
              </button>
              <SnowCap gone={brushed.has('start')} />
            </span>
            <span className={styles.meta}>{christmasKiosk.meta}</span>
          </div>
        </div>
        <div className={styles.foot}>
          <span>
            บูธคริสต์มาส · {event.place} · {christmasKiosk.given(given)}
          </span>
          <span>{event.date}</span>
        </div>
      </>
    );
  } else if (stage.kind === 'quiz') {
    const question = christmasQuiz[stage.step];
    const choose = (choiceId: string) => {
      if (picked || wasBrush()) return;
      setPicked(choiceId);
      tracker.current?.answer(question.id, choiceId);
      const picks = [...stage.picks, { questionId: question.id, choiceId }];
      advance.current = setTimeout(() => {
        setPicked(null);
        if (stage.step === STEPS - 1) {
          tracker.current?.complete();
          setRemaining(kiosk.resetSeconds);
          setStage({ kind: 'reveal', picks });
        } else {
          setStage({ kind: 'quiz', step: stage.step + 1, picks });
        }
      }, PICK_MS);
    };
    const odd = question.choices.length % 2 === 1;
    content = (
      <>
        <div className={styles.quiz}>
          <div className={styles.quizLeft}>
            <Fragment key={question.id}>
        <div className={`${styles.quizText} ${styles.rise}`}>
          <div className={styles.sceneRow}>
            <span className={styles.plate} data-snow={`plate${stage.step}`}>
              <ChristmasIcon name={question.icon} />
              <SnowCap gone={brushed.has(`plate${stage.step}`)} />
            </span>
            <span className={styles.sceneWords}>
              <span className={styles.note}>{christmasKiosk.sceneLine(stage.step + 1, STEPS, question.scene)}</span>
              <span className={styles.story}>{question.story}</span>
            </span>
          </div>
          <h1 className={styles.headline} tabIndex={-1} ref={headingRef}>
            <Phrases text={question.headline} />
          </h1>
          <p className={styles.hint}>{christmasKiosk.quizHint}</p>
        </div>
            </Fragment>
            {/* Kept across questions, so the view slides rather than blinks. */}
            <Vista step={stage.step} />
          </div>

          <div key={question.id} className={styles.choices} role="group" aria-label={question.headline}>
          {question.choices.map((choice, i) => {
            const key = `c${stage.step}-${i}`;
            const last = odd && i === question.choices.length - 1;
            return (
              <div
                key={choice.id}
                className={`${styles.rise} ${last ? styles.wide : ''}`}
                style={{ animationDelay: `${80 + i * 70}ms` }}
              >
                <button
                  type="button"
                  data-snow={key}
                  className={`${styles.card} ${picked === choice.id ? styles.picked : ''}`}
                  aria-pressed={picked === choice.id}
                  onClick={() => choose(choice.id)}
                >
                  <span className={styles.ribbon} aria-hidden="true" />
                  <Bow />
                  <span className={styles.label}>
                    <Phrases text={choice.label} />
                  </span>
                  {choice.sub && <span className={styles.sub}>{choice.sub}</span>}
                  <SnowCap gone={brushed.has(key)} />
                </button>
              </div>
            );
          })}
          </div>
        </div>

        <div className={`${styles.foot} ${styles.footQuiz}`}>
          <button
            type="button"
            className={styles.back}
            onClick={() => {
              clearTimeout(advance.current);
              setPicked(null);
              if (stage.step === 0) reset();
              else setStage({ kind: 'quiz', step: stage.step - 1, picks: stage.picks.slice(0, stage.step - 1) });
            }}
          >
            ‹ {kiosk.back}
          </button>
          <span>
            บูธคริสต์มาส · {event.place} · {event.date}
          </span>
        </div>
      </>
    );
  } else if (stage.kind === 'reveal') {
    content = (
      <div className={`${styles.reveal} ${styles.rise}`}>
        <h1 className={styles.revealText}>
          <Phrases text={christmasKiosk.reveal} />
        </h1>
        <span className={styles.snowy} data-snow="reveal">
          <button
            type="button"
            className={styles.primary}
            onClick={() => {
              if (wasBrush()) return;
              setRemaining(kiosk.resetSeconds);
              setStage({ kind: 'result', picks: stage.picks });
            }}
          >
            {christmasKiosk.revealButton}
          </button>
          <SnowCap gone={brushed.has('reveal')} />
        </span>
      </div>
    );
  } else {
    const result = christmasResultFromChoices(stage.picks)!;
    content = (
      <>
        <div className={styles.result}>
        <div className={`${styles.resultArt} ${styles.rise}`}>
          <ResultWreath>
            <ChristmasIcon name={result.icon} />
          </ResultWreath>
        </div>
        <div className={`${styles.resultText} ${styles.rise}`}>
          <p className={`${styles.note} ${styles.resultNote}`}>{christmasKiosk.resultNote}</p>
          <h1 className={styles.typeName}>
            <Phrases text={result.name} />
          </h1>
          <span className={styles.chip}>{result.word}</span>
          <p className={styles.body}>{result.body}</p>
          <div className={styles.slab}>
            <span className={styles.thanks}>{christmasKiosk.thanksTitle}</span>
            <span className={styles.thanksBody}>{christmasKiosk.thanksBody}</span>
            <span className={styles.care}>{cudCare.result.body}</span>
            <span className={styles.disclaimer}>{christmasKiosk.disclaimer}</span>
          </div>
          <div className={styles.resultRow}>
            <div className={styles.qr}>
              <div className={styles.qrBox}>{qr}</div>
              <div className={styles.qrWords}>
                <span className={styles.qrTitle}>{qrInvite.title}</span>
                <span className={styles.qrBody}>{qrInvite.body}</span>
              </div>
            </div>
            <span className={styles.snowy} data-snow="next">
              <button type="button" className={`${styles.primary} ${styles.primarySmall}`} onClick={reset}>
                {kiosk.again}
              </button>
              <SnowCap gone={brushed.has('next')} />
            </span>
          </div>
        </div>
        </div>
        <div className={styles.foot}>
          <span>
            บูธคริสต์มาส · {event.place}
          </span>
          <span>
            {kiosk.resetHint} {remaining} วิ
          </span>
        </div>
      </>
    );
  }

  return (
    <main
      className={styles.viewport}
      data-festival="christmas"
      onPointerDown={(e) => {
        onPointerDown(e);
        // Any touch on the result restarts its countdown: a student still reading
        // is never cut off.
        if (done) setRemaining(kiosk.resetSeconds);
      }}
      onPointerMove={onPointerMove}
    >
      <KeepAwake />
      {/* For staff: one tap puts the iPad full screen. Outside the scaled stage
          (it is fixed to the screen's corner), and only on the start screen. */}
      {stage.kind === 'idle' && <TvControls label={tv.fullscreen} touch />}
      <div
        className={styles.stage}
        data-phone={phone || undefined}
        style={{
          height: fit ? fit.height : STAGE_H,
          // The start screen's tree takes what height the words leave.
          '--tree': fit ? Math.min(0.62, Math.max(0.26, (fit.height - 590) / 540)) : 0.5,
          width: fit ? fit.width : STAGE_W,
          '--gx': `${fit ? Math.max(0, Math.round(fit.width - STAGE_W)) : 0}px`,
          '--gy': `${fit ? Math.max(0, Math.round(fit.height - STAGE_H)) : 0}px`,
          transform: fit ? `scale(${fit.scale})` : undefined,
          visibility: fit ? 'visible' : 'hidden',
        } as CSSProperties}
      >
        <Room screen={screen} width={hungWidth} bare={phone} />
        <FallingSnow />
        <div className={styles.frame}>
          {stage.kind === 'quiz' && <VistaTint step={stage.step} />}
          <Stockings screen={screen} step={step} width={hungWidth} />
          {content}
        </div>
        <FallingSnow near />
      </div>
    </main>
  );
}

/** Snow on top of a button or a picture: three soft lumps that slide off when brushed. */
function SnowCap({ gone }: { gone: boolean }) {
  return (
    <span className={`${styles.snow} ${gone ? styles.snowGone : ''}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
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

/**
 * Thai has no spaces between words, so a browser breaks a line wherever its
 * dictionary finds a word boundary. The copy puts a space between its phrases, so
 * lines break only there. A space before ๆ is part of the word.
 */
function Phrases({ text }: { text: string }) {
  return text.split(/ (?!ๆ)/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className={styles.phrase}>{part}</span>
    </Fragment>
  ));
}
