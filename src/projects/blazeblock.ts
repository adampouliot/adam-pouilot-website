import type { Project } from "@/components/model/types";

/*
 * The first BlazeBlock prototype: two enclosures, one with the flame sensors
 * behind a lens and one with the alarm. scripts/models/blazeblock.json merges
 * the imported Arduino and sensor models into single parts.
 */

const SENSORS = ["Sensor", "Sensor 2", "Sensor 3", "Sensor 4"];
const SCREWS = ["M3 x 8 Screw head", "M3 x 8 Screw head 2", "M3 x 8 Screw head 3", "M3 x 8 Screw head 4"];
const SENSOR_UNIT = ["Part 665", "Arduino Nano 2", "MiniBreadboard 2", ...SENSORS, "Part 654", "Lens", "Jumper"];
const ALARM_UNIT = ["Part 663", "Part 664", ...SCREWS, "Arduino Nano", "MiniBreadboard", "Led_RGB_Rouge", "AL60SP", "Part 4", "Part 119", "Part 316"];

export const blazeblock: Project = {
  slug: "blazeblock",
  name: "BlazeBlock V1",
  title: "BlazeBlock V1 — Adam Pouliot",
  kicker: "BlazeBlock · First prototype · Fusion 360",
  description: "Take apart the first BlazeBlock prototype in 3D: UV/IR flame sensors behind a lens, two Arduino Nanos and an alarm.",
  modelUrl: "/models/blazeblock.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
  base: [0.5, 0.45, 0],
  idle: "turn",
  chapters: [
    {
      id: "blazeblock",
      nav: "BlazeBlock",
      title: "BlazeBlock V1",
      body: "The first BlazeBlock prototype, a flame detector that reacts to the ultraviolet and infrared light of a fire instead of waiting for smoke to drift up to it. It is split into two enclosures: one watches for fire, the other sounds the alarm.",
      specs: [
        ["Detects", "UV + IR light"],
        ["Sensors", "×4"],
        ["Controllers", "Arduino Nano ×2"],
        ["Enclosures", "×2"],
      ],
      items: [],
      focus: "*",
      offsets: {},
    },
    {
      id: "sensor",
      nav: "Sensors",
      title: "Sensor unit",
      body: "Four light sensors sit together behind one lens, which faces the room. An Arduino Nano on a mini breadboard reads them and decides whether what they see is a fire.",
      items: [
        { label: "Lens", spec: "Faces the room", parts: ["Lens"] },
        { label: "UV/IR sensors", spec: "×4", parts: SENSORS },
        { label: "Sensor board", spec: "", parts: ["Part 654"] },
        { label: "Arduino Nano", spec: "Reads the sensors", parts: ["Arduino Nano 2"] },
        { label: "Breadboard", spec: "Mini", parts: ["MiniBreadboard 2"] },
        { label: "Enclosure", spec: "", parts: ["Part 665"] },
      ],
      focus: SENSOR_UNIT,
      offsets: {},
      explode: [0.6, 2.4, 0.6],
      lift: [30, 0, 0],
    },
    {
      id: "alarm",
      nav: "Alarm",
      title: "Alarm unit",
      body: "The second enclosure carries the warning side: a buzzer and an RGB status light, run by its own Arduino Nano. Its lid screws down with four M3 screws.",
      items: [
        { label: "Buzzer", spec: "12 mm", parts: ["AL60SP"] },
        { label: "RGB LED", spec: "Status light", parts: ["Led_RGB_Rouge"] },
        { label: "Arduino Nano", spec: "", parts: ["Arduino Nano"] },
        { label: "Breadboard", spec: "Mini", parts: ["MiniBreadboard"] },
        { label: "Lid", spec: "", parts: ["Part 664"] },
        { label: "Screws", spec: "M3 × 8 · ×4", parts: SCREWS },
        { label: "Enclosure", spec: "", parts: ["Part 663"] },
      ],
      focus: ALARM_UNIT,
      offsets: {
        "Part 664": [0, 45, 0],
        "M3 x 8 Screw head": [0, 70, 0],
        "M3 x 8 Screw head 2": [0, 70, 0],
        "M3 x 8 Screw head 3": [0, 70, 0],
        "M3 x 8 Screw head 4": [0, 70, 0],
        "Part 663": [0, -30, 0],
      },
      explode: [0.5, 1.2, 0.5],
      lift: [-30, 0, 0],
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "Every part from the CAD, pulled apart. The Arduino boards and sensors were imported as hundreds of small bodies; here each one is a single part. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "23"],
        ["CAD", "Fusion 360"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      explode: [0.5, 2.2, 0.8],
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
