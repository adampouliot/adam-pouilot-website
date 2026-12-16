import {
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "@tanstack/react-router";
import { DrawingBoundary } from "@/components/DrawingBoundary";
import { HomeBelow } from "@/components/Home";
import { Stage, useBeats, useCovered, type Beat } from "@/components/Stage";
import { projectAfter } from "@/projects";
import { stopFor } from "@/projects/drawing";
import { ProjectLink } from "./ProjectLink";
import type { Project } from "./types";

const ExhibitScene = lazy(() => import("./ExhibitScene"));

/** One project's walkthrough, laid over the home page. Scrolling takes the model
    apart, dragging turns it and pointing at a part names it. */
export function Exhibit({ project }: { project: Project }) {
  const scroller = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLAnchorElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const state = useBeats(scroller);
  const { beat, progress } = state;
  const homeBelow = useContext(HomeBelow);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [film, setFilm] = useState<{ id: string; beat: number } | null>(null);
  const onReady = useCallback(() => setReady(true), []);
  // A film stops when the page moves on.
  const playing = film?.beat === beat ? film : null;

  useEffect(() => {
    setMounted(true);
    // So that the arrow keys scroll the walkthrough.
    scroller.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (playing) setFilm(null);
      else close.current?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  // A scene is one beat, or two if it ends on a photo.
  const beats = useMemo(() => {
    const list: (Beat & { scene: number })[] = [];
    project.scenes.forEach((s, scene) => {
      list.push({ scene, word: project.name, text: <p>{s.text}</p> });
      const { photo } = s;
      if (!photo) return;
      const own = list.length;
      const { video } = photo;
      list.push({
        scene,
        word: project.name,
        photo,
        text: (
          <p>
            {photo.text}
            {video && (
              <>
                {" "}
                <button
                  type="button"
                  className="go"
                  onClick={() => setFilm({ id: video, beat: own })}
                >
                  Play the film
                </button>
                .
              </>
            )}
          </p>
        ),
      });
    });
    const last = list[list.length - 1];
    const next = projectAfter(project.slug);
    last.text = (
      <>
        {last.text}
        <p className="mt-2">
          Next,{" "}
          <ProjectLink slug={next.slug} className="go">
            {next.name}
          </ProjectLink>
          .
        </p>
      </>
    );
    return list;
  }, [project]);

  const asleep = useCovered(!!beats[beat].photo);

  return (
    <div
      ref={scroller}
      tabIndex={-1}
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-background text-foreground antialiased outline-none"
    >
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-end text-sm font-medium">
        {playing ? (
          <button
            type="button"
            onClick={() => setFilm(null)}
            className="pointer-events-auto cursor-pointer px-5 py-5 hover:opacity-70 sm:px-8"
          >
            Close
          </button>
        ) : (
          <Link
            ref={close}
            to="/"
            hash={homeBelow ? undefined : stopFor(project.slug)}
            resetScroll={!homeBelow}
            viewTransition
            className="pointer-events-auto px-5 py-5 hover:opacity-70 sm:px-8"
          >
            Close
          </Link>
        )}
      </header>

      <main>
        <Stage
          beats={beats}
          state={state}
          drawing={
            mounted && (
              <DrawingBoundary>
                <div
                  className={`h-full transition-opacity duration-200 ${ready ? "" : "opacity-0"}`}
                >
                  <Suspense fallback={null}>
                    <ExhibitScene
                      project={project}
                      goal={beats[beat].scene}
                      progress={progress}
                      asleep={asleep}
                      tag={tag}
                      onReady={onReady}
                    />
                  </Suspense>
                </div>
              </DrawingBoundary>
            )
          }
          over={
            playing && (
              <div className="absolute inset-0 bg-background pt-16">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${playing.id}?rel=0&autoplay=1`}
                  title={`Film of ${project.name}`}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )
          }
        />
      </main>

      <div
        ref={tag}
        aria-hidden
        className="part-name pointer-events-none fixed left-0 top-0 z-20 opacity-0"
      />
    </div>
  );
}
