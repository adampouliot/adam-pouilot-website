import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createFileRoute, Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import { Exhibit } from "@/components/Exhibit";
import { Home } from "@/components/Home";
import { addressOf, keepPlace, placeOf, usePanes, type Pane } from "@/components/panes";
import { looks, sheetOf } from "@/print/looks";
import { projects } from "@/projects";

/*
 * The home page, and the walkthroughs that are open on top of it. Each comes in from the
 * right in a pane that leaves a tenth of what it was opened from in view, under a screen of
 * dots. That strip is the way back: it stays as it was, and clicking it closes what is on it.
 */
export const Route = createFileRoute("/_home")({ component: HomeLayout });

/** In ms, how long a pane takes to slide. The same is in styles.css. */
const SLIDE = 380;

function HomeLayout() {
  const router = useRouter();
  const { panes, closeTo } = usePanes();
  const atHome = useRouterState({ select: (s) => s.location.pathname === "/" });
  const open = panes.length > 0;

  // The server doesn't know how many are open, so the page begins with the last of them alone,
  // in the right place (--landed, see Home). Nothing slides until it has been there once.
  const [here, setHere] = useState(false);
  const [slides, setSlides] = useState(false);
  useLayoutEffect(() => setHere(true), []);
  useEffect(() => setSlides(true), []);
  const shown = here ? panes : panes.slice(-1);

  // The ones that were closed stay until they have slid away.
  const [last, setLast] = useState(shown);
  const [leaving, setLeaving] = useState<(Pane & { depth: number })[]>([]);
  if (last !== shown && last.map((p) => p.id).join() !== shown.map((p) => p.id).join()) {
    setLast(shown);
    const gone = [...leaving, ...last.map((p, depth) => ({ ...p, depth }))];
    setLeaving(slides ? gone.filter((p) => !shown.some((s) => s.id === p.id)) : []);
  }
  useEffect(() => {
    if (!leaving.length) return;
    const timer = setTimeout(() => setLeaving([]), SLIDE + 40);
    return () => clearTimeout(timer);
  }, [leaving]);

  // Closing one goes back to the link that opened it.
  const before = useRef(panes);
  useEffect(() => {
    const closed = before.current[panes.length];
    before.current = panes;
    if (!closed) return;
    const under = document.querySelector("main:not([inert]), .pane > section:not([inert])");
    const address = addressOf(closed.slug).to.replace("$slug", closed.slug);
    const link = under?.querySelector<HTMLElement>(
      `.sheet[data-on] .say[data-on] a[href="${address}"]`,
    );
    if (!link) return;
    // Outlined only for someone who is going by the Tab key.
    link.toggleAttribute("data-quiet", !tabbing.current);
    link.addEventListener("blur", () => link.removeAttribute("data-quiet"), { once: true });
    link.focus({ preventScroll: true });
  }, [panes]);
  const tabbing = useRef(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Tab" && (tabbing.current = true);
    const onPointer = () => void (tabbing.current = false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  // The home page stays where it is and as wide as it is while something is over it.
  useLayoutEffect(() => {
    const page = document.documentElement;
    const bar = window.innerWidth - page.clientWidth;
    page.style.overflow = open ? "hidden" : "";
    document.body.style.paddingRight = open && bar ? `${bar}px` : "";
  }, [open]);
  const kept = useRef<number | null>(null);
  useLayoutEffect(() => {
    // As a share of the page, in case the window changes size meanwhile.
    const page = document.documentElement;
    const goTo = (at: number) =>
      window.scrollTo({ top: at * page.scrollHeight, behavior: "instant" });
    if (open && kept.current === null) {
      if (!slides) {
        // What is under a walkthrough someone lands on is the sheet it belongs to.
        const at = placeOf(`under/${panes[0].id}`);
        if (at) goTo(at);
        else document.getElementById(sheetOf(panes[0].slug))?.scrollIntoView();
      }
      kept.current = window.scrollY / page.scrollHeight;
      keepPlace(`under/${panes[0].id}`, kept.current);
    }
    // Going back, the router would go to the place in the address, if there is one.
    return router.subscribe("onRendered", () => {
      if (kept.current === null) return;
      goTo(kept.current);
      if (!open) kept.current = null;
    });
  }, [open, panes, router, slides]);

  /** The screen of dots on a layer, with this many panes over it. */
  const veil = (over: number, depth: number) => (
    <div
      aria-hidden
      className="veil"
      data-on={over > 0 || undefined}
      data-deep={over > 1 || undefined}
      data-slides={slides || undefined}
      // The second click of a double click on a link can land here.
      onClick={(e) => e.detail < 2 && closeTo(depth)}
      // The link that was clicked is often under here, and so the pointer is too.
      onWheel={(e) =>
        document
          .querySelector(".pane > section:not([inert]) > [data-scroller]")
          ?.scrollBy({ top: e.deltaY * (e.deltaMode ? 16 : 1), behavior: "instant" })
      }
    />
  );
  const all = [
    ...shown.map((p, depth) => ({ ...p, depth, gone: false })),
    ...leaving.map((p) => ({ ...p, gone: true })),
  ];
  return (
    <>
      {(atHome || open) && <Home covered={open} />}
      {veil(shown.length, 0)}
      {all.map(({ slug, id, depth, gone }) => {
        const over = gone ? 0 : shown.length - 1 - depth;
        const onTop = !gone && !over;
        const style = {
          "--depth": here ? depth + 1 : "var(--landed, 1)",
          "--ink": looks[sheetOf(slug)].ink,
        };
        return (
          <div
            key={id}
            className="pane"
            data-slides={slides || undefined}
            data-gone={gone || undefined}
            style={style as CSSProperties}
          >
            <section
              role="dialog"
              aria-modal={onTop}
              aria-label={projects[slug].name}
              inert={!onTop}
            >
              <Exhibit
                id={id}
                project={projects[slug]}
                onTop={onTop}
                onClose={() => closeTo(depth)}
              />
            </section>
            {veil(over, depth + 1)}
          </div>
        );
      })}
      <Outlet />
    </>
  );
}
