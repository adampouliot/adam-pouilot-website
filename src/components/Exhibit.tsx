import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { keepPlace, placeOf } from "@/components/panes";
import { ProjectLink } from "@/components/ProjectLink";
import { looks, sheetOf } from "@/print/looks";
import { shapesOf } from "@/print/shapes";
import type { SheetProps } from "@/print/Sheet";
import { Sheets } from "@/print/Sheets";
import type { Project } from "@/print/types";
import { projects } from "@/projects";

/** A text with some of its words opening other projects. */
const linked = (text: string, links: Record<string, string> = {}) => {
  const words = Object.keys(links);
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.join("|")})`)).map((part) =>
    links[part] ? (
      <ProjectLink key={part} slug={links[part]}>
        {part}
      </ProjectLink>
    ) : (
      part
    ),
  );
};

/** One project's walkthrough: a sheet of its own, in a pane. */
export function Exhibit({
  id,
  project,
  onTop,
  onClose,
}: {
  /** The pane's. */
  id: string;
  project: Project;
  /** Nothing is over it, and it isn't on its way out. */
  onTop: boolean;
  onClose: () => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState<string | null>(null);

  const from = useCallback(() => placeOf(id), [id]);
  const arrive = useCallback((step: number) => keepPlace(id, step), [id]);

  // So that the keys scroll the walkthrough.
  useEffect(() => {
    if (onTop) scroller.current?.focus({ preventScroll: true });
  }, [onTop]);
  useEffect(() => {
    if (!onTop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (film) setFilm(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [film, onClose, onTop]);

  // What can be opened from here should be there when it is.
  useEffect(() => {
    for (const { links = {} } of project.beats)
      for (const slug of Object.values(links)) shapesOf(projects[slug]).catch(() => {});
  }, [project]);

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
        figure: [{ model: project }, ...(project.beside ?? [])],
        nameOf: ({ slug, name }) => projects[slug].labels[name] ?? name,
      },
    ],
    [project, beats],
  );

  return (
    <>
      <div
        ref={scroller}
        tabIndex={-1}
        data-scroller=""
        className="absolute inset-0 overflow-y-auto overscroll-contain outline-none"
      >
        <Sheets sheets={sheets} covered={!onTop} from={from} onArrive={arrive} />
      </div>

      {film && (
        <div className="absolute inset-0 bg-black">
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
        className="absolute right-5 top-5 sm:right-8"
        style={{ "--paper": looks[sheetOf(project.slug)].paper } as CSSProperties}
      >
        <button type="button" className="tag" onClick={() => (film ? setFilm(null) : onClose())}>
          Close
        </button>
      </div>
    </>
  );
}
