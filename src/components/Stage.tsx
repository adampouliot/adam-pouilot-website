import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

/*
 * What both kinds of page are told with. The screen always has the same three
 * things on it, in the same order: one picture at the back (the drawing, or a
 * photo covering it), then one sentence, then one very large word. Scrolling
 * only picks the beat. When the beat changes everything changes at once, so
 * wherever the page stops, the screen is a finished composition.
 */

export type Beat = {
  /** Address of this beat on the page (#kato). */
  id?: string;
  word: string;
  text: ReactNode;
  /** Covers the drawing. */
  photo?: { src: string; alt: string; position?: string; className?: string };
  /** Screens of scroll it lasts; 1 if left out. */
  length?: number;
};

/** How far through the current beat the page is, 0 to 1, for slow movement within it. */
export type Progress = RefObject<number>;

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Share of the screen the middle has to be past an edge, so a beat doesn't flicker on it. */
const STICK = 0.03;

export function useBeats(scroller?: RefObject<HTMLElement | null>) {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0.5);
  const [beat, setBeat] = useState(0);
  // Nothing animates until the page has found its place, so arriving somewhere isn't a show.
  const [placed, setPlaced] = useState(false);

  useLayoutEffect(() => {
    const blocks = track.current?.children;
    if (!blocks) return;
    const target = scroller?.current ?? window;
    let current = -1;
    let changed = -Infinity;
    let timer = 0;

    const read = () => {
      const middle = window.innerHeight / 2;
      const top = (i: number) => blocks[i].getBoundingClientRect().top;
      let i = blocks.length - 1;
      while (i > 0 && top(i) > middle) i--;
      const edge = STICK * window.innerHeight;
      if (current >= 0 && i === current + 1 && middle - top(i) < edge) i = current;
      if (i === current - 1 && top(current) - middle < edge) i = current;

      const now = performance.now();
      clearTimeout(timer);
      if (i !== current) {
        // On a fast flick, skip the beats flown past instead of flashing each one.
        if (now - changed < 350) {
          timer = window.setTimeout(read, 120);
          return;
        }
        changed = now;
        current = i;
        setBeat(i);
      }
      const r = blocks[i].getBoundingClientRect();
      progress.current = Math.max(0, Math.min(1, (middle - r.top) / r.height));
    };

    if (!scroller && window.location.hash)
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    read();
    changed = -Infinity;
    const settle = window.setTimeout(() => setPlaced(true), 250);
    target.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      clearTimeout(timer);
      clearTimeout(settle);
      target.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [scroller]);

  const goTo = useCallback((i: number) => track.current?.children[i]?.scrollIntoView(), []);
  return { track, progress, beat, placed, goTo };
}

/** True once a photo has fully covered the drawing, which can then stop. */
export function useCovered(covered: boolean) {
  const [asleep, setAsleep] = useState(false);
  useEffect(() => {
    if (!covered) return setAsleep(false);
    const timer = setTimeout(() => setAsleep(true), 600);
    return () => clearTimeout(timer);
  }, [covered]);
  return covered && asleep;
}

export function Stage({
  beats,
  state: { track, beat, placed, goTo },
  drawing,
  over,
}: {
  beats: Beat[];
  state: ReturnType<typeof useBeats>;
  drawing: ReactNode;
  /** Laid over everything (a playing film). */
  over?: ReactNode;
}) {
  // The first picture right away, the rest once the page is up.
  const [all, setAll] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setAll(true), 800);
    return () => clearTimeout(timer);
  }, []);

  // Beats in a row can share a word, which then stays where it is.
  const words = beats.flatMap((b, i) =>
    beats[i - 1]?.word === b.word
      ? []
      : [{ word: b.word, from: i, to: beats.findIndex((x, n) => n > i && x.word !== b.word) }],
  );

  return (
    <div className="relative">
      <div
        className="stage sticky top-0 h-[100dvh] overflow-hidden"
        data-placed={placed || undefined}
      >
        <div className="drawing absolute inset-0" data-on={!beats[beat].photo || undefined}>
          {drawing}
        </div>

        {beats.map(
          (b, i) =>
            b.photo && (
              <div key={i} className="photo" data-on={i === beat || undefined}>
                {(all || Math.abs(i - beat) < 2) && (
                  <img
                    src={b.photo.src}
                    alt={b.photo.alt}
                    style={{ objectPosition: b.photo.position }}
                    className={b.photo.className}
                  />
                )}
              </div>
            ),
        )}
        <div className="shade pointer-events-none absolute inset-0" />

        <div className="pointer-events-none absolute inset-x-5 bottom-5 sm:inset-x-8 sm:bottom-6">
          <div className="grid items-end">
            {beats.map((b, i) => (
              <div
                key={i}
                className="say"
                data-on={i === beat || undefined}
                onFocusCapture={() => i !== beat && goTo(i)}
              >
                {b.text}
              </div>
            ))}
          </div>
          <div className="word grid">
            {words.map(({ word, from, to }, n) => {
              const Heading = n === 0 ? "h1" : "h2";
              return (
                <Heading key={from} data-on={(beat >= from && (to < 0 || beat < to)) || undefined}>
                  <span>{word}</span>
                </Heading>
              );
            })}
          </div>
        </div>
        {over}
      </div>

      {/* What is actually scrolled: one empty block per beat */}
      <div ref={track} className="-mt-[100dvh]">
        {beats.map((b, i) => (
          <div key={i} id={b.id} style={{ height: `${(b.length ?? 1) * 100}dvh` }} />
        ))}
      </div>
    </div>
  );
}
