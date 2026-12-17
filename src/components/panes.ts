import { useCallback, useMemo } from "react";
import { useRouter, useRouterState, type ParsedLocation } from "@tanstack/react-router";
import { projects } from "@/projects";

/*
 * Walkthroughs open in panes, each over part of what it was opened from. Which are
 * open is kept with the page in the browser's history: opening one is a step forward
 * and closing it is a step back, so the Back button and a reload work as they should.
 */

export type Pane = {
  slug: string;
  /** Its own for each time one is opened. */
  id: string;
};

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** The walkthroughs that are open, the last one on top. */
    panes?: Pane[];
    /** How many of them were there from the start, with nothing before them to go back to. */
    landed?: number;
  }
}

/** The L2 rocket keeps its original, shorter address. */
export const addressOf = (slug: string) =>
  slug === "l2-rocket"
    ? ({ to: "/rocket" } as const)
    : ({ to: "/projects/$slug", params: { slug } } as const);

const panesAt = ({ pathname, state }: ParsedLocation): Pane[] => {
  const slug =
    pathname === "/rocket" ? "l2-rocket" : pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1];
  if (!slug || !projects[slug]) return [];
  // Someone who comes in by its address has only that one.
  return state.panes?.at(-1)?.slug === slug
    ? state.panes.filter((p) => projects[p.slug])
    : [{ slug, id: LANDED + slug }];
};

const LANDED = "landed/";
const PLACES = "places";
const placesKept = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(PLACES) ?? "{}");
  } catch {
    return {};
  }
};
/** Where someone was in a pane, for when they reload or come back to it. */
export const placeOf = (id: string): number | undefined => placesKept()[id];
export const keepPlace = (id: string, at: number) => {
  try {
    sessionStorage.setItem(PLACES, JSON.stringify({ ...placesKept(), [id]: at }));
  } catch {
    // Only means that it opens at the start.
  }
};
/** Coming in by an address is starting over. */
const forgetLanded = () => {
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entry?.type !== "navigate") return;
  for (const id of Object.keys(placesKept())) if (id.includes(LANDED)) keepPlace(id, 0);
};
if (typeof window !== "undefined") forgetLanded();

export function usePanes() {
  const router = useRouter();
  const key = useRouterState({ select: (s) => JSON.stringify(panesAt(s.location)) });
  const landed = useRouterState({
    select: (s) => s.location.state.landed ?? Math.min(1, panesAt(s.location).length),
  });
  const panes = useMemo<Pane[]>(() => JSON.parse(key), [key]);

  /** What to give a link, or `navigate`, to open a project on top of what is open. */
  const opening = useCallback(
    (slug: string) => ({
      ...addressOf(slug),
      state: () => ({
        panes: [...panes, { slug, id: `${Date.now().toString(36)}/${slug}` }],
        landed,
      }),
      resetScroll: false,
    }),
    [panes, landed],
  );
  /** Closes what is on top until this many are left. */
  const closeTo = useCallback(
    (left: number) => {
      if (left >= panes.length) return;
      if (left >= landed) router.history.go(left - panes.length);
      else router.navigate({ to: "/", replace: true, resetScroll: false });
    },
    [panes, landed, router],
  );
  return { panes, opening, closeTo };
}
