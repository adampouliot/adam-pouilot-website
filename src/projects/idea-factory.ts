import type { Project, Vec3 } from "@/components/model/types";

/*
 * The E.A. Fernandez IDEA Factory, where the Startup Shell is. Built by
 * scripts/models/idea-factory.ts from photos, OpenStreetMap footprints and
 * the county's LiDAR heights. Metres; x east along Stadium Drive, y north, z up.
 */

const ABOVE = [
  "First floor",
  "Second floor",
  "Precast box",
  "Dichroic window",
  "Window frame",
  "Brick pier",
  "North wing",
  "Penthouse",
  "Fan well",
  "Startup Shell",
  "Roof terrace",
  "Grand stair",
  "Innovation Bridge",
];
const BOX = ["Precast box", "Dichroic window", "Window frame", "Brick pier"];
const up = (names: string[], h: number) =>
  Object.fromEntries(names.map((n) => [n, [0, h, 0] as Vec3]));

export const ideaFactory: Project = {
  slug: "idea-factory",
  name: "IDEA Factory",
  title: "IDEA Factory 3D — Adam Pouliot",
  description:
    "A line-drawn 3D model of the E.A. Fernandez IDEA Factory at the University of Maryland, home of the Startup Shell, built from photos.",
  modelUrl: "/models/idea-factory.glb",
  // Seen from Stadium Drive: east to the right, up is up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.38, -0.75, 0],
  idle: "turn",
  scenes: [
    {
      text: "Startup Shell started in a storage closet in 2012. Now it has the glass end of this building.",
      focus: ABOVE,
      green: ["Startup Shell"],
    },
    {
      text: "The building, pulled apart. Pick a piece to look closer.",
      green: ["Startup Shell"],
      offsets: {
        ...up(BOX, 10),
        "Fan well": [0, 18, 0],
        Penthouse: [0, 16, 0],
        Basement: [0, -6, 0],
        "Mat slab": [0, -10, 0],
      },
      photo: {
        src: "/projects/startup-shell/talk.jpg",
        alt: "A full room facing two speakers at Startup Shell",
        text: "A talk the Shell hosted with Z Fellows.",
        position: "50% 60%",
      },
    },
  ],
  labels: {
    "First floor": "First floor · Scholl Center",
    "Second floor": "Second floor · café",
    "Roof terrace": "Ortanez Family Terrace",
    Basement: "Basement · Quantum Technology Center",
  },
};
