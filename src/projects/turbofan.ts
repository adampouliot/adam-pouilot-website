import type { Project } from "@/components/model/types";

/* A small ducted fan built around an old RC car motor. Fusion's y is the fan's axis. */

export const turbofan: Project = {
  slug: "turbofan",
  name: "Turbofan",
  title: "RC Turbofan — Adam Pouliot",
  kicker: "Weekend build · RC car motor · Fusion 360",
  description: "Take apart the small turbofan Adam Pouliot designed and built around an old RC car motor in one Friday night in high school.",
  modelUrl: "/models/turbofan.glb",
  axes: [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  base: [0.3, 0.65, 0],
  idle: "turn",
  chapters: [
    {
      id: "turbofan",
      nav: "Turbofan",
      title: "Turbofan",
      body: "A small ducted fan I designed and built in one Friday night in high school, around the motor from an old RC car. A bladed fan pulls air in at the front and a tapered casing narrows it into a faster jet at the back.",
      specs: [
        ["Built", "One Friday night"],
        ["Motor", "From an old RC car"],
        ["Fan", "62 mm"],
        ["Length", "86 mm"],
      ],
      items: [],
      focus: "*",
      offsets: {},
    },
    {
      id: "fan",
      nav: "Fan",
      title: "Fan and motor",
      body: "The fan sits on a hub on the motor shaft. The motor sits right behind it, in the middle of the duct.",
      items: [
        { label: "Fan", spec: "62 mm", parts: ["Body1"] },
        { label: "Hub", spec: "On the shaft", parts: ["Body1 3"] },
        { label: "Motor", spec: "RC car", parts: ["Body2"] },
      ],
      focus: ["Body1", "Body1 3", "Body2"],
      offsets: {
        Body1: [70, 0, 0],
        "Body1 3": [40, 0, 0],
        Body2: [-20, 0, 0],
      },
      lift: [0, 70, 0],
    },
    {
      id: "casing",
      nav: "Casing",
      title: "Casing",
      body: "The outer casing is the duct: wide at the fan and tapering to a narrow nozzle at the back. An inner mount just behind the fan holds the motor in the middle of it.",
      items: [
        { label: "Casing", spec: "Tapered duct", parts: ["Body3"] },
        { label: "Motor mount", spec: "Inside the duct", parts: ["Body1 2"] },
      ],
      focus: ["Body3", "Body1 2"],
      offsets: {
        "Body1 2": [0, 95, 0],
      },
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "All five parts, pulled apart along the fan's axis. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "5"],
        ["CAD", "Fusion 360"],
      ],
      items: [],
      focus: "*",
      offsets: {
        Body1: [110, 0, 0],
        "Body1 3": [70, 0, 0],
        "Body1 2": [30, 0, 0],
        Body2: [-120, 0, 0],
      },
    },
  ],
  labels: {
    Body1: "Fan",
    "Body1 3": "Hub",
    Body2: "RC car motor",
    Body3: "Casing",
    "Body1 2": "Motor mount",
  },
};
