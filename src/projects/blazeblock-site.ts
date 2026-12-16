import type { Project } from "@/components/model/types";

/* BlazeBlock for construction sites: a fire extinguisher stand with the detector on a mast. */

const FLAME = ["Flame Sensor 1", "Flame Sensor 1 (1)", "Flame Sensor 1 (2)"];
const MOUNTS = ["Body21", "Body24", "Body25"];
const HEAD = ["Nest Base", "Nest", "Nest Lid", "LED Ring", "Smoke Sensor", ...FLAME, ...MOUNTS, "PCB", "PCB (1)", "Alarm"];

export const blazeblockSite: Project = {
  slug: "blazeblock-site",
  name: "BlazeBlock Site",
  title: "BlazeBlock Construction Site Stand — Adam Pouliot",
  kicker: "BlazeBlock · Construction site version · Fusion 360",
  description:
    "Take apart the construction site version of BlazeBlock in 3D: a fire extinguisher stand with a sensor head on a mast, watching for flame and smoke.",
  modelUrl: "/models/blazeblock-site.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.2, 0.5, 0],
  idle: "turn",
  chapters: [
    {
      id: "site",
      nav: "Stand",
      title: "Site stand",
      body: "A version of BlazeBlock for construction sites, where there is usually no finished ceiling to put a detector on. A stand holds the site's fire extinguisher, and a mast lifts the sensor head about seven feet up so it can watch the area around it.",
      specs: [
        ["Height", "2.25 m · 7.4 ft"],
        ["Base", "0.5 m"],
        ["Flame sensors", "×3"],
        ["Smoke sensor", "×1"],
      ],
      items: [
        { label: "Sensor head", spec: "On top", parts: ["Nest"] },
        { label: "Mast", spec: "PVC", parts: ["PVC"] },
        { label: "Extinguisher stand", spec: "", parts: ["Body2"] },
      ],
      focus: "*",
      offsets: {},
    },
    {
      id: "head",
      nav: "Sensor head",
      title: "Sensor head",
      body: "Three flame sensors face out in three directions so the head sees all the way around, with a smoke sensor on top as a second check. When they trip, the alarm sounds and the LED ring lights up so the warning can be seen across a loud site.",
      items: [
        { label: "Flame sensors", spec: "×3 · all around", parts: FLAME },
        { label: "Smoke sensor", spec: "On top", parts: ["Smoke Sensor"] },
        { label: "Alarm", spec: "", parts: ["Alarm"] },
        { label: "LED ring", spec: "Visible warning", parts: ["LED Ring"] },
        { label: "Circuit boards", spec: "×2", parts: ["PCB", "PCB (1)"] },
        { label: "Housing", spec: "Base, body, lid", parts: ["Nest", "Nest Base", "Nest Lid"] },
      ],
      focus: HEAD,
      offsets: {},
      explode: [2.2, 2.6, 2.2],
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
