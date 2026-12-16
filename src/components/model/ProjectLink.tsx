import type { ReactNode, Ref } from "react";
import { Link } from "@tanstack/react-router";

/** Link to a project's walkthrough. The L2 rocket keeps its original, shorter address. */
export function ProjectLink({
  slug,
  className,
  children,
  ref,
}: {
  slug: string;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLAnchorElement>;
}) {
  return slug === "l2-rocket" ? (
    <Link ref={ref} to="/rocket" resetScroll={false} viewTransition className={className}>
      {children}
    </Link>
  ) : (
    <Link
      ref={ref}
      to="/projects/$slug"
      params={{ slug }}
      resetScroll={false}
      viewTransition
      className={className}
    >
      {children}
    </Link>
  );
}
