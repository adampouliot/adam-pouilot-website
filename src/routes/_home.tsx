import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { Home, HomeBelow } from "@/components/Home";
import { sheetOf } from "@/print/looks";

/*
 * Walkthroughs open over the home page, which stays as it was underneath:
 * closing one is putting it down, not loading the page and finding the spot again.
 */
export const Route = createFileRoute("/_home")({ component: HomeLayout });

/** The sheet of the home page that is up: the last one whose place has been scrolled to. */
const sheetAt = () =>
  [...document.querySelectorAll<HTMLElement>("[data-place]")]
    .filter((el) => el.getBoundingClientRect().top < window.innerHeight / 4)
    .pop()?.id ?? "";

function HomeLayout() {
  const atHome = useRouterState({ select: (s) => s.matches.some((m) => m.routeId === "/_home/") });
  // Someone who lands on a walkthrough gets the home page when they first go there.
  const [visited, setVisited] = useState(atHome);
  if (atHome && !visited) setVisited(true);

  // Keep the page underneath from scrolling.
  useEffect(() => {
    document.documentElement.style.overflow = atHome ? "" : "hidden";
  }, [atHome]);

  // Closing a walkthrough puts you back where you opened it. If you have gone on to one that
  // belongs to another sheet by then, it is that sheet you come back to.
  const slug = useRouterState({
    select: (s) =>
      s.location.pathname === "/rocket" ? "l2-rocket" : s.location.pathname.split("/projects/")[1],
  });
  const opened = useRef<{ sheet: string; at: number } | null>(null);
  useLayoutEffect(() => {
    if (!visited) return;
    const page = document.documentElement;
    if (!slug) {
      opened.current = null;
      return;
    }
    // As a share of the page, in case the window changes size meanwhile.
    opened.current ??= { sheet: sheetAt(), at: window.scrollY / page.scrollHeight };
    const sheet = sheetOf(slug);
    if (sheet === opened.current.sheet)
      window.scrollTo({ top: opened.current.at * page.scrollHeight, behavior: "instant" });
    else document.getElementById(sheet)?.scrollIntoView({ behavior: "instant" });
  }, [slug, visited]);

  return (
    <HomeBelow.Provider value={visited}>
      {visited && <Home covered={!atHome} />}
      <Outlet />
    </HomeBelow.Provider>
  );
}
