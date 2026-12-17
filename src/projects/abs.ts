import type { Project } from "@/print/types";

/*
 * ABS Mk3, the active airbrake system for the high school competition rocket.
 * Fusion's z is the rocket's axis (up); the unit is a 66 mm puck.
 */

const FLAPS = ["Flap1", "Flap2", "Flap3"];
/** The servo, in all its parts. */
const SERVO = ["Body1 2", ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => `Body${n}`)];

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
  view: [0.5, 0.5, 0],
  beats: [
    {
      text: "This sits in the middle of the rocket, shut, until the rocket is going to fly too high.",
      frame: ["Upper Disk", "Lower Disk"],
      size: 0.86,
    },
    {
      text: "Then the flaps swing out, and the extra drag slows it down so it stops where you want it to.",
      spot: FLAPS,
      frame: ["Upper Disk", "Lower Disk"],
      view: [0.75, 0.9, 0],
      size: 0.85,
      open: 1,
    },
    {
      text: "It only needs one servo. It turns the little gear in the middle, and that one turns all three.",
      spot: ["Body1"],
      view: [0.6, 0.6, 0],
      offsets: {
        "Upper Disk": [0, 34, 0],
        Body1: [0, 12, 0],
        "Lower Disk": [0, -16, 0],
        ...Object.fromEntries(SERVO.map((name) => [name, [0, 0, 0] as [number, number, number]])),
      },
      explode: [0.9, 0, 0.9],
    },
    {
      text: "I designed it on the train from Baltimore to New York. This is the third version.",
      photo: {
        src: "/projects/abs/designing-on-the-train.jpg",
        size: [1024, 768],
        alt: "The airbrake's gears in CAD on a laptop in a dark train",
      },
    },
  ],
  // Measured from the CAD: each flap turns on a pin 26.4 mm out, and the
  // 12-tooth centre gear turns the other way about 1.93 times as far.
  motion: [
    { name: "Flap1", pivot: [26.38, 0, 0], axis: [0, 0, 1], angle: 65 },
    { name: "Flap2", pivot: [-13.19, 22.85, 0], axis: [0, 0, 1], angle: 65 },
    { name: "Flap3", pivot: [-13.19, -22.85, 0], axis: [0, 0, 1], angle: 65 },
    { name: "Body1", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
    { name: "Body13", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
  ],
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
