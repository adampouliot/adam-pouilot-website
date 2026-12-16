import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ThrustCurve } from "./ThrustCurve";
import type { Overlay } from "./ModelScene";
import { partLabel, type Photo, type Project } from "./types";

const ModelScene = lazy(() => import("./ModelScene"));

const pad2 = (n: number) => String(n).padStart(2, "0");

function Mono({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`font-mono text-[11px] uppercase tracking-[0.14em] ${className}`}>{children}</span>;
}

/** Full-screen walkthrough of one project's model, chapter by chapter. */
export function ModelPage({ project }: { project: Project }) {
  const { chapters } = project;
  const [chapter, setChapter] = useState(0);
  const [hoverItem, setHoverItem] = useState<number | null>(null);
  const [hoverPart, setHoverPart] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const photoOpen = useRef(false);
  photoOpen.current = photo !== null;
  const aside = useRef<HTMLElement>(null);
  const overlay = useRef<Overlay>({ markers: [], path: null });
  const c = chapters[chapter];

  const go = useCallback(
    (n: number) => {
      setChapter(Math.max(0, Math.min(chapters.length - 1, n)));
      setHoverItem(null);
    },
    [chapters.length],
  );

  // A new project starts from its first chapter.
  useEffect(() => {
    setChapter(0);
    setReady(false);
  }, [project.slug]);
  const step = useCallback(
    (d: number) => {
      setChapter((cur) => Math.max(0, Math.min(chapters.length - 1, cur + d)));
      setHoverItem(null);
    },
    [chapters.length],
  );

  useEffect(() => setMounted(true), []);

  // Each chapter starts at its own framing.
  useEffect(() => {
    setZoom(1);
    setSelected(null);
    aside.current?.scrollTo({ top: 0 });
  }, [chapter]);

  const zoomBy = useCallback((f: number) => setZoom((z) => Math.max(0.5, Math.min(8, z * f))), []);
  const resetView = useCallback(() => {
    setZoom(1);
    setSelected(null);
  }, []);

  // Wheel and arrow keys walk through the chapters on large screens.
  useEffect(() => {
    let acc = 0;
    let lockedUntil = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !window.matchMedia("(min-width: 1024px)").matches) return; // ctrl+wheel is pinch-zoom on the model
      if (photoOpen.current) return;
      // Let a long chapter's text (photos and all) scroll before moving on.
      const el = aside.current;
      if (el && e.target instanceof Node && el.contains(e.target)) {
        const more = e.deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0;
        if (more) {
          acc = 0;
          lockedUntil = performance.now() + 400;
          return;
        }
      }
      e.preventDefault();
      const now = performance.now();
      if (now < lockedUntil) return;
      acc += e.deltaY;
      if (Math.abs(acc) > 40) {
        step(acc > 0 ? 1 : -1);
        acc = 0;
        lockedUntil = now + 750;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (photoOpen.current) {
        if (e.key === "Escape") setPhoto(null);
        return;
      }
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) step(1);
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) step(-1);
      if (e.key === "Escape") resetView();
      if (e.key === "+" || e.key === "=") zoomBy(1.35);
      if (e.key === "-" || e.key === "_") zoomBy(1 / 1.35);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [step, resetView, zoomBy]);

  const prev = chapters[chapter - 1];
  const next = chapters[chapter + 1];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background text-foreground antialiased lg:h-[100dvh] lg:overflow-hidden">
      <header className="flex items-center justify-between border-b border-border px-6 py-3.5 sm:px-10">
        <Link to="/" hash="projects" className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <Mono className="text-foreground">Adam Pouliot</Mono>
        </Link>
        <Mono className="hidden text-muted-foreground sm:block">{project.kicker}</Mono>
        <Link to="/" hash="projects" className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary">
          ← Back
        </Link>
      </header>

      <div className="flex flex-1 flex-col-reverse lg:min-h-0 lg:flex-row">
        {/* ---------- text ---------- */}
        <aside ref={aside} className="flex flex-col px-6 py-8 sm:px-10 lg:w-[400px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-t-0 lg:py-10">
          <div key={c.id} className="animate-chapter-in">
            <Mono className="text-primary">
              {pad2(chapter)} / {pad2(chapters.length - 1)} · {c.nav}
            </Mono>
            <h1 className="mt-4 font-display text-5xl uppercase leading-[0.9] tracking-[-0.03em] sm:text-6xl">{c.title}</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-foreground/90">{c.body}</p>

            {c.specs && (
              <dl className="mt-6 divide-y divide-border border-y border-border">
                {c.specs.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-sm">{k}</dt>
                    <dd className="text-right font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            {c.items.length > 0 && (
              <ol className="mt-6 divide-y divide-border border-y border-border">
                {c.items.map((it, i) => (
                  <li
                    key={`${i}-${it.label}`}
                    onMouseEnter={() => setHoverItem(i)}
                    onMouseLeave={() => setHoverItem(null)}
                    className={`flex cursor-default items-center gap-3 py-2 transition-colors ${hoverItem === i ? "text-primary" : ""}`}
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-sm border font-mono text-[10px] ${
                        hoverItem === i ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm">{it.label}</span>
                    <span className="text-right font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{it.spec}</span>
                  </li>
                ))}
              </ol>
            )}

            {c.curve && <ThrustCurve />}

            {c.photos && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {c.photos.map((p) => (
                  <button key={p.src} type="button" onClick={() => setPhoto(p)} className="group text-left">
                    <img src={p.src} alt={p.caption} loading="lazy" className="aspect-square w-full border border-border object-cover transition-opacity group-hover:opacity-80" />
                    <span className="mt-1.5 block text-xs leading-snug text-muted-foreground group-hover:text-foreground">{p.caption}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between gap-4 pt-10">
            {prev ? (
              <button type="button" onClick={() => step(-1)} className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground">
                ← {prev.nav}
              </button>
            ) : (
              <span />
            )}
            {next && (
              <button type="button" onClick={() => step(1)} className="border-b border-primary pb-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:text-primary">
                Next · {next.nav} →
              </button>
            )}
          </div>
        </aside>

        {/* ---------- model ---------- */}
        <main className="sticky top-0 z-10 h-[46vh] min-h-[300px] overflow-hidden border-b border-border bg-background lg:relative lg:h-auto lg:flex-1 lg:border-b-0">
          {mounted && (
            <Suspense fallback={null}>
              <div className="absolute inset-0">
                <ModelScene
                  project={project}
                  chapter={chapter}
                  hoverItem={hoverItem}
                  onHoverPart={setHoverPart}
                  onReady={() => setReady(true)}
                  overlay={overlay}
                  zoom={zoom}
                  selected={selected}
                  onSelect={setSelected}
                  onZoomBy={zoomBy}
                />
              </div>
            </Suspense>
          )}
          {!ready && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <Mono className="text-muted-foreground">Loading model…</Mono>
            </div>
          )}

          {/* numbered callouts, positioned every frame by the scene */}
          <svg key={`path-${c.id}`} className="animate-chapter-in pointer-events-none absolute inset-0 h-full w-full">
            <polyline
              ref={(el) => {
                overlay.current.path = el;
              }}
              fill="none"
              className="stroke-foreground/45"
              strokeWidth={1}
            />
          </svg>
          <div key={`markers-${c.id}`} className="animate-chapter-in pointer-events-none absolute inset-0">
            {c.items.map((it, i) => (
              <div
                key={`${i}-${it.label}`}
                ref={(el) => {
                  overlay.current.markers[i] = el;
                }}
                className="absolute left-0 top-0 will-change-transform"
                style={{ transform: "translate(-999px,-999px)" }}
              >
                <span
                  onMouseEnter={() => setHoverItem(i)}
                  onMouseLeave={() => setHoverItem(null)}
                  onClick={() => setSelected((cur) => (cur === it.parts[0] ? null : it.parts[0]))}
                  className={`pointer-events-auto -ml-2.5 cursor-pointer -mt-2.5 grid h-5 w-5 place-items-center rounded-sm border font-mono text-[10px] transition-colors ${
                    hoverItem === i ? "border-primary bg-primary text-primary-foreground" : "border-foreground/60 bg-background text-foreground"
                  }`}
                >
                  {i + 1}
                </span>
              </div>
            ))}
          </div>

          {/* the real flight, over the model */}
          {c.video && (
            <div key={c.video.id} className="animate-chapter-in absolute inset-0 z-10 grid place-items-center bg-background/95 p-4 pt-14 sm:p-10 sm:pt-16">
              <div className="w-full max-w-4xl">
                <div className="aspect-video w-full overflow-hidden rounded-sm border border-border bg-card">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${c.video.id}?rel=0`}
                    title={c.video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <Mono className="mt-3 block text-muted-foreground">Video · {c.video.credit}</Mono>
              </div>
            </div>
          )}

          {/* chapter nav */}
          <nav className="absolute right-4 top-4 z-20 flex gap-1 overflow-x-auto sm:right-6 sm:top-6 lg:flex-col lg:gap-1.5">
            {chapters.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => go(i)}
                className={`flex items-center gap-2 whitespace-nowrap px-1 text-left font-mono text-[10px] uppercase tracking-[0.14em] transition-colors sm:text-[11px] ${
                  i === chapter ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className={`hidden h-3 w-px lg:block ${i === chapter ? "bg-primary" : "bg-transparent"}`} />
                <span className={i === chapter ? "text-primary" : ""}>{pad2(i)}</span>
                <span className="hidden lg:inline">{ch.nav}</span>
              </button>
            ))}
          </nav>

          {!c.video && (
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-6">
              <div className="flex flex-col items-start gap-3">
                <div className="pointer-events-auto flex overflow-hidden rounded-sm border border-border bg-background/80 backdrop-blur">
                  {[
                    ["+", "Zoom in", () => zoomBy(1.35)],
                    ["−", "Zoom out", () => zoomBy(1 / 1.35)],
                    ["⟲", "Reset view", resetView],
                  ].map(([label, title, fn], i) => (
                    <button
                      key={title as string}
                      type="button"
                      title={title as string}
                      aria-label={title as string}
                      onClick={fn as () => void}
                      className={`grid h-8 w-8 place-items-center font-mono text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${i ? "border-l border-border" : ""}`}
                    >
                      {label as string}
                    </button>
                  ))}
                </div>
                <Mono className="text-primary">
                  {selected ? (
                    <>
                      {partLabel(project, selected)}
                      <span className="text-muted-foreground"> · Esc to zoom out</span>
                    </>
                  ) : hoverPart ? (
                    partLabel(project, hoverPart)
                  ) : (
                    ""
                  )}
                </Mono>
              </div>
              <Mono className="hidden text-right text-muted-foreground sm:block">
                Drag to spin · Click a part to zoom<span className="hidden lg:inline"> · Scroll to walk through</span>
              </Mono>
            </div>
          )}
        </main>
      </div>
      {photo && (
        <div role="dialog" aria-modal="true" aria-label={photo.caption} onClick={() => setPhoto(null)} className="fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center gap-4 bg-background/95 p-4 sm:p-10">
          <img src={photo.src} alt={photo.caption} className="max-h-[82vh] max-w-full border border-border object-contain" />
          <p className="max-w-2xl text-center text-sm text-muted-foreground">{photo.caption}</p>
          <button type="button" onClick={() => setPhoto(null)} className="absolute right-4 top-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground sm:right-10 sm:top-8">
            Close ✕
          </button>
        </div>
      )}
    </div>
  );
}
