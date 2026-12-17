import type { Project } from "@/print/types";

/* BlazeBlock for construction sites: a fire extinguisher stand with the detector on a mast. */

const FLAME = ["Flame Sensor 1", "Flame Sensor 1 (1)", "Flame Sensor 1 (2)"];
const MOUNTS = ["Body21", "Body24", "Body25"];
const HEAD = [
  "Nest Base",
  "Nest",
  "Nest Lid",
  "LED Ring",
  "Smoke Sensor",
  ...FLAME,
  ...MOUNTS,
  "PCB",
  "PCB (1)",
  "Alarm",
];

export const blazeblockSite: Project = {
  slug: "blazeblock-site",
  name: "Site stand",
  title: "BlazeBlock Construction Site Stand — Adam Pouliot",
  description:
    "Take apart the construction site version of BlazeBlock in 3D: a fire extinguisher stand with a sensor head on a mast, watching for flame and smoke.",
  modelUrl: "/models/blazeblock-site.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  view: [0.2, 0.5, 0],
  beats: [
    {
      text: "Construction sites usually don't have a ceiling to put a detector on yet. So this one brings its own pole, and holds the fire extinguisher too.",
      spot: HEAD,
    },
    {
      text: "It has three flame sensors facing three ways, so it can see all the way around.",
      focus: HEAD,
      spot: FLAME,
      explode: [2.2, 2.6, 2.2],
      view: [0.35, 1.1, 0],
    },
  ],
  labels: {
    Body2: "Extinguisher stand",
    PVC: "PVC mast",
    Nest: "Sensor head housing",
    "Nest Base": "Housing base",
    "Nest Lid": "Housing lid",
    "LED Ring": "LED ring",
    "Smoke Sensor": "Smoke sensor",
    Alarm: "Alarm",
    PCB: "Circuit board",
    "PCB (1)": "Circuit board",
    ...Object.fromEntries(FLAME.map((s) => [s, "Flame sensor"])),
    ...Object.fromEntries(MOUNTS.map((s) => [s, "Sensor mount"])),
  },
};
