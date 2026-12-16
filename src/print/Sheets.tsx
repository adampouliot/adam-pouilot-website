import { useEffect, useMemo, useRef, type RefObject } from "react";
import { createDeck, STEP } from "./deck";
import { Sheet, type SheetProps } from "./Sheet";

const DOWN = ["ArrowDown", "PageDown", " "];
const UP = ["ArrowUp", "PageUp"];

/** Sheets of paper, one at a time, changed by scrolling. */
export function Sheets({
  sheets,
  scroller,
  covered = false,
}: {
  sheets: SheetProps[];
  /** What scrolls, if not the page. */
  scroller?: RefObject<HTMLElement | null>;
  /** Something is on top of them. */
  covered?: boolean;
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
        () => scroller?.current ?? window,
      ),
    [count, scroller],
  );

  // A key press is one beat.
  useEffect(() => {
    if (covered) return;
    const onKey = (e: KeyboardEvent) => {
      const by = DOWN.includes(e.key) ? 1 : UP.includes(e.key) ? -1 : 0;
      if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element).closest?.("a, button, input, textarea")) return;
      e.preventDefault();
      deck.goTo(deck.read(performance.now()).step + (e.shiftKey && e.key === " " ? -by : by));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [covered, deck]);

  return (
    <div
      ref={track}
      className="relative"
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
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        {sheets.map((s, i) => (
          <Sheet key={s.word} {...s} deck={deck} start={starts[i]} />
        ))}
      </div>
    </div>
  );
}
