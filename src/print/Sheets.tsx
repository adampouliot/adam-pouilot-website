import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createDeck, STEP } from "./deck";
import { Sheet, type SheetProps } from "./Sheet";

const DOWN = ["ArrowDown", "PageDown", " "];
const UP = ["ArrowUp", "PageUp"];

/** Everything around the page that the browser colours in itself: past the ends of it, beside
    the notch of a phone, behind its address bar. */
const surround = (paper: string) => {
  document.documentElement.style.background = paper;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", paper);
};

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

  // A key press is one beat.
  useEffect(() => {
    if (covered) return;
    const onKey = (e: KeyboardEvent) => {
      const by = DOWN.includes(e.key) ? 1 : UP.includes(e.key) ? -1 : 0;
      if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
      const on = e.target as Element;
      if (on.closest?.("input, textarea") || (e.key === " " && on.closest?.("a, button"))) return;
      e.preventDefault();
      deck.goTo(deck.read(performance.now()) + (e.shiftKey && e.key === " " ? -by : by));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [covered, deck]);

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
        </div>
      </div>
    </div>
  );
}
