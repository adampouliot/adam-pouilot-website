import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { HomeBelow } from "@/components/Home";
import { ProjectLink } from "@/components/ProjectLink";
import { looks, sheetOf } from "@/print/looks";
import type { SheetProps } from "@/print/Sheet";
import { Sheets } from "@/print/Sheets";
import type { Project } from "@/print/types";

/** A text with some of its words opening other projects. */
const linked = (text: string, links: Record<string, string> = {}) => {
  const words = Object.keys(links);
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.join("|")})`)).map((part) =>
    links[part] ? (
      <ProjectLink key={part} slug={links[part]} className="go">
        {part}
      </ProjectLink>
    ) : (
      part
    ),
  );
};

/** One project's walkthrough: a sheet of its own, on top of the home page. */
export function Exhibit({ project }: { project: Project }) {
  const scroller = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLAnchorElement>(null);
  const homeBelow = useContext(HomeBelow);
  const [film, setFilm] = useState<string | null>(null);

  // So that the arrow keys scroll the walkthrough.
  useEffect(() => scroller.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (film) setFilm(null);
      else close.current?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [film]);

  const beats = useMemo(
    () =>
      project.beats.map((b) => ({
        view: project.view,
        ...b,
        text: (
          <p>
            {linked(b.text, b.links)}
            {b.film && (
              <>
                {" "}
                <button type="button" className="go" onClick={() => setFilm(b.film ?? null)}>
                  Watch it
                </button>
                .
              </>
            )}
          </p>
        ),
      })),
    [project],
  );
  const sheets = useMemo<SheetProps[]>(
    () => [
      {
        look: looks[sheetOf(project.slug)],
        word: project.name,
        beats,
        figure: [{ model: project }],
        nameOf: (part) => project.labels[part.name] ?? part.name,
      },
    ],
    [project, beats],
  );

  return (
    <div
      ref={scroller}
      tabIndex={-1}
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain outline-none"
    >
      <main>
        <Sheets sheets={sheets} scroller={scroller} />
      </main>

      {film && (
        <div className="fixed inset-0 z-10 bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${film}?rel=0&autoplay=1`}
            title={`Film of ${project.name}`}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}

      <div
        className="fixed right-5 top-5 z-20 sm:right-8"
        style={{ "--paper": looks[sheetOf(project.slug)].paper } as React.CSSProperties}
      >
        {film ? (
          <button type="button" className="tag" onClick={() => setFilm(null)}>
            Close
          </button>
        ) : (
          <Link
            ref={close}
            to="/"
            hash={homeBelow ? undefined : sheetOf(project.slug)}
            resetScroll={!homeBelow}
            className="tag"
          >
            Close
          </Link>
        )}
      </div>
    </div>
  );
}
