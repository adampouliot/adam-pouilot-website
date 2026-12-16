/*
 * Scrolling through a deck of sheets clicks from one beat to the next, like a dial:
 * the picture gives a little with the scroll, and past halfway the next beat is there.
 * Which beat it is depends only on where the page is, so it never stops in between.
 */

/** Screens of scroll from one beat to the next. */
export const STEP = 0.6;
/** How far past a beat, in steps, the next one takes over. Over half, so it can't flutter. */
const CLICK = 0.54;
/** The shortest a beat stays up, in ms, so that a hard flick doesn't strobe. */
const HOLD = 130;

export type Place = {
  /** The beat the deck is on, counted over all its sheets. */
  step: number;
  /** How far the scroll is from it, in steps. */
  lean: number;
};

export type Deck = { read: (time: number) => Place; goTo: (step: number) => void };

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
  let place: Place | null = null;

  const measure = () => ({
    top: track()?.getBoundingClientRect().top ?? 0,
    tall: ruler()?.getBoundingClientRect().height || 1,
  });

  return {
    // Every sheet asks once a frame, and all have to get the same answer.
    read(time) {
      if (place && time === readAt) return place;
      readAt = time;
      const { top, tall } = measure();
      const at = Math.max(0, Math.min(count - 1, -top / tall));
      let step = place?.step ?? Math.round(at);
      if (Math.abs(at - step) > CLICK && time - changed > HOLD) {
        step = Math.round(at);
        changed = time;
      }
      place = { step, lean: Math.max(-CLICK, Math.min(CLICK, at - step)) };
      return place;
    },
    goTo(step) {
      const { top, tall } = measure();
      const to = Math.max(0, Math.min(count - 1, step));
      scroller().scrollBy({ top: top + to * tall, behavior: "instant" });
    },
  };
}
