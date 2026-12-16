import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { flushSync } from "react-dom";
import type { Deck } from "./deck";
import { getPress, type Block, type Job } from "./press";
import type { Beat, Figure, Look } from "./types";

/*
 * A sheet of coloured paper with one subject on it: a picture, a sentence and a
 * very large word. It is there or it isn't. When it comes up its picture is
 * printed in a sixth of a second, and from beat to beat the drawing moves to its
 * next pose, or the photo is printed over it, in not much more.
 */

/** In ms: printing a sheet, moving a drawing, printing a photo over it. */
const PRINT = 170;
const MOVE = 340;
const DEVELOP = 260;
/** Share of the dots that are there from the first frame. */
const FIRST = 0.5;
/** How far the picture gives with the scroll, as a share of the sheet's height per step. */
const GIVE = 0.05;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** The part of the sheet a drawing is fitted to: above the word and mostly beside the sentence. */
const frameFor = (width: number, height: number, say: number, word: number): Job["frame"] => {
  const wide = width >= 900;
  const top = wide ? 36 : 56;
  // Beside the word there is only the sentence to keep out of the way of.
  const h = height - top - (wide ? word + 50 : say + 40);
  return { x: width * (wide ? 0.63 : 0.5), y: top + h / 2, w: width * (wide ? 0.66 : 0.88), h };
};
/** The same over the whole width, for drawings that leave room for the sentence themselves. */
const wholeFrameFor = (width: number, height: number, say: number, word: number) => {
  if (width < 900) return { ...frameFor(width, height, say, word), x: width / 2, w: width - 48 };
  const h = height - 56 - word;
  return { x: width / 2, y: 56 + h / 2, w: width - 112, h };
};

export type Pick = { key: string; slug: string; name: string; x: number; y: number };

export type SheetProps = {
  id?: string;
  look: Look;
  word: string;
  beats: Beat[];
  /** What its drawings are of. */
  figure?: Figure;
  /** Names what is under the pointer, if it has a name. */
  nameOf?: (part: Pick) => string | undefined;
  /** Opens it. */
  onOpen?: (part: Pick) => void;
};

