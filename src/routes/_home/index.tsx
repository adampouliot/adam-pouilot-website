import { createFileRoute } from "@tanstack/react-router";

const TITLE = "Adam Pouliot";
const DESCRIPTION =
  "Co-founder and CEO of Kato, which helps University of Maryland students find apartments. Also builds rockets.";

// The page itself is drawn by the layout, so that it can stay under a walkthrough.
export const Route = createFileRoute("/_home/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0c110f" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => null,
});
