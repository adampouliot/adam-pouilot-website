import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Project } from "./types";

const ModelScene = lazy(() => import("./ModelScene"));

/** Slowly turning line drawing of a project's model that opens its 3D walkthrough. */
export function ModelTile({ project, label, small = false, cta = "Take it apart in 3D ↗" }: { project: Project; label: string; small?: boolean; cta?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  // Load three.js and the model once the tile is near the screen, and only
  // animate while it is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
        setOnScreen(entry.isIntersecting);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Link
      ref={ref}
      {...(project.slug === "l2-rocket" ? { to: "/rocket" as const } : { to: "/projects/$slug" as const, params: { slug: project.slug } })}
      className={`group relative block overflow-hidden rounded-sm border border-border bg-card transition-colors hover:border-primary/60 ${small ? "aspect-[4/3]" : "aspect-[16/9]"}`}
      aria-label={`Explore ${project.name} in 3D`}
    >
      {visible && (
        <Suspense fallback={null}>
          <div className="pointer-events-none absolute inset-0">
            <ModelScene project={project} chapter={0} preview paused={!onScreen} surfaceVar="--card" />
          </div>
        </Suspense>
      )}
      <span className="absolute left-2 top-2 rounded-sm bg-card/85 px-1.5 py-1 font-mono text-[10px] uppercase leading-none tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      {small ? (
        <span className="absolute bottom-2 right-2 font-mono text-[10px] uppercase tracking-[0.14em] text-primary transition-transform group-hover:-translate-y-0.5">
          3D ↗
        </span>
      ) : (
        <span className="absolute bottom-3 right-3 rounded-sm bg-primary px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-primary-foreground transition-transform group-hover:-translate-y-0.5">
          {cta}
        </span>
      )}
    </Link>
  );
}
