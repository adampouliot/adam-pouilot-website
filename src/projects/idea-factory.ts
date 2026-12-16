import type { Model } from "@/components/model/types";

/*
 * The E.A. Fernandez IDEA Factory, where the Startup Shell is. Built by
 * scripts/models/idea-factory.ts from photos, OpenStreetMap footprints and
 * the county's LiDAR heights. Metres; x east along Stadium Drive, y north, z up.
 */
export const ideaFactory: Model = {
  slug: "idea-factory",
  modelUrl: "/models/idea-factory.glb",
  // Seen from Stadium Drive: east to the right, up is up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
};
