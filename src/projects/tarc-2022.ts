import type { Project } from "@/components/model/types";

/*
 * TARC 2022 competition rocket. Part names are the Fusion bodies; sizes come
 * from the CAD (mm). Fusion's z is the rocket's axis, nose up.
 */

const FINS = ["Part 12", "Part 13", "Part 14"];
const EGGS = ["TARC Egg", "TARC Egg 2"];
const AIRFRAME = ["Part 6", "Part 5", "66/56mm Transition", "Part 7", ...FINS];
const MOTOR_SECTION = ["f39-9", "Part 10", "Part 8", "Part 9", "Part 11", "Part 15"];

export const tarc2022: Project = {
  slug: "tarc-2022",
  name: "TARC 2022",
  title: "TARC 2022 Rocket — Adam Pouliot",
  kicker: "Team America Rocketry Challenge · 2022 season",
  description:
    "Take apart Adam Pouliot's 2022 Team America Rocketry Challenge rocket in 3D: a two-diameter airframe carrying two raw eggs on a 24 mm motor.",
  modelUrl: "/models/tarc-2022.glb",
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  base: [-0.42, 0.42, 0.13],
  idle: "roll",
  chapters: [
    {
      id: "rocket",
      nav: "Rocket",
      title: "TARC 2022",
      body: "The rocket my high school team designed for the 2022 Team America Rocketry Challenge, the national high school rocketry contest. Every flight has to carry raw eggs to a target altitude and bring them back down uncracked.",
      specs: [
        ["Length", "38.5 in · 978 mm"],
        ["Diameter", "66 mm upper · 56 mm booster"],
        ["Motor", "F39 · 24 mm"],
        ["Payload", "2 raw eggs"],
        ["Fins", "×3"],
      ],
      items: [],
      focus: "*",
      offsets: {},
    },
    {
      id: "airframe",
      nav: "Airframe",
      title: "Airframe",
      body: "A wider 66 mm payload section sits on a slimmer 56 mm booster, joined by a transition, so the eggs get room without making the whole rocket heavier. Three fins at the base keep it stable.",
      items: [
        { label: "Nose cone", spec: "66 mm", parts: ["Part 6"] },
        { label: "Payload tube", spec: "66 × 457 mm", parts: ["Part 5"] },
        { label: "Transition", spec: "66 → 56 mm", parts: ["66/56mm Transition"] },
        { label: "Booster tube", spec: "56 × 406 mm", parts: ["Part 7"] },
        { label: "Fins", spec: "×3", parts: FINS },
      ],
      focus: AIRFRAME,
      offsets: {
        "Part 6": [300, 120, 0],
        "Part 5": [180, 120, 0],
        "66/56mm Transition": [80, 120, 0],
        "Part 7": [0, 120, 0],
        "Part 12": [0, 120, 0],
        "Part 13": [0, 120, 0],
        "Part 14": [0, 120, 0],
      },
    },
    {
      id: "payload",
      nav: "Payload",
      title: "Payload",
      body: "The eggs ride on their sides in the payload tube, just under the nose cone. Landing them in one piece is part of the score.",
      items: [
        { label: "Egg", spec: "Raw", parts: ["TARC Egg"] },
        { label: "Egg", spec: "Raw", parts: ["TARC Egg 2"] },
        { label: "Payload tube", spec: "66 mm", parts: ["Part 5"] },
      ],
      focus: [...EGGS, "Part 5"],
      offsets: {
        "TARC Egg": [40, 0, 90],
        "TARC Egg 2": [-40, 0, 90],
        "Part 5": [0, 0, 0],
      },
    },
    {
      id: "motor",
      nav: "Motor",
      title: "Motor mount",
      body: "A 24 mm motor mount tube is held in the booster by two centering rings, and an engine hook stops the motor from sliding out the back. Above it sits a spacer.",
      items: [
        { label: "Motor", spec: "F39 · 24 mm", parts: ["f39-9"] },
        { label: "Motor mount tube", spec: "24 mm", parts: ["Part 10"] },
        { label: "Centering rings", spec: "×2", parts: ["Part 8", "Part 9"] },
        { label: "Engine hook", spec: "", parts: ["Part 11"] },
        { label: "Spacer", spec: "50 mm", parts: ["Part 15"] },
      ],
      focus: MOTOR_SECTION,
      offsets: {
        "f39-9": [-220, 110, 0],
        "Part 11": [-90, 110, 55],
        "Part 8": [-40, 110, 0],
        "Part 10": [0, 110, 0],
        "Part 9": [50, 110, 0],
        "Part 15": [140, 110, 0],
      },
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "All fifteen bodies from the CAD, pulled apart. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "15"],
        ["CAD", "Fusion 360"],
        ["Contest", "TARC 2022"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      explode: [0.6, 2.2, 2.2],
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
