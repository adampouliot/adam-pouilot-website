import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { getPress, type Block, type Job } from "./press";
import type { Beat, Figure, Look } from "./types";

/*
 * A sheet of coloured paper with one subject on it: a picture, a sentence and a
 * very large word. Scrolling through it moves the drawing from pose to pose and
 * then prints the photo over it in dots; the next sheet slides over the top.
 * Everything moves with the scroll and nothing moves without it.
 */

/** Screens of scroll from one beat to the next, and spent still before the next sheet comes. */
const STEP = 0.8;
const REST = 0.2;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/** The part of the sheet a drawing is fitted to: above the word and mostly beside the sentence. */
const frameFor = (width: number, height: number, [say, , word]: Job["type"]) => {
  const wide = width >= 900;
  const top = wide ? 36 : 56;
  // Beside the word there is only the sentence to keep out of the way of.
  const h = height - top - (wide ? word + 50 : say + 40);
  return { x: width * (wide ? 0.63 : 0.5), y: top + h / 2, w: width * (wide ? 0.66 : 0.88), h };
};

export type Pick = { key: string; slug: string; name: string; x: number; y: number };

export function Sheet({
  id,
  look,
  word,
  beats,
  figure,
  first,
  last,
  scroller,
  nameOf,
  onOpen,
}: {
  id?: string;
  look: Look;
  word: string;
  beats: Beat[];
  /** What its drawings are of. */
  figure?: Figure;
  first?: boolean;
  /** Nothing slides over the last sheet. */
  last?: boolean;
  /** What scrolls, if not the page. */
  scroller?: RefObject<HTMLElement | null>;
  /** Names what is under the pointer, if it has a name. */
  nameOf?: (part: Pick) => string | undefined;
  /** Opens it. */
  onOpen?: (part: Pick) => void;
}) {
  const section = useRef<HTMLElement>(null);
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
    const [box, sheet, words] = [section.current, canvas.current, type.current];
    if (!box || !sheet || !words) return;
    if (!press) return setBroken(true);

    let frame = 0;
    let before = performance.now();
    let at = -1;
    let now = -1;
    let seen = "";
    let block: Block | null = null;
    let blockAt = 0;
    let asked = false;
    let live = true;
    const photos = new Map<string, NonNullable<Job["photo"]>>();

    /** The last drawing at or before a beat. */
    const drawn = (i: number) => {
      while (i > 0 && beats[i].photo) i--;
      return beats[i].photo ? undefined : beats[i];
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((time - before) / 1000, 0.05);
      before = time;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const r = box.getBoundingClientRect();

      // Get things ready a few screens ahead.
      if (!asked && r.top < height * 4 && r.bottom > -height * 2) {
        asked = true;
        if (figure)
          press.load(figure).then(
            (b) => {
              if (!live) return;
              block = b;
              blockAt = performance.now();
            },
            (error) => console.error(error),
          );
        for (const { photo } of beats)
          if (photo)
            press.develop(photo).then(
              (texture) =>
                live && photos.set(photo.src, { texture, focal: photo.focal, left: photo.left }),
              () => {},
            );
      }
      if (r.top > height || r.bottom <= 0) {
        at = -1;
        return;
      }

      const s = Math.max(0, Math.min(beats.length - 1, -r.top / (STEP * height)));
      const whole = Math.min(Math.floor(s), Math.max(0, beats.length - 2));
      const goal = beats.length > 1 ? whole + smooth(clamp01((s - whole - 0.15) / 0.7)) : 0;
      // Takes the steps out of a mouse wheel.
      at = at < 0 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 16));
      if (Math.abs(goal - at) < 0.001) at = goal;

      const close = Math.round(at);
      if (close !== now) {
        now = close;
        setBeat(now);
        picked.current = null;
        setPick(null);
      }

      const i = Math.min(Math.floor(at), beats.length - 1);
      const n = Math.min(i + 1, beats.length - 1);
      const t = at - i;
      const [a, b] = [beats[i], beats[n]];
      const photo = a.photo ?? b.photo;
      const reveal = a.photo ? (b.photo ? 1 : 1 - t) : b.photo ? t : 0;
      // Room for the type, which changes with the sentence.
      const says = words.firstElementChild!.children;
      const wordBox = words.lastElementChild!.firstElementChild!.getBoundingClientRect();
      const low = height - (wordBox.top - sheet.getBoundingClientRect().top) + 6;
      const tall = (k: number) => (says[k] as HTMLElement).offsetHeight;
      const tallest = (says[0].parentElement as HTMLElement).offsetHeight;
      const wide = width >= 900;
      const right = (says[i] as HTMLElement).offsetWidth + words.offsetLeft;
      const type: Job["type"] = [
        low + 24 + tall(i) * (1 - t) + tall(n) * t,
        wide ? right : 1e5,
        low,
        wide ? Math.max(wordBox.right + 20, right) : 1e5,
      ];
      const next: Job = {
        width,
        height,
        look,
        block,
        from: drawn(i),
        to: b.photo ? drawn(i) : b,
        t: b.photo ? 0 : t,
        frame: frameFor(width, height, [low + tallest, 0, low, 0]),
        picked: picked.current,
        photo: photo && photos.get(photo.src),
        reveal,
        type,
        // The first time, the drawing is printed while you watch.
        printed: block ? clamp01((time - blockAt) / 450) : 0,
      };
      const key = [width, height, ...type, at, next.picked, next.printed, !!next.photo].join();
      if (key === seen) return;
      seen = key;
      job.current = next;
      press.print(sheet, next);
      if (next.photo || next.block) setPressed(true);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [beats, figure, look]);

  const goTo = useCallback(
    (i: number) => {
      const box = section.current;
      if (!box) return;
      const by = box.getBoundingClientRect().top + i * STEP * window.innerHeight;
      (scroller?.current ?? window).scrollBy({ top: by });
    },
    [scroller],
  );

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

  const Heading = first ? "h1" : "h2";
  const opening = beats[0].photo;
  const screens = 1 + (beats.length - 1) * STEP + (last ? 0 : 1 + REST);

  return (
    <section
      ref={section}
      id={id}
      className="relative"
      style={
        {
          height: `${screens * 100}dvh`,
          marginTop: first ? 0 : "-100dvh",
          "--paper": look.paper,
          "--ink": look.ink,
          "--spot": look.spot,
        } as CSSProperties
      }
    >
      <div className="sheet sticky top-0 h-[100dvh] overflow-hidden">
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
    </section>
  );
}
