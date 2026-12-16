import { useEffect, useState } from "react";
import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { Home, HomeBelow } from "@/components/Home";

/*
 * Walkthroughs open over the home page, which stays as it was underneath:
 * closing one is putting it down, not loading the page and finding the spot again.
 */
export const Route = createFileRoute("/_home")({ component: HomeLayout });

function HomeLayout() {
  const atHome = useRouterState({ select: (s) => s.matches.some((m) => m.routeId === "/_home/") });
  // Someone who lands on a walkthrough gets the home page when they first go there.
  const [visited, setVisited] = useState(atHome);
  if (atHome && !visited) setVisited(true);

  // Keep the page underneath from scrolling.
  useEffect(() => {
    document.documentElement.style.overflow = atHome ? "" : "hidden";
  }, [atHome]);

  return (
    <HomeBelow.Provider value={visited}>
      {visited && <Home covered={!atHome} />}
      <Outlet />
    </HomeBelow.Provider>
  );
}
