import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { flushSync } from "react-dom";
import { isWide, type Deck } from "./deck";
import { EDGE, getPress, type Block, type Job } from "./press";
import type { Beat, Figure, Look, Photo } from "./types";

/*
 * A sheet of coloured paper with one subject on it: a picture, a sentence and a
 * very large word. It is there or it isn't. When it comes up its picture is
 * printed in a fraction of a second. From one drawing to the next the drawing
 * moves to its new pose. Anything else starts on clean paper: what was there goes
 * in one frame, text and picture together, and nothing is printed over it.
 *
 * Drawings share the sheet with the word. A photo is shown whole with nothing on
 * top of it: the word goes, and the sentence is set larger beside it.
 */

/** In ms: printing the colour of a drawing, printing a photo, moving a drawing. */
const PRINT = 180;
const DEVELOP = 240;
const MOVE = 340;
/** Share of the dots that are there from the first frame. The lines of a drawing all are. */
const FIRST = 0.4;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** The part of the sheet a drawing is fitted to: above the word and mostly beside the sentence. */
const frameFor = (
  wide: boolean,
  width: number,
  height: number,
  say: number,
  word: number,
  /** Where the sentence ends. */
  beside: number,
): Job["frame"] => {
  const top = wide ? Math.min(36, height * 0.05) : 56;
  // Beside the word there is only the sentence to keep out of the way of.
  const h = height - top - (wide ? word + 50 : say + 80);
  if (!wide) return { x: width / 2, y: top + h / 2, w: width * 0.88, h };
  const [left, right] = [Math.max(width * 0.3, beside + 12), width * 0.96];
  return { x: (left + right) / 2, y: top + h / 2, w: right - left, h };
};
/** The whole sheet, around the text, for the map. */
const wholeFrameFor: typeof frameFor = (wide, width, height, say, word, beside) => {
  if (!wide) return { ...frameFor(wide, width, height, say - 50, word, beside), w: width - 48 };
  const edge = Math.min(40, height * 0.05);
  return {
    x: width / 2,
    y: height / 2,
    w: width - edge * 2,
    h: height - edge * 2,
    clear: [beside + EDGE, height - say - 24 - EDGE],
  };
};

export type Pick = { key: string; slug: string; name: string; x: number; y: number };

