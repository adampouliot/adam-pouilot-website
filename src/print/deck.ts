/*
 * Scrolling through a deck of sheets clicks from one beat to the next, like a dial.
 * Which beat is up depends only on where the page is, so it never stops in between,
 * and nothing on the sheet moves up or down with the page.
 */

/** Screens of scroll from one beat to the next. */
export const STEP = 0.5;
/** How far past a beat, in steps, the next one takes over. Over half, so it can't flutter. */
const CLICK = 0.54;
/** The shortest a beat stays up, in ms, so that a hard flick doesn't strobe. */
const HOLD = 130;

/** Wide enough for a picture beside the text, which includes a phone on its side. The same
    condition is in styles.css. */
export const isWide = (width: number, height: number) =>
  width >= 900 || (width >= 560 && width / height >= 1.25);

export type Deck = {
  /** The beat the deck is on, counted over all its sheets. */
  read: (time: number) => number;
  goTo: (step: number) => void;
};

/**
 * @param track What the deck is scrolled along.
 * @param ruler An element one step tall.
 */
export function createDeck(
  count: number,
  track: () => HTMLElement | null,
  ruler: () => HTMLElement | null,
  scroller: () => HTMLElement | Window,
): Deck {
  let readAt = -1;
  let changed = -Infinity;
  let step = -1;
  /** How tall a step was when last read. */
  let ruled = 0;

  const measure = () => ({
    top: track()?.getBoundingClientRect().top ?? 0,
    tall: ruler()?.getBoundingClientRect().height || 1,
  });

  return {
    // Every sheet asks once a frame, and all have to get the same answer.
    read(time) {
      if (time === readAt) return step;
      readAt = time;
      const { top, tall } = measure();
      // In a window of another height the same scroll is another beat, so go along with it.
      if (step >= 0 && Math.abs(tall - ruled) > 0.5) {
        ruled = tall;
        scroller().scrollBy({ top: top + step * tall, behavior: "instant" });
        return step;
      }
      ruled = tall;
      const at = Math.max(0, Math.min(count - 1, -top / tall));
      if (step < 0) step = Math.round(at);
      if (Math.abs(at - step) > CLICK && time - changed > HOLD) {
        step = Math.round(at);
        changed = time;
      }
      return step;
    },
    goTo(step) {
      const { top, tall } = measure();
      const to = Math.max(0, Math.min(count - 1, step));
      scroller().scrollBy({ top: top + to * tall, behavior: "instant" });
    },
  };
}
