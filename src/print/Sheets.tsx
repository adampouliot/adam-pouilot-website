import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createDeck, STEP } from "./deck";
import { Sheet, type SheetProps } from "./Sheet";
import { createWheel } from "./wheel";

const DOWN = ["ArrowDown", "PageDown", " "];
const UP = ["ArrowUp", "PageUp"];

/** This many beats by wheel in this many ms is someone on their way somewhere. */
const HURRY = { beats: 5, within: 3000 };
/** In ms, how long the word about the arrow keys stays up, and how long after they are used. */
const TIP = 3200;
const USED = 180;
/** Whether someone knows about the arrow keys, from using them or from having been told, which
    happens once. The browser remembers it for the next visit. */
const KNOWS = "knows-arrow-keys";
let knows = false;
const knowsArrows = () => {
  try {
    knows ||= localStorage.getItem(KNOWS) !== null;
  } catch {
    // Then only for this visit.
  }
  return knows;
};
const learnArrows = () => {
  if (knowsArrows()) return;
  knows = true;
  try {
    localStorage.setItem(KNOWS, "");
  } catch {
    // The same.
  }
};

/** In px, how far a finger goes before the beat changes under it. */
const SWIPE = 36;

/** Whether moving over this is for something else: a long message, or a page that is zoomed in. */
const elsewhere = (target: EventTarget | null) => {
  const field = (target as Element | null)?.closest?.("textarea");
  return (
    (!!field && field.scrollHeight > field.clientHeight) ||
    (window.visualViewport?.scale ?? 1) > 1.01
  );
};

/** Everything around the page that the browser colours in itself: past the ends of it, beside
    the notch of a phone, behind its address bar. */
const surround = (paper: string) => {
  document.documentElement.style.background = paper;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", paper);
};

const Arrow = ({ up = false }) => (
  <svg viewBox="0 0 16 16">
    <path d={up ? "M8 14V3M3 8l5-5 5 5" : "M8 2v11M3 8l5 5 5-5"} />
  </svg>
);

/** Sheets of paper, one at a time, changed by scrolling the page, or the [data-scroller] it is in. */
export function Sheets({
  sheets,
  covered = false,
  from,
  onArrive,
}: {
  sheets: SheetProps[];
  /** Something is on top of them. */
  covered?: boolean;
  /** The beat to begin on, if not the first. */
  from?: () => number | undefined;
  /** Told which beat is up, and the colour of its paper. */
  onArrive?: (step: number, paper: string) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const starts = useMemo(() => {
    let n = 0;
    return sheets.map((s) => (n += s.beats.length) - s.beats.length);
  }, [sheets]);
  const count = starts[starts.length - 1] + sheets[sheets.length - 1].beats.length;
  const deck = useMemo(
    () =>
      createDeck(
        count,
        () => track.current,
        () => ruler.current,
        () => track.current?.closest<HTMLElement>("[data-scroller]") ?? window,
      ),
    [count],
  );

  // The sheets on top have their own colour, and this one's has to come back after them.
  const paper = useRef("");
  const under = useRef(covered);
  useEffect(() => {
    under.current = covered;
    if (!covered && paper.current) surround(paper.current);
  }, [covered]);
  const arrive = useCallback(
    (step: number, colour: string) => {
      paper.current = colour;
      if (!under.current) surround(colour);
      onArrive?.(step, colour);
    },
    [onArrive],
  );

  useLayoutEffect(() => {
    const step = from?.();
    if (step) deck.goTo(step);
    // Only where it begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Whether the word about the arrow keys is up, and which of them has just been used. */
  const [tip, setTip] = useState<boolean | "up" | "down">(false);

  // A key press is one beat.
  useEffect(() => {
    if (covered) return;
    const onKey = (e: KeyboardEvent) => {
      const by = DOWN.includes(e.key) ? 1 : UP.includes(e.key) ? -1 : 0;
      if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
      const on = e.target as Element;
      if (on.closest?.("input, textarea") || (e.key === " " && on.closest?.("a, button"))) return;
      e.preventDefault();
      if (e.key.startsWith("Arrow")) {
        learnArrows();
        setTip((up) => up && (by < 0 ? "up" : "down"));
      }
      deck.goTo(deck.read(performance.now()) + (e.shiftKey && e.key === " " ? -by : by));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [covered, deck]);

  // So is a push of the wheel, over the strips beside a pane too. Anyone who is going through
  // them fast is told about the arrow keys.
  useEffect(() => {
    if (covered) return;
    let steps: number[] = [];
    const turn = createWheel((by, time) => {
      const step = deck.read(performance.now());
      deck.goTo(step + by);
      if (step + by < 0 || step + by >= count) return;
      steps = [...steps, time].filter((t) => time - t < HURRY.within);
      if (steps.length < HURRY.beats || knowsArrows()) return;
      steps = [];
      learnArrows();
      setTip(true);
    });
    const onWheel = (e: WheelEvent) => {
      // With Ctrl it is zooming.
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || elsewhere(e.target)) return;
      e.preventDefault();
      turn(e.deltaY * (e.deltaMode ? 40 : 1), e.timeStamp);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [count, covered, deck]);
  // And so is a swipe with a finger.
  useEffect(() => {
    if (covered) return;
    let from: { x: number; y: number } | null = null;
    let done = false;
    const onStart = ({ touches, target }: TouchEvent) => {
      const [{ clientX: x, clientY: y }] = touches;
      from = touches.length === 1 && !elsewhere(target) ? { x, y } : null;
      done = false;
    };
    const onMove = (e: TouchEvent) => {
      if (!from || e.touches.length > 1) return;
      const down = from.y - e.touches[0].clientY;
      if (Math.abs(e.touches[0].clientX - from.x) > Math.abs(down) && !done) return;
      const step = deck.read(performance.now());
      // Pulling the first one down is for reloading.
      if (step === 0 && down < 0 && !done) return;
      if (e.cancelable) e.preventDefault();
      if (done || Math.abs(down) < SWIPE) return;
      done = true;
      deck.goTo(step + Math.sign(down));
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
    };
  }, [covered, deck]);
  useEffect(() => {
    if (!tip) return;
    const timer = setTimeout(() => setTip(false), tip === true ? TIP : USED);
    return () => clearTimeout(timer);
  }, [tip]);

  return (
    <div
      ref={track}
      className="relative overflow-clip"
      style={{ height: `calc(${(count - 1) * STEP * 100}svh + 100lvh)` }}
    >
      <div ref={ruler} className="absolute w-0" style={{ height: `${STEP * 100}svh` }} />
      {sheets.map(
        ({ id }, i) =>
          id && (
            <div
              key={id}
              id={id}
              className="absolute"
              style={{ top: `${starts[i] * STEP * 100}svh` }}
            />
          ),
      )}
      {/* As tall as the screen of a phone gets, with the type above where its address bar
          can be (--bar), so that nothing moves when that comes and goes. */}
      <div className="sticky top-0 h-[100svh]">
        <div className="stage absolute inset-x-0 top-0 h-[100lvh] overflow-hidden">
          {sheets.map((s, i) => (
            <Sheet
              key={s.word}
              {...s}
              deck={deck}
              onArrive={arrive}
              start={starts[i]}
              covered={covered}
            />
          ))}
          <div aria-hidden className="tip" data-on={(tip && !covered) || undefined}>
            <kbd data-used={tip === "up" || undefined}>
              <Arrow up />
            </kbd>
            <kbd data-used={tip === "down" || undefined}>
              <Arrow />
            </kbd>
            Arrow keys are faster
          </div>
        </div>
      </div>
    </div>
  );
}