export type SheetProps = {
  id?: string;
  look: Look;
  word: string;
  beats: Beat[];
  /** Whose sheet it is: a logo that stays in the corner through all its beats. */
  mark?: { src: string; alt: string; href: string; size: [number, number] };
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
  beats: told,
  mark,
  figure,
  nameOf,
  onOpen,
  onArrive,
  deck,
  start,
  covered,
}: SheetProps & {
  deck: Deck;
  /** Told which beat of the deck is up, and the colour of its paper. */
  onArrive: (step: number, paper: string) => void;
  /** The deck's number for its first beat. */
  start: number;
  /** Something is on top of it. */
  covered: boolean;
}) {
  const page = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const type = useRef<HTMLDivElement>(null);
  const job = useRef<Job | null>(null);
  // A beat with names starts with the photo of the first.
  const beats = useMemo(
    () => told.map((b) => (b.names ? { ...b, photo: b.names[0].photo } : b)),
    [told],
  );
  /** Which of the names is up. */
  const named = useRef(0);
  const [name, setName] = useState(0);
  const show = (i: number) => {
    named.current = i;
    setName(i);
  };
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
    const all = (what: string) =>
      beats.map((_, i) => box.querySelector<HTMLElement>(`${what}[data-beat="${i}"]`)!);
    const [says, plates] = [all(".say"), all(".plate")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let seen = "";
    let asked = false;
    let live = true;
    let block: Block | null = null;
    const photos = new Map<string, NonNullable<Job["photo"]>>();

    /** The beat it is on, or -1 while another sheet is up. */
    let now = -1;
    /** Where the picture is between beats, and the move it is making. */
    let at = 0;
    /** Which of its names. */
    let up = 0;
    let move = { from: 0, since: 0, takes: 0 };
    /** When the picture started printing, once there is one. */
    let printing: number | null = null;
    /** Whether the press has taken over from the plain photo it opens with. */
    let opened = false;
    /** When it began. What is up right away is printed already, so that a pane slides in with
        its drawing on it. */
    let born: number | null = null;

    /** Whether the drawing can just move from one beat to another. Not past a photo, and
        not from one part in focus back to everything, which would all jump out at once. */
    const moves = (a: number, b: number) =>
      !beats.slice(Math.min(a, b), Math.max(a, b) + 1).some((x) => x.photo || x.numbers) &&
      !(beats[a].focus && !beats[b].focus) &&
      beats[a].only?.join() === beats[b].only?.join();

    const prepare = (p: NonNullable<typeof press>) => {
      asked = true;
      if (figure)
        p.load(figure).then(
          (b) => live && (block = b),
          (error) => console.error(error),
        );
      for (const photo of beats.flatMap((b) => b.names?.map((n) => n.photo) ?? b.photo ?? []))
        if (!photos.has(photo.src))
          p.develop(photo).then(
            (texture) => live && photos.set(photo.src, { texture, focal: photo.fills }),
            () => {},
          );
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      born ??= time;
      const goal = deck.read(time) - start;
      const here = goal >= 0 && goal < beats.length;

      // Get things ready a few beats ahead.
      if (press && !asked && goal > -8 && goal < beats.length + 5) prepare(press);

      if (here && goal !== now) {
        if (now >= 0 && moves(now, goal)) {
          move = { from: at, since: time, takes: still.matches ? 0 : MOVE };
        } else {
          at = goal;
          printing = null;
          seen = "";
        }
        now = goal;
        picked.current = null;
        named.current = 0;
        up = 0;
        // With the picture, not a frame after it.
        flushSync(() => {
          setBeat(goal);
          setName(0);
          setPick(null);
        });
        box.dataset.on = "";
        onArrive(start + goal, beats[goal].photo?.ground ?? look.paper);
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

      // Another name's photo takes the place of the last one, from bare paper.
      if (up !== named.current) {
        up = named.current;
        printing = null;
        seen = "";
      }
      const wanted = beats[goal].names?.[up].photo ?? beats[goal].photo;
      const photo = wanted && photos.get(wanted.src);
      // Until then the opening photo is simply on the page, and is not printed again.
      const plain = !!wanted && start === 0 && goal === 0 && !opened;
      if (plain && !photo) return;

      // Printing starts when there is something to print.
      if (printing === null && (wanted ? photo : block))
        printing = time - born < 400 ? -Infinity : time;
      // One that fills the sheet has type on it that has to be readable from the start.
      const takes = still.matches || wanted?.fills ? 0 : wanted ? DEVELOP : PRINT;
      const p =
        printing === null ? 0 : takes && printing > 0 ? clamp01((time - printing) / takes) : 1;
      const printed = printing === null ? 0 : FIRST + (1 - FIRST) * easeOut(p);

      const width = box.clientWidth;
      const height = box.clientHeight;
      // Room for the sentence that is up, and for the word.
      const say = says[goal];
      const sheetBox = box.getBoundingClientRect();
      const wordBox = words.lastElementChild!.firstElementChild!.getBoundingClientRect();
      const low = height - (wordBox.top - sheetBox.top) + 6;
      const wide = isWide(width, height);
      const wordEnd = wordBox.right - sheetBox.left + 20;
      const { whole: around } = beats[goal];
      // One corner for both where the drawing goes around them, not two with a scrap in between.
      const right = Math.max(say.offsetWidth + words.offsetLeft, around ? wordEnd : 0);
      const room: Job["type"] = [
        low + 24 + say.offsetHeight,
        wide ? right : 1e5,
        low,
        wide ? Math.max(wordEnd, right) : 1e5,
      ];
      // The most any sentence needs that the drawing stays up for.
      const tallest =
        low +
        (around
          ? Math.max(...says.map((s, i) => (beats[i].whole ? s.offsetHeight : 0)))
          : (words.firstElementChild as HTMLElement).offsetHeight);
      const put = plates[goal]?.getBoundingClientRect();
      // On the sheet, which itself can be on the move.
      const place = put && {
        x: put.left - sheetBox.left,
        y: put.top - sheetBox.top,
        w: put.width,
        h: put.height,
      };
      const i = Math.min(Math.floor(at), beats.length - 1);
      const next: Job = {
        width,
        height,
        wide,
        look,
        block: wanted || beats[goal].numbers ? null : block,
        from: beats[i],
        to: beats[Math.min(i + 1, beats.length - 1)],
        t: at - i,
        now: beats[goal],
        frame: (around ? wholeFrameFor : frameFor)(wide, width, height, tallest, low, right),
        picked: picked.current,
        photo,
        type: room,
        printed,
        slip: 1 - easeOut(p),
        place,
      };
      const key = [width, height, ...room, at, p, printed, next.picked, !!photo]
        .concat(place ? Object.values(place) : [])
        .map((x) => (typeof x === "number" ? Math.round(x * 1000) : x))
        .join();
      if (key === seen) return;
      seen = key;
      job.current = next;
      press.print(sheet, next);
      if (!opened && (photo || block)) {
        opened = true;
        setPressed(true);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [beats, deck, figure, look, onArrive, start]);

  /** What is under the pointer, if it has a name. */
  const find = (e: React.PointerEvent | React.MouseEvent) => {
    if (!nameOf || !job.current || beats[beat].photo) return null;
    const { left, top } = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - left, e.clientY - top];
    const part = getPress()?.partAt(job.current, x, y);
    const found = part && { ...part, x, y };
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

  useEffect(() => {
    if (covered) unpoint();
  }, [covered]);

  const Heading = start === 0 ? "h1" : "h2";
  const { photo: showing } = beats[beat];
  const fills = !!showing?.fills;
  const whole = !!showing && !fills;

  const said = (b: Beat, i: number) => (
    <div key={i} data-beat={i} className="say" data-on={i === beat || undefined}>
      {b.text}
    </div>
  );
  /** Where a photo goes. The press prints it there; until it runs, and where it can't, here it is. */
  const plate = (photo: Photo, i: number) => (
    <div
      key={i}
      data-beat={i}
      className={photo.fills ? "plate absolute inset-0" : "plate"}
      style={
        {
          "--shape": photo.size[0] / photo.size[1],
          background: start === 0 && i === 0 && !pressed ? photo.ground : undefined,
        } as CSSProperties
      }
    >
      {(broken ? i === beat : start === 0 && i === 0 && !pressed) && (
        <img
          src={photo.src}
          alt={photo.alt}
          fetchPriority="high"
          className="h-full w-full object-cover"
          // The same part of it as the press prints.
          style={{ objectPosition: photo.fills?.map((x) => `${x * 100}%`).join(" ") }}
        />
      )}
    </div>
  );

  return (
    <div
      ref={page}
      data-on={start === 0 ? "" : undefined}
      className="sheet absolute inset-0 overflow-hidden"
      style={
        {
          "--paper": look.paper,
          "--ink": look.ink,
          "--spot": look.spot,
          "--blank": look.blank,
        } as CSSProperties
      }
      // Reading on with the Tab key brings up what is being read.
      onFocusCapture={(e) => {
        const i = e.target.closest<HTMLElement>(".say")?.dataset.beat;
        if (i && start + +i !== deck.read(performance.now())) deck.goTo(start + +i);
      }}
    >
      {beats.map((b, i) => b.photo?.fills && plate(b.photo, i))}
      <canvas
        ref={canvas}
        role="img"
        aria-hidden={!!beats[beat].numbers}
        aria-label={
          (beats[beat].names?.[name].photo ?? beats[beat].photo)?.alt ?? `Drawing: ${word}`
        }
        className="absolute inset-0 h-full w-full"
        style={{ cursor: pick && onOpen ? "pointer" : undefined }}
        onPointerMove={(e) => e.pointerType !== "touch" && point(find(e))}
        onPointerLeave={unpoint}
        // It can't be selected itself, so a press on it wouldn't let go of what is.
        onPointerDown={() => window.getSelection()?.removeAllRanges()}
        onClick={(e) => {
          const found = find(e);
          if (found && onOpen) onOpen(found);
          else point(found);
        }}
      />

      <div
        ref={type}
        className="pointer-events-none absolute inset-x-5 bottom-[calc(var(--bar)+1.25rem)] @min-[640px]:inset-x-8 @min-[640px]:bottom-[calc(var(--bar)+1.75rem)]"
        style={{ color: fills ? "var(--paper)" : undefined }}
      >
        <div className="grid items-end">
          {beats.map((b, i) => (!b.photo || b.photo.fills) && said(b, i))}
        </div>
        <Heading
          className="word"
          style={{ "--letters": word.length, opacity: whole ? 0 : 1 } as CSSProperties}
        >
          <span>{word}</span>
        </Heading>
      </div>
      {beats.map(
        (b, i) =>
          b.photo &&
          !b.photo.fills && (
            <div
              key={i}
              className="spread"
              data-names={!!b.names || undefined}
              data-upright={b.photo.size[0] < b.photo.size[1] || undefined}
              style={{ "--shape": b.photo.size[0] / b.photo.size[1] } as CSSProperties}
            >
              {b.names ? (
                <div className="beside">
                  <ul className="names" data-on={i === beat || undefined}>
                    {b.names.map(({ name: called, note, href }, k) => {
                      const Row = href ? "a" : "button";
                      return (
                        <li key={called} data-up={k === name || undefined}>
                          <Row
                            {...(href
                              ? { href, target: "_blank", rel: "noreferrer" }
                              : { type: "button" as const })}
                            onPointerEnter={() => show(k)}
                            onFocus={() => show(k)}
                            onClick={() => show(k)}
                          >
                            <strong>{called}</strong> <span>{note}</span>
                          </Row>
                        </li>
                      );
                    })}
                  </ul>
                  {said(b, i)}
                </div>
              ) : (
                said(b, i)
              )}
              <div className="room">{plate(b.photo, i)}</div>
            </div>
          ),
      )}

      {beats.map(
        (b, i) =>
          b.numbers && (
            <ul key={i} className="numbers" data-on={i === beat || undefined}>
              {b.numbers.map(([figure, of]) => (
                <li key={of}>
                  <strong>{figure}</strong> {of}
                </li>
              ))}
            </ul>
          ),
      )}
      {mark && (
        <a
          href={mark.href}
          target="_blank"
          rel="noreferrer"
          className="absolute left-5 top-5 w-[clamp(6rem,12cqw,13rem)] @min-[640px]:left-8 @min-[640px]:top-7"
        >
          <img src={mark.src} alt={mark.alt} width={mark.size[0]} height={mark.size[1]} />
        </a>
      )}

      {pick && nameOf && (
        <div
          aria-hidden
          className="tag pointer-events-none absolute left-0 top-0"
          style={{
            transform: `translate(min(${pick.x + 14}px, 100cqw - 100% - 12px), ${pick.y + 16}px)`,
          }}
        >
          {nameOf(pick)}
        </div>
      )}
    </div>
  );
}
