import type { Project } from "@/print/types";

/*
 * TARC 2022 competition rocket. Part names are the Fusion bodies; sizes come
 * from the CAD (mm). Fusion's z is the rocket's axis, nose up.
 */

const EGGS = ["TARC Egg", "TARC Egg 2"];

export const tarc2022: Project = {
  slug: "tarc-2022",
  name: "TARC 2022",
  title: "TARC 2022 Rocket — Adam Pouliot",
  description:
    "Take apart Adam Pouliot's 2022 Team America Rocketry Challenge rocket in 3D: a two-diameter airframe carrying two raw eggs on a 24 mm motor.",
  modelUrl: "/models/tarc-2022.glb",
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  view: [0.35, 0.35, 0.2],
  beats: [
    {
      text: "There's a national contest where high school teams send raw eggs up in a rocket and try to get them back without a crack. This was ours.",
    },
    {
      text: "The eggs rode lying down, just under the nose.",
      spot: EGGS,
      focus: [...EGGS, "Part 5"],
      offsets: { "TARC Egg": [40, 110, 0], "TARC Egg 2": [-40, 110, 0] },
    },
    {
      text: "And this is all fifteen pieces of it.",
      explode: [0.6, 2.2, 2.2],
      view: [0.45, 0.5, 0.12],
    },
  ],
  labels: {
    "Part 6": "Nose cone",
    "Part 5": "Payload tube",
    "66/56mm Transition": "Transition",
    "Part 7": "Booster tube",
    "Part 12": "Fin",
    "Part 13": "Fin",
    "Part 14": "Fin",
    "TARC Egg": "Egg",
    "TARC Egg 2": "Egg",
    "f39-9": "F39 motor",
    "Part 10": "Motor mount tube",
    "Part 8": "Centering ring",
    "Part 9": "Centering ring",
    "Part 11": "Engine hook",
    "Part 15": "Spacer",
  },
};
