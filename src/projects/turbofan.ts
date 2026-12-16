import type { Project } from "@/components/model/types";

/* A small ducted fan built around an old RC car motor. Fusion's y is the fan's axis. */

export const turbofan: Project = {
  slug: "turbofan",
  name: "Turbofan",
  title: "RC Turbofan — Adam Pouliot",
  description:
    "Take apart the small turbofan Adam Pouliot designed and built around an old RC car motor in one Friday night in high school.",
  modelUrl: "/models/turbofan.glb",
  axes: [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  base: [0.3, 0.65, 0],
  idle: "turn",
  scenes: [
    {
      text: "One Friday night in high school, and the motor from an old RC car.",
      green: ["Body2"],
    },
    {
      text: "Just five parts.",
      green: ["Body2"],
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
