import type { ComponentProps } from "react";
import { Link } from "@tanstack/react-router";

type Props = { slug: string } & Pick<
  ComponentProps<"a">,
  "className" | "style" | "children" | "onPointerEnter" | "onPointerLeave"
>;

/** Link to a project's walkthrough, which slides up over this page.
    The L2 rocket keeps its original, shorter address. */
export function ProjectLink({ slug, ...rest }: Props) {
  const shared = { resetScroll: false, viewTransition: { types: ["open"] }, ...rest };
  return slug === "l2-rocket" ? (
    <Link to="/rocket" {...shared} />
  ) : (
    <Link to="/projects/$slug" params={{ slug }} {...shared} />
  );
}
