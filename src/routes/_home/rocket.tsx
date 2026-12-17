import { createFileRoute } from "@tanstack/react-router";
import { l2Rocket } from "@/projects/l2-rocket";

// The L2 rocket's walkthrough keeps its original, shorter address.
export const Route = createFileRoute("/_home/rocket")({
  head: () => ({
    meta: [
      { title: l2Rocket.title },
      { name: "description", content: l2Rocket.description },
      { property: "og:title", content: l2Rocket.title },
      { property: "og:description", content: l2Rocket.description },
    ],
  }),
  component: () => null,
});
