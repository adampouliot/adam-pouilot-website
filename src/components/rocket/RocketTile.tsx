import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";

const RocketScene = lazy(() => import("./RocketScene"));

/** Slowly spinning line drawing of the rocket that opens the 3D walkthrough. */
export function RocketTile() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  // Only load three.js and the model once the tile is near the screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Link
      ref={ref}
      to="/rocket"
      className="group relative block aspect-[16/9] overflow-hidden rounded-sm border border-border bg-card transition-colors hover:border-primary/60"
      aria-label="Explore my Level 2 rocket in 3D"
    >
      {visible && (
        <Suspense fallback={null}>
          <div className="pointer-events-none absolute inset-0">
            <RocketScene chapter={0} preview surfaceVar="--card" />
          </div>
        </Suspense>
      )}
      <span className="absolute left-3 top-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        Onyx II · L2 rocket
      </span>
      <span className="absolute bottom-3 right-3 rounded-sm bg-primary px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-primary-foreground transition-transform group-hover:-translate-y-0.5">
        Take it apart in 3D ↗
      </span>
    </Link>
  );
}
