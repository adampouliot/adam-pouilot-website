import type { Project } from "@/components/model/types";

/*
 * BlazeBlock V2: everything in one enclosure. scripts/models/blazeblock-v2.json
 * merges the imported Arduino and regulator models into single parts.
 */

const SCREWS = [
  "M3 x 8 Screw head",
  "M3 x 8 Screw head 2",
  "M3 x 8 Screw head 3",
  "M3 x 8 Screw head 4",
  "M3 x 8 Screw head 5",
];
const INTERNAL = [
  "Part 92",
  "Part 103",
  "Part 144",
  "Part 156",
  "Part 157",
  "Part 158",
  "Part 160",
  "Part 161",
];

export const blazeblockV2: Project = {
  slug: "blazeblock-v2",
  name: "BlazeBlock",
  title: "BlazeBlock V2 — Adam Pouliot",
  description:
    "Take apart BlazeBlock V2 in 3D: a UV/IR flame detector with its sensor, Arduino Nano, buzzer and status light in one enclosure.",
  modelUrl: "/models/blazeblock-v2.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.55, 0.45, 0],
  idle: "turn",
  scenes: [
    {
      text: "It looks for the ultraviolet and infrared light of a flame instead of waiting for smoke.",
    },
    {
      text: "The sensor looks out through a lens in the lid.",
      green: ["SOLID", "Lens"],
      explode: [0.9, 3, 0.9],
      photo: {
        src: "/projects/blazeblock/on-the-windowsill.jpg",
        alt: "BlazeBlock on a windowsill with its green light on",
        text: "83% faster than a smoke detector in side-by-side tests.",
        position: "50% 66%",
      },
    },
  ],
  labels: {
    "Part 162": "Base",
    "Part 163": "Lid",
    SOLID: "Flame sensor",
    Lens: "Lens",
    AL60SP: "Buzzer",
    Led_RGB_Rouge: "RGB LED",
    ...Object.fromEntries(SCREWS.map((s) => [s, "M3 × 8 screw"])),
    ...Object.fromEntries(INTERNAL.map((s) => [s, "Internal part"])),
  },
};
