import type { Project } from "@/components/model/types";

/*
 * ABS Mk3, the active airbrake system for the high school competition rocket.
 * Fusion's z is the rocket's axis (up); the unit is a 66 mm puck.
 */

const FLAPS = ["Flap1", "Flap2", "Flap3"];

export const airbrake: Project = {
  slug: "abs",
  name: "Airbrake",
  title: "Airbrake System — Adam Pouliot",
  description:
    "Take apart the active airbrake system Adam Pouliot built for his high school competition rocket: three geared flaps driven by one servo.",
  modelUrl: "/models/abs.glb",
  // Fusion's z (the rocket's axis) becomes the viewer's up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.5, 0.5, 0],
  idle: "turn",
  scenes: [
    {
      text: "Three flaps swing out mid-flight to add drag, so the rocket stops at its target height instead of sailing past.",
      green: FLAPS,
    },
    {
      text: "One servo turns one gear, and that gear drives all three.",
      green: ["Body1"],
      focus: [...FLAPS, "Body1", "Upper Disk", "Lower Disk"],
      offsets: { "Upper Disk": [0, 26, 0], Body1: [0, 10, 0], "Lower Disk": [0, -10, 0] },
      explode: [0.9, 0, 0.9],
    },
    {
      text: "Every part. Pick one to look closer.",
      explode: [1.1, 1.6, 1.1],
      photo: {
        src: "/projects/abs/designing-on-the-train.jpg",
        alt: "The airbrake's gears in CAD on a laptop in a dark train",
        text: "Designed on the train from Baltimore to New York.",
      },
    },
  ],
  // Measured from the CAD: each flap turns on a pin 26.4 mm out, and the
  // 12-tooth centre gear turns the other way about 1.93 times as far.
  motion: {
    period: 2.2,
    travel: 0.12,
    parts: [
      { name: "Flap1", pivot: [26.38, 0, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Flap2", pivot: [-13.19, 22.85, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Flap3", pivot: [-13.19, -22.85, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Body1", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
      { name: "Body13", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
    ],
  },
  labels: {
    Flap1: "Flap",
    Flap2: "Flap",
    Flap3: "Flap",
    Body1: "Centre gear",
    "Upper Disk": "Top plate",
    "Lower Disk": "Bottom plate",
    Body13: "Shaft coupler",
    Body12: "Servo case",
    "Body1 2": "Servo case",
    Body8: "Servo case",
    Body2: "Servo case",
    Body3: "Servo case",
    Body4: "Case screw",
    Body5: "Case screw",
    Body6: "Case screw",
    Body7: "Case screw",
    Body9: "Servo lead",
    Body10: "Servo lead",
    Body11: "Servo lead",
  },
};
