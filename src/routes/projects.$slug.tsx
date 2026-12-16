import { createFileRoute, notFound } from "@tanstack/react-router";
import { Exhibit } from "@/components/model/Exhibit";
import { projects } from "@/projects";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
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
