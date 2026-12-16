import type { Project } from "@/components/model/types";

/*
 * The first BlazeBlock prototype: two enclosures, one with the flame sensors
 * behind a lens and one with the alarm. scripts/models/blazeblock.json merges
 * the imported Arduino and sensor models into single parts.
 */

const SENSORS = ["Sensor", "Sensor 2", "Sensor 3", "Sensor 4"];
const SCREWS = [
  "M3 x 8 Screw head",
  "M3 x 8 Screw head 2",
  "M3 x 8 Screw head 3",
  "M3 x 8 Screw head 4",
];

export const blazeblock: Project = {
  slug: "blazeblock",
  name: "Prototype",
  title: "BlazeBlock V1 — Adam Pouliot",
  description:
    "Take apart the first BlazeBlock prototype in 3D: UV/IR flame sensors behind a lens, two Arduino Nanos and an alarm.",
  modelUrl: "/models/blazeblock.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.5, 0.45, 0],
  idle: "turn",
  scenes: [
    {
      text: "The first prototype, in two boxes. One watches for fire, the other sounds the alarm.",
    },
    {
      text: "Four light sensors sit behind one lens.",
      green: [...SENSORS, "Lens"],
      explode: [0.5, 2.2, 0.8],
      photo: {
        src: "/projects/blazeblock/workbench.jpg",
        alt: "A desk covered in electronics, a soldering iron and two screens",
        text: "My desk at the time.",
      },
    },
  ],
  labels: {
    "Part 663": "Alarm enclosure",
    "Part 664": "Lid",
    "Part 665": "Sensor enclosure",
    "Part 654": "Sensor board",
    "Part 4": "Internal part",
    "Part 119": "Internal part",
    "Part 316": "Internal part",
    AL60SP: "Buzzer",
    Led_RGB_Rouge: "RGB LED",
    MiniBreadboard: "Mini breadboard",
    "MiniBreadboard 2": "Mini breadboard",
    Jumper: "Jumper",
    Lens: "Lens",
    ...Object.fromEntries(SENSORS.map((s) => [s, "UV/IR sensor"])),
    ...Object.fromEntries(SCREWS.map((s) => [s, "M3 × 8 screw"])),
  },
};
