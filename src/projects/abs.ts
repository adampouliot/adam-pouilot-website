import type { Project } from "@/components/model/types";

/*
 * ABS Mk3, the active airbrake system for the high school competition rocket.
 * Fusion's z is the rocket's axis (up); the unit is a 66 mm puck.
 */

const FLAPS = ["Flap1", "Flap2", "Flap3"];
const SERVO = ["Body12", "Body1 2", "Body8", "Body2", "Body3", "Body4", "Body5", "Body6", "Body7", "Body9", "Body10", "Body11"];
const SCREWS = ["Body4", "Body5", "Body6", "Body7"];

export const airbrake: Project = {
  slug: "abs",
  name: "Airbrake",
  title: "Airbrake System — Adam Pouliot",
  kicker: "Active airbrake system · Mk3 · Fusion 360",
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
  chapters: [
    {
      id: "abs",
      nav: "Airbrake",
      title: "Airbrake",
      body: "The active airbrake system I built for my high school team's competition rocket. Mid-flight, a servo swings three flaps out into the airflow to add drag, so the rocket coasts to the target altitude instead of past it. This is the third version, cycling open and closed the way it does on the bench. I designed the whole thing in Fusion 360 on my laptop, on the train from Baltimore to New York City.",
      specs: [
        ["Version", "Mk3"],
        ["Diameter", "66 mm"],
        ["Height", "37 mm"],
        ["Flaps", "×3"],
        ["Actuator", "Micro servo"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      photos: [{ src: "/projects/abs/designing-on-the-train.jpg", caption: "Laying out the flap gears in Fusion 360 on the train from Baltimore to New York" }],
    },
    {
      id: "flaps",
      nav: "Flaps",
      title: "Flaps",
      body: "The three flaps sit between two plates. Each flap has gear teeth along its inner edge that mesh with one centre gear, so a single turn of the servo drives all three out at once, evenly spaced around the rocket.",
      items: [
        { label: "Flaps", spec: "×3", parts: FLAPS },
        { label: "Centre gear", spec: "Drives all 3", parts: ["Body1"] },
        { label: "Top plate", spec: "66 mm", parts: ["Upper Disk"] },
        { label: "Bottom plate", spec: "66 mm", parts: ["Lower Disk"] },
      ],
      focus: [...FLAPS, "Body1", "Upper Disk", "Lower Disk"],
      offsets: {
        "Upper Disk": [0, 26, 0],
        "Body1": [0, 10, 0],
        "Lower Disk": [0, -10, 0],
      },
      explode: [0.9, 0, 0.9],
    },
    {
      id: "servo",
      nav: "Servo",
      title: "Servo",
      body: "A micro servo hangs under the bottom plate. Its output shaft couples straight into the centre gear, so the flight computer only has to command one angle to set how far the flaps open.",
      items: [
        { label: "Servo", spec: "Micro", parts: ["Body12", "Body1 2", "Body8", "Body2", "Body3"] },
        { label: "Shaft coupler", spec: "To centre gear", parts: ["Body13"] },
        { label: "Case screws", spec: "×4", parts: SCREWS },
        { label: "Leads", spec: "×3", parts: ["Body9", "Body10", "Body11"] },
      ],
      focus: [...SERVO, "Body13"],
      offsets: {
        Body13: [0, 22, 0],
        Body12: [0, 0, 0],
        "Body1 2": [0, -12, 0],
        Body2: [0, -12, -10],
        Body3: [0, -12, 10],
        Body8: [0, -26, 0],
        Body4: [0, -40, 0],
        Body5: [0, -40, 0],
        Body6: [0, -40, 0],
        Body7: [0, -40, 0],
        Body9: [10, -12, 0],
        Body10: [10, -12, 0],
        Body11: [10, -12, 0],
      },
      lift: [0, -15, 0],
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "Every body in the assembly, pulled apart. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "19"],
        ["CAD", "Fusion 360"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      explode: [1.1, 1.6, 1.1],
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
