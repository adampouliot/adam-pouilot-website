import type { Project } from "@/print/types";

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
  view: [0.35, 0.35, 0.2],
  beats: [
    {
      text: "This is the rocket I built the airbrake for. It sits in the middle, and the flaps come out through slots in the side.",
      focus: [...AIRBRAKE, "Airbrake band"],
      spot: [...FLAPS, "Centre gear"],
      view: [0.4, 0.75, 0.1],
      size: 0.85,
      open: 1,
    },
    {
      text: "It had to carry a raw egg too, and couldn't weigh more than 650 grams. Ours came in at 639.",
      photo: {
        src: "/projects/tarc-2023/weigh-in.jpg",
        size: [768, 1024],
        alt: "The rocket standing on a kitchen scale that says 639",
      },
    },
    {
      text: "There it goes.",
      photo: {
        src: "/projects/tarc-2023/liftoff.jpg",
        size: [768, 1024],
        alt: "The rocket leaving the pad in a field as Adam watches",
      },
    },
  ],
  // The airbrake's own motion (pivots from its CAD), shown only in its scene.
  motion: [
    { name: "Flap 1", pivot: [26.38, 0, 0], axis: [0, 0, 1], angle: 65 },
    { name: "Flap 2", pivot: [-13.19, 22.85, 0], axis: [0, 0, 1], angle: 65 },
    { name: "Flap 3", pivot: [-13.19, -22.85, 0], axis: [0, 0, 1], angle: 65 },
    { name: "Centre gear", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
  ],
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
