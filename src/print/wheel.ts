/*
 * One push of the wheel, or one swipe on a trackpad, is one beat, however hard it was. A
 * trackpad goes on sending movement for a second or so after the fingers have left it, which
 * gets smaller all the time, so what counts as another swipe is a pause or a new push.
 */

/** In ms, without any movement, after which the next is another swipe. */
const PAUSE = 140;
/** In ms, the soonest after a beat that another can follow. */
const REST = 260;
/** In px, what a resting finger can give without meaning it. */
const NUDGE = 6;

export function createWheel(onStep: (by: 1 | -1, time: number) => void) {
  let last = -Infinity;
  let stepped = -Infinity;
  let way = 0;
  /** How far this swipe has gone, until it has made its step. */
  let gone = 0;
  let done = false;
  /** How strong the movement is now, and the most and least it was since the step. */
  let now = 0;
  let most = 0;
  let least = 0;
  /** How often in a row it was exactly the same: a wheel with notches being turned. */
  let same = 0;
  let before = 0;

  return (delta: number, time: number) => {
    if (!delta) return;
    const size = Math.abs(delta);
    const to = Math.sign(delta);
    same = delta === before ? same + 1 : 0;
    before = delta;
    const fresh = time - last > PAUSE || to !== way;
    last = time;
    now = fresh ? size : now * 0.6 + size * 0.4;
    if (done && !fresh) {
      most = Math.max(most, now);
      least = now === most ? now : Math.min(least, now);
      const pushed = least < most * 0.6 && now > least * 1.6 + 12;
      const turned = same >= 2 && size >= 40;
      if (time - stepped < REST || !(pushed || turned)) return;
    }
    if (fresh || done) {
      gone = 0;
      done = false;
    }
    way = to;
    gone += size;
    if (gone < NUDGE) return;
    done = true;
    stepped = time;
    most = least = now;
    onStep(to as 1 | -1, time);
  };
}