export function Sheet({
  look,
  word,
  beats,
  figure,
  nameOf,
  onOpen,
  deck,
  start,
}: SheetProps & {
  deck: Deck;
  /** The deck's number for its first beat. */
  start: number;
}) {
  const page = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const type = useRef<HTMLDivElement>(null);
  const job = useRef<Job | null>(null);
  const picked = useRef<string | null>(null);
  const [beat, setBeat] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [broken, setBroken] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);

  useLayoutEffect(() => {
    const press = getPress();
    const [box, sheet, words] = [page.current, canvas.current, type.current];
    if (!box || !sheet || !words) return;
    if (!press) setBroken(true);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let before = performance.now();
    let seen = "";
    let asked = false;
    let live = true;
    let block: Block | null = null;
    const photos = new Map<string, NonNullable<Job["photo"]>>();

    /** The beat it is on, or -1 while another sheet is up. */
    let now = -1;
    /** Where the picture is between beats, and the move it is making. */
    let at = 0;
    let move = { from: 0, since: 0, takes: 0 };
    /** When the picture started printing, once there is one. */
    let printing: number | null = null;
    let lean = 0;

    /** The last drawing at or before a beat. */
    const drawn = (i: number) => {
      while (i > 0 && beats[i].photo) i--;
      return beats[i].photo ? undefined : beats[i];
    };

    const prepare = (p: NonNullable<typeof press>) => {
      asked = true;
      if (figure)
        p.load(figure).then(
          (b) => live && (block = b),
          (error) => console.error(error),
        );
      for (const { photo } of beats)
        if (photo)
          p.develop(photo).then(
            (texture) =>
              live && photos.set(photo.src, { texture, focal: photo.focal, left: photo.left }),
            () => {},
          );
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((time - before) / 1000, 0.05);
      before = time;
      const place = deck.read(time);
      const goal = place.step - start;
      const here = goal >= 0 && goal < beats.length;

      // Get things ready a few beats ahead.
      if (press && !asked && goal > -8 && goal < beats.length + 5) prepare(press);

      if (here && goal !== now) {
        const arriving = now < 0;
        if (arriving) {
          at = goal;
          printing = null;
          lean = place.lean;
          seen = "";
        } else {
          const takes = beats[goal].photo || beats[now].photo ? DEVELOP : MOVE;
          move = { from: at, since: time, takes: still.matches ? 0 : takes };
        }
        now = goal;
        picked.current = null;
        // With the picture, not a frame after it.
        flushSync(() => {
          setBeat(goal);
          setPick(null);
        });
        box.dataset.on = "";
      } else if (!here) {
        // The first sheet starts out up, whether or not the page starts there.
        if (box.dataset.on !== undefined) delete box.dataset.on;
        now = -1;
        return;
      }
      if (!press) return;

      if (at !== goal) {
        const t = move.takes ? clamp01((time - move.since) / move.takes) : 1;
        at = t === 1 ? goal : move.from + (goal - move.from) * easeOut(t);
      }
      const give = still.matches ? 0 : place.lean;
      lean += (give - lean) * (1 - Math.exp(-dt * 28));
      if (Math.abs(give - lean) < 0.002) lean = give;

      const i = Math.min(Math.floor(at), beats.length - 1);
      const n = Math.min(i + 1, beats.length - 1);
      const t = at - i;
      const [a, b] = [beats[i], beats[n]];
      const wanted = (a.photo && (t < 1 || !b.photo) ? a.photo : undefined) ?? b.photo;
      const photo = wanted && photos.get(wanted.src);
      const reveal = a.photo ? (b.photo ? 1 : 1 - t) : b.photo ? t : 0;

      // Printing starts when there is something to print.
      if (printing === null && (beats[goal].photo ? photo : block)) printing = time;
      const p = printing === null ? 0 : still.matches ? 1 : clamp01((time - printing) / PRINT);
      const printed = printing === null ? 0 : FIRST + (1 - FIRST) * easeOut(p);

      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      // Room for the sentence that is up, and for the word.
      const says = words.firstElementChild as HTMLElement;
      const say = says.children[goal] as HTMLElement;
      const wordBox = words.lastElementChild!.firstElementChild!.getBoundingClientRect();
      const low = height - (wordBox.top - box.getBoundingClientRect().top) + 6;
      const wide = width >= 900;
      const right = say.offsetWidth + words.offsetLeft;
      const room: Job["type"] = [
        low + 24 + say.offsetHeight,
        wide ? right : 1e5,
        low,
        wide ? Math.max(wordBox.right + 20, right) : 1e5,
      ];
      const tallest = low + says.offsetHeight;
      const whole = !!drawn(goal)?.whole;
      // Coming up on a photo, it is printed on bare paper.
      const bare = p < 1 && at === goal && !!beats[goal].photo;
      const next: Job = {
        width,
        height,
        look,
        block: bare ? null : block,
        from: drawn(i),
        to: b.photo ? drawn(i) : b,
        t: b.photo ? 0 : t,
        now: drawn(goal),
        frame: (whole ? wholeFrameFor : frameFor)(width, height, tallest, low),
        picked: picked.current,
        photo,
        reveal: bare ? printed : reveal,
        type: room,
        printed: beats[goal].photo ? 1 : printed,
        slip: 1 - easeOut(p),
        give: GIVE * height * 0.54,
        shift: lean * GIVE * height,
      };
      const key = [width, height, ...room, at, lean, p, printed, next.picked, !!photo].join();
      if (key === seen) return;
      seen = key;
      job.current = next;
      press.print(sheet, next);
      if (photo || block) setPressed(true);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [beats, deck, figure, look, start]);

  /** What is under the pointer, if it has a name. */
  const find = (e: React.PointerEvent | React.MouseEvent) => {
    if (!nameOf || !job.current || beats[beat].photo) return null;
    const part = getPress()?.partAt(job.current, e.clientX, e.clientY);
    const found = part && { ...part, x: e.clientX, y: e.clientY };
    return found && nameOf(found) ? found : null;
  };
  const point = (found: Pick | null) => {
    picked.current = found && (onOpen ? found.slug : found.key);
    setPick(found);
  };
  const unpoint = () => {
    picked.current = null;
    setPick(null);
  };

  const Heading = start === 0 ? "h1" : "h2";
  const opening = beats[0].photo;

  return (
    <div
      ref={page}
      data-on={start === 0 ? "" : undefined}
      className="sheet absolute inset-0 overflow-hidden"
      style={{ "--paper": look.paper, "--ink": look.ink, "--spot": look.spot } as CSSProperties}
      // Reading on with the Tab key brings up what is being read.
      onFocusCapture={(e) => {
        const i = beats.findIndex((_, k) =>
          type.current?.firstElementChild?.children[k].contains(e.target),
        );
        if (i >= 0 && start + i !== deck.read(performance.now()).step) deck.goTo(start + i);
      }}
    >
      {/* Until the press runs, and where it can't, the photo is just a photo */}
      {beats.map(
        (b, i) =>
          b.photo &&
          (broken ? i === beat : b.photo === opening && !pressed) && (
            <img
              key={i}
              src={b.photo.src}
              alt={b.photo.alt}
              className="plain-photo absolute inset-0 h-full w-full object-cover"
              style={{
                objectPosition: (b.photo.focal ?? [0.5, 0.5]).map((x) => `${x * 100}%`).join(" "),
              }}
            />
          ),
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label={beats[beat].photo?.alt ?? `Drawing: ${word}`}
        className="absolute inset-0 h-full w-full"
        style={{ cursor: pick && onOpen ? "pointer" : undefined }}
        onPointerMove={(e) => e.pointerType !== "touch" && point(find(e))}
        onPointerLeave={unpoint}
        onClick={(e) => {
          const found = find(e);
          if (found && onOpen) onOpen(found);
          else point(found);
        }}
      />

      <div
        ref={type}
        className="pointer-events-none absolute inset-x-5 bottom-5 sm:inset-x-8 sm:bottom-7"
      >
        <div className="grid items-end">
          {beats.map((b, i) => (
            <div key={i} className="say" data-on={i === beat || undefined}>
              {b.text}
            </div>
          ))}
        </div>
        <Heading className="word" style={{ "--letters": word.length } as CSSProperties}>
          <span>{word}</span>
        </Heading>
      </div>

      {pick && nameOf && (
        <div
          aria-hidden
          className="tag pointer-events-none absolute left-0 top-0"
          style={{
            transform: `translate(min(${pick.x + 14}px, 100vw - 100% - 12px), ${pick.y + 16}px)`,
          }}
        >
          {nameOf(pick)}
        </div>
      )}
    </div>
  );
}
