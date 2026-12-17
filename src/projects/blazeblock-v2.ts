import type { Project } from "@/print/types";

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
  view: [0.55, 0.45, 0],
  beats: [
    {
      text: "This is the second version. Everything fits in one slim box now.",
    },
    {
      text: "The sensor looks out through a lens in the lid. If it sees the ultraviolet and infrared light of a flame, the buzzer goes off.",
      spot: ["SOLID", "Lens"],
      explode: [0.9, 3.2, 0.9],
      view: [0.5, -0.5, 0],
    },
    {
      text: "Here it is on a windowsill, watching for fires. The light goes red if it sees one. There's also the first one I made, and one for construction sites.",
      links: {
        "the first one I made": "blazeblock",
        "one for construction sites": "blazeblock-site",
      },
      photo: {
        src: "/projects/blazeblock/on-the-windowsill.jpg",
        size: [768, 1024],
        alt: "BlazeBlock on a windowsill with its green light on",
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
