import type { Model } from "@/print/types";

/*
 * ABS Mk3, the active airbrake system for the high school competition rocket.
 * Fusion's z is the rocket's axis (up); the unit is a 66 mm puck. The home page takes it
 * apart, so it has no walkthrough.
 */

export const FLAPS = ["Flap1", "Flap2", "Flap3"];
/** The servo, in all its parts. */
export const SERVO = [
  "Body1 2",
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => `Body${n}`),
];

export const airbrake: Model = {
  slug: "abs",
  modelUrl: "/models/abs.glb",
  // Fusion's z (the rocket's axis) becomes the viewer's up.
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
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
};

/** Names for its parts. */
export const PARTS: Record<string, string> = {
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
};
