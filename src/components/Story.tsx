import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/*
 * The scroll story both kinds of page are told with. A page is a column of
 * scenes over one fixed drawing. Each scene holds the screen while its text is
 * read; if it has a photo, the photo opens from a small window to the whole
 * screen before the page moves on. Between scenes the drawing moves.
 */

export type Story = {
  /** Where the drawing is: 1.5 is halfway from the second scene to the third. */
  at: number;
  sections: (HTMLElement | null)[];
  texts: (HTMLElement | null)[];
  /** The photo's frame, and the screen-sized layer inside it. */
  photos: (HTMLElement | null)[];
  insides: (HTMLElement | null)[];
  /** The words behind the drawing. */
  words: (HTMLElement | null)[];
  links: (HTMLElement | null)[];
  opened: number[];
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The photo's small window, as shares of the screen. */
const windowFor = (width: number) =>
  width >= 1024 ? { x: 0.765, y: 0.13, w: 0.21, h: 0.25 } : { x: 0.62, y: 0.655, w: 0.33, h: 0.13 };

export function useStory(): RefObject<Story> {
  const story = useRef<Story>({
    at: 0,
    sections: [],
    texts: [],
    photos: [],
    insides: [],
    words: [],
    links: [],
    opened: [],
  });

  useEffect(() => {
    const still = prefersStill();
    let frame = 0;
    let before = performance.now();
    let first = true;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const s = story.current;
      const dt = Math.min((now - before) / 1000, 0.05);
      before = now;
      const k = first || still ? 1 : 1 - Math.exp(-dt * 9);
      first = false;

      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const rects = s.sections.map((el) => el?.getBoundingClientRect());

      // The drawing rests while a scene holds the screen and moves between scenes.
      let goal = rects.length - 1;
      for (let i = 0; i < rects.length - 1; i++) {
        const [a, b] = [rects[i], rects[i + 1]];
        if (!a || !b) continue;
        // A photo still covers the drawing when its scene lets go: wait until some of it shows.
        const start = a.bottom - vh + (s.photos[i] ? 0.35 * vh : 0);
        if (start > 0) {
          goal = i;
          break;
        }
        if (b.top > 0) {
          goal = i + smooth(clamp01(-start / (b.top - start)));
          break;
        }
      }
      if (still) goal = Math.round(goal);
      s.at += (goal - s.at) * k;
      if (Math.abs(goal - s.at) < 1e-4) s.at = goal;

      const small = windowFor(vw);
      rects.forEach((r, i) => {
        if (!r) return;
        const near = r.top < vh * 1.5 && r.bottom > -vh * 0.5;
        const hold = r.height - vh;
        const read = hold > 1 ? clamp01(-r.top / hold) : 1;
        const photo = s.photos[i];
        let open = photo && hold > 1 ? smooth(clamp01((read - 0.22) / 0.48)) : photo ? 1 : 0;
        if (still) open = Math.round(open);
        s.opened[i] = mix(s.opened[i] ?? open, open, k);
        const o = s.opened[i];

        if (photo && near && hold > 1) {
          const [x, y] = [mix(small.x, 0, o) * vw, mix(small.y, 0, o) * vh];
          photo.style.left = `${x}px`;
          photo.style.top = `${y}px`;
          photo.style.width = `${mix(small.w, 1, o) * vw}px`;
          photo.style.height = `${mix(small.h, 1, o) * vh}px`;
          const inside = s.insides[i];
          if (inside) {
            inside.style.transform = `translate(${-x}px, ${-y}px)`;
            inside.style.width = `${vw}px`;
            inside.style.height = `${vh}px`;
            inside.style.setProperty("--open", clamp01((o - 0.75) * 4).toFixed(3));
          }
        }

        // Text and word come in as their scene takes the screen.
        const arrived = i === 0 ? 1 : clamp01(1 - r.top / (vh * 0.45));
        const text = s.texts[i];
        if (text) {
          const opacity = arrived * (1 - clamp01(o * 2.5));
          text.style.opacity = opacity.toFixed(3);
          text.style.visibility = opacity < 0.05 ? "hidden" : "visible";
        }
        const word = s.words[i];
        if (word) {
          const gone = photo ? (o > 0.995 ? 1 : 0) : clamp01((vh - r.bottom) / (vh * 0.4));
          const up = still ? Math.round(arrived) : smooth(arrived);
          const down = 1 - up + gone;
          word.style.transform = `translateY(calc(${(down * 100).toFixed(2)}% + ${(down * 4).toFixed(2)}rem))`;
        }
      });

      const here = Math.round(s.at);
      s.links.forEach((el, i) => {
        if (i === here) el?.setAttribute("aria-current", "true");
        else el?.removeAttribute("aria-current");
      });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return story;
}

/** A word set as wide as its container allows (and no taller than half the screen). */
export function Word({ children, className = "" }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // Width of the word in ems. The guess only has to hold until the font has loaded.
  const [ems, setEms] = useState(children.length * 0.6);
  useEffect(() => {
    let live = true;
    const measure = () => {
      const el = ref.current;
      if (!live || !el) return;
      // Measured on a copy at a fixed size: the word itself may be inside a photo that is still small.
      const copy = el.cloneNode(true) as HTMLElement;
      copy.style.cssText = "position:fixed;visibility:hidden;font-size:200px";
      el.parentElement?.append(copy);
      setEms(copy.getBoundingClientRect().width / 200);
      copy.remove();
    };
    measure();
    document.fonts.load("500 200px Archivo", children).then(measure);
    return () => {
      live = false;
    };
  }, [children]);
  return (
    <span className={`word block ${className}`}>
      <span
        ref={ref}
        className="inline-block"
        style={{ fontSize: `min(${(100 / ems).toFixed(3)}cqw, 46vh)` }}
      >
        {children}
      </span>
    </span>
  );
}

export type ScenePhoto = { src: string; alt: string; position?: string };

/** One scene. `text` goes with the drawing; `caption` with the photo. */
export function Scene({
  story,
  index,
  id,
  text,
  photo,
  caption,
  word,
  children,
}: {
  story: RefObject<Story>;
  index: number;
  id?: string;
  text: ReactNode;
  photo?: ScenePhoto;
  caption?: ReactNode;
  /** Set again inside the photo, in line with the one behind the drawing. */
  word?: string;
  /** Anything else laid over the photo. */
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      ref={(el) => {
        story.current.sections[index] = el;
      }}
      className={`relative mb-[45dvh] ${photo ? "h-[250dvh]" : "h-[150dvh]"}`}
    >
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div
          ref={(el) => {
            story.current.texts[index] = el;
          }}
          className="say absolute left-5 top-20 sm:left-8 lg:top-[13dvh]"
        >
          {text}
        </div>
        {photo && (
          <div
            ref={(el) => {
              story.current.photos[index] = el;
            }}
            onClick={(e) => {
              // The small window opens on a click too.
              const section = story.current.sections[index];
              if ((story.current.opened[index] ?? 0) > 0.5 || !section) return;
              e.preventDefault();
              const top = section.getBoundingClientRect().top + window.scrollY;
              window.scrollTo({ top: top + (section.offsetHeight - window.innerHeight) * 0.8 });
            }}
            className="photo pointer-events-auto absolute left-[76.5%] top-[13%] h-1/4 w-[21%] overflow-hidden"
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              style={{ objectPosition: photo.position }}
              className="h-full w-full object-cover"
            />
            <div className="photo-grain absolute inset-0" />
            <div
              ref={(el) => {
                story.current.insides[index] = el;
              }}
              className="absolute left-0 top-0"
            >
              <div className="photo-shade absolute inset-0" />
              <div className="say absolute left-5 top-20 opacity-[var(--open,0)] sm:left-8 lg:top-[13dvh]">
                {caption}
              </div>
              {word && (
                <h2 className="absolute inset-x-5 bottom-8 sm:inset-x-8">
                  <Word>{word}</Word>
                </h2>
              )}
              {children}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
