import { createFileRoute, notFound } from "@tanstack/react-router";
import { ModelPage } from "@/components/model/ModelPage";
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
  return <ModelPage project={Route.useLoaderData()} />;
}
