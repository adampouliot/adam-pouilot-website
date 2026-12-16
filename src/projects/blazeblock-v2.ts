import type { Project } from "@/components/model/types";

/*
 * BlazeBlock V2: everything in one enclosure. scripts/models/blazeblock-v2.json
 * merges the imported Arduino and regulator models into single parts.
 */

const SCREWS = ["M3 x 8 Screw head", "M3 x 8 Screw head 2", "M3 x 8 Screw head 3", "M3 x 8 Screw head 4", "M3 x 8 Screw head 5"];
const ELECTRONICS = ["Arduino Nano", "Voltage regulator", "Led_RGB_Rouge", "Lens", "SOLID", "AL60SP"];
const INTERNAL = ["Part 92", "Part 103", "Part 144", "Part 156", "Part 157", "Part 158", "Part 160", "Part 161"];

export const blazeblockV2: Project = {
  slug: "blazeblock-v2",
  name: "BlazeBlock V2",
  title: "BlazeBlock V2 — Adam Pouliot",
  kicker: "BlazeBlock · Version 2 · Fusion 360",
  description: "Take apart BlazeBlock V2 in 3D: a UV/IR flame detector with its sensor, Arduino Nano, buzzer and status light in one enclosure.",
  modelUrl: "/models/blazeblock-v2.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.55, 0.45, 0],
  idle: "turn",
  chapters: [
    {
      id: "blazeblock",
      nav: "BlazeBlock",
      title: "BlazeBlock V2",
      body: "The second version of BlazeBlock, my flame detector. It reacts to the ultraviolet and infrared light of a fire instead of waiting for smoke, and in side-by-side tests it detected fires 83% faster than a standard smoke detector. V2 puts the sensor, controller and alarm into one slim enclosure.",
      specs: [
        ["Detects", "UV + IR light"],
        ["Faster than smoke", "83% on average"],
        ["Controller", "Arduino Nano"],
        ["Size", "114 × 85 × 32 mm"],
      ],
      items: [],
      focus: "*",
      offsets: {},
    },
    {
      id: "enclosure",
      nav: "Enclosure",
      title: "Enclosure",
      body: "A base and a lid, held together by five M3 screws from underneath. The lens and status light poke through the top.",
      items: [
        { label: "Lid", spec: "", parts: ["Part 163"] },
        { label: "Base", spec: "", parts: ["Part 162"] },
        { label: "Screws", spec: "M3 × 8 · ×5", parts: SCREWS },
      ],
      focus: ["Part 162", "Part 163", ...SCREWS],
      offsets: {
        "Part 163": [0, 45, 0],
        ...Object.fromEntries(SCREWS.map((s) => [s, [0, -35, 0]])),
      },
    },
    {
      id: "electronics",
      nav: "Electronics",
      title: "Inside",
      body: "The flame sensor looks out through a lens in the lid. An Arduino Nano reads it, and when it sees a fire it sounds the buzzer and turns the RGB status light red. A small step-down regulator powers the board.",
      items: [
        { label: "Lens", spec: "In the lid", parts: ["Lens"] },
        { label: "Flame sensor", spec: "UV/IR", parts: ["SOLID"] },
        { label: "Arduino Nano", spec: "", parts: ["Arduino Nano"] },
        { label: "Buzzer", spec: "12 mm", parts: ["AL60SP"] },
        { label: "RGB LED", spec: "Status light", parts: ["Led_RGB_Rouge"] },
        { label: "Regulator", spec: "Step-down", parts: ["Voltage regulator"] },
      ],
      focus: ELECTRONICS,
      offsets: {},
      explode: [1.6, 2.4, 1.6],
      lift: [0, 55, 0],
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "Every part from the CAD, pulled apart. The Arduino was imported as over a hundred small bodies; here it is a single part. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "21"],
        ["CAD", "Fusion 360"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      explode: [0.9, 3, 0.9],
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
