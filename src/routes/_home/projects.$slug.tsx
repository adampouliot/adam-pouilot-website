import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { Exhibit } from "@/components/model/Exhibit";
import { projects } from "@/projects";

/** Models that had a page of their own and are now only on the home page. */
const ON_HOME: Record<string, string> = {
  "college-park": "kato",
  "idea-factory": "startup-shell",
};

export const Route = createFileRoute("/_home/projects/$slug")({
  loader: ({ params }) => {
    if (ON_HOME[params.slug]) throw redirect({ to: "/", hash: ON_HOME[params.slug] });
    const project = projects[params.slug];
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.title },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description },
        ]
      : [],
  }),
  component: ProjectModel,
});

function ProjectModel() {
  const project = Route.useLoaderData();
  // A new project starts from its first scene.
  return <Exhibit key={project.slug} project={project} />;
}
