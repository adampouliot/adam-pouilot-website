import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { usePanes } from "@/components/panes";

/** Link to a project's walkthrough, which opens in a pane on top of where the link is. */
export function ProjectLink({ slug, children }: { slug: string; children: ReactNode }) {
  const { opening } = usePanes();
  return (
    <Link {...opening(slug)} className="go">
      {children}
    </Link>
  );
}
