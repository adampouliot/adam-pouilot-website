import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Scene, useStory, Word } from "@/components/Story";
import { DrawingBoundary } from "@/components/DrawingBoundary";
import { projectAfter } from "@/projects";
import { stopFor } from "@/projects/drawing";
import { ProjectLink } from "./ProjectLink";
import { partLabel, type Photo, type Project } from "./types";

const ExhibitScene = lazy(() => import("./ExhibitScene"));

/** The photo's words, and its film if it has one. */
function Caption({ photo, onPlay }: { photo: Photo; onPlay: () => void }) {
  return (
    <>
      <p>{photo.text}</p>
      {photo.video && (
        <button type="button" onClick={onPlay} className="go mt-4">
          Play the film
        </button>
      )}
    </>
  );
}

function Film({ id, title, onGone }: { id: string; title: string; onGone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Stop it once the page has moved on.
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && onGone());
    io.observe(ref.current);
    return () => io.disconnect();
  }, [onGone]);
  return (
    <div ref={ref} className="absolute inset-0 bg-background pt-16">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

/** One project's walkthrough: scroll takes it apart, dragging turns it, clicking picks a part. */
export function Exhibit({ project }: { project: Project }) {
  const story = useStory();
  const tag = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const stopFilm = useCallback(() => setPlaying(false), []);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const next = projectAfter(project.slug);

  return (
    <div className="bg-background text-foreground antialiased">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-between px-5 py-5 text-sm font-medium sm:px-8">
        <Link to="/" viewTransition className="pointer-events-auto hover:opacity-70">
          Adam Pouliot
        </Link>
        <Link
          to="/"
          hash={stopFor(project.slug)}
          viewTransition
          className="pointer-events-auto hover:opacity-70"
        >
          Close
        </Link>
      </header>

      <main>
        <div className="relative">
          <div className="sticky top-0 h-[100dvh] overflow-hidden">
            <h1 className="absolute inset-x-5 bottom-8 sm:inset-x-8">
              <Word>{project.name}</Word>
            </h1>
            {mounted && (
              <DrawingBoundary>
                <div
                  className={`corner-fade absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}
                >
                  <Suspense fallback={null}>
                    <ExhibitScene
                      project={project}
                      story={story}
                      tag={tag}
                      selected={selected}
                      onSelect={setSelected}
                      onReady={onReady}
                    />
                  </Suspense>
                </div>
              </DrawingBoundary>
            )}
            {selected && (
              <div className="say absolute left-5 top-20 sm:left-8 lg:top-[13dvh]">
                <p className="text-primary">{partLabel(project, selected)}</p>
                <button type="button" onClick={() => setSelected(null)} className="go mt-4">
                  Put it back
                </button>
              </div>
            )}
          </div>

          <div className="pointer-events-none relative z-10 -mt-[100dvh]">
            {project.scenes.map((s, i) => (
              <Scene
                key={`${project.slug}-${i}`}
                story={story}
                index={i}
                text={<p className={selected ? "invisible" : ""}>{s.text}</p>}
                photo={s.photo}
                caption={s.photo && <Caption photo={s.photo} onPlay={() => setPlaying(true)} />}
              >
                {s.photo?.video && playing && (
                  <Film id={s.photo.video} title={s.photo.alt} onGone={stopFilm} />
                )}
              </Scene>
            ))}
          </div>
        </div>

        <ProjectLink
          slug={next.slug}
          className="relative z-20 flex h-[70dvh] flex-col justify-between bg-background px-5 pb-8 pt-20 transition-colors hover:text-primary sm:px-8"
        >
          <span className="text-sm font-medium">Next</span>
          <Word>{next.name}</Word>
        </ProjectLink>
      </main>

      <div
        ref={tag}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-20 bg-background px-2 py-1 text-sm font-medium opacity-0 transition-opacity"
      />
    </div>
  );
}
