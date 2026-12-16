import type { Project } from "@/components/model/types";

/*
 * TARC 2023 competition rocket, with the airbrake system built in. Built by
 * scripts/models/tarc-2023.ts: the airbrake is its real CAD, the airframe is
 * sized from photos. z is the rocket's axis, nose up.
 */

const FLAPS = ["Flap 1", "Flap 2", "Flap 3"];
const AIRBRAKE = [
  ...FLAPS,
  "Centre gear",
  "Airbrake top plate",
  "Airbrake bottom plate",
  "Airbrake servo",
];

export const tarc2023: Project = {
  slug: "tarc-2023",
  name: "TARC 2023",
  title: "TARC 2023 Rocket — Adam Pouliot",
  description:
    "Take apart Adam Pouliot's 2023 Team America Rocketry Challenge rocket in 3D, with the active airbrake system he designed built into the airframe.",
  modelUrl: "/models/tarc-2023.glb",
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  base: [-0.42, 0.42, 0.13],
  idle: "roll",
  scenes: [
    {
      text: "The next year's rule: carry one raw egg to exactly 850 feet and land it whole.",
      green: ["Egg"],
    },
    {
      text: "So I built a brake into the middle. The flaps swing out and stop it at the right height.",
      focus: [...AIRBRAKE, "Airbrake band"],
      green: [...FLAPS, "Centre gear"],
    },
    {
      text: "Every part. Pick one to look closer.",
      explode: [0.6, 2.2, 2.2],
      photo: {
        src: "/projects/tarc-2023/liftoff.jpg",
        alt: "The rocket leaving the pad in a field as Adam watches",
        text: "639 grams on the pad. The limit was 650.",
        position: "50% 75%",
      },
    },
  ],
  // The airbrake's own motion (pivots from its CAD), shown only in its scene.
  motion: {
    period: 2.2,
    travel: 0.12,
    scenes: [1],
    parts: [
      { name: "Flap 1", pivot: [26.38, 0, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Flap 2", pivot: [-13.19, 22.85, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Flap 3", pivot: [-13.19, -22.85, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Centre gear", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
    ],
  },
  labels: {
    "Flap 1": "Airbrake flap",
    "Flap 2": "Airbrake flap",
    "Flap 3": "Airbrake flap",
    "Airbrake top plate": "Airbrake plate",
    "Airbrake bottom plate": "Airbrake plate",
    "Fin 1": "Fin",
    "Fin 2": "Fin",
    "Fin 3": "Fin",
    "Rail button 1": "Rail button",
    "Rail button 2": "Rail button",
    "Airbrake band": "Forward tube",
    "Aft centering ring": "Centering ring",
    "Forward centering ring": "Centering ring",
  },
};
