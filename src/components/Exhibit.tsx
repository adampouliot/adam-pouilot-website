import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { HomeBelow } from "@/components/Home";
import { ProjectLink } from "@/components/ProjectLink";
import { looks, sheetOf } from "@/print/looks";
import { Sheet, type Pick } from "@/print/Sheet";
import type { Project } from "@/print/types";
import { projectAfter } from "@/projects";

/** One project's walkthrough: a sheet of its own, laid over the home page. */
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

  const figure = useMemo(() => [{ model: project }], [project]);
  const beats = useMemo(() => {
    const next = projectAfter(project.slug);
    return project.beats.map((b, i) => ({
      view: project.view,
      ...b,
      text: (
        <p>
          {b.text}
          {b.film && (
            <>
              {" "}
              <button type="button" className="go" onClick={() => setFilm(b.film ?? null)}>
                Watch it
              </button>
              .
            </>
          )}
          {i === project.beats.length - 1 && (
            <>
              {" "}
              Next up is{" "}
              <ProjectLink slug={next.slug} className="go">
                {next.name}
              </ProjectLink>
              .
            </>
          )}
        </p>
      ),
    }));
  }, [project]);
  const nameOf = useCallback((part: Pick) => project.labels[part.name] ?? part.name, [project]);

  return (
    <div
      ref={scroller}
      tabIndex={-1}
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain outline-none"
    >
      <main>
        <Sheet
          first
          last
          look={looks[sheetOf(project.slug)]}
          word={project.name}
          beats={beats}
          figure={figure}
          scroller={scroller}
          nameOf={nameOf}
        />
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
            viewTransition={{ types: ["close"] }}
            className="tag"
          >
            Close
          </Link>
        )}
      </div>
    </div>
  );
}
