import type { Project } from "@/components/model/types";

/*
 * TARC 2023 competition rocket, with the airbrake system built in. Built by
 * scripts/models/tarc-2023.ts: the airbrake is its real CAD, the airframe is
 * sized from photos. z is the rocket's axis, nose up.
 */

const FLAPS = ["Flap 1", "Flap 2", "Flap 3"];
const AIRBRAKE = [...FLAPS, "Centre gear", "Airbrake top plate", "Airbrake bottom plate", "Airbrake servo"];
const FINS = ["Fin 1", "Fin 2", "Fin 3"];
const BUTTONS = ["Rail button 1", "Rail button 2"];
const ELECTRONICS = ["Arduino Nano", "Battery", "Electronics sled"];
const MOTOR = ["Motor", "Motor tube", "Aft centering ring", "Forward centering ring"];
// Everything above the joint, which comes away with the coupler at ejection.
const FORWARD = ["Nose cone", "Forward tube", "Airbrake band", "Egg", "Coupler", "Coupler bulkhead", "Rail button 2", ...AIRBRAKE, ...ELECTRONICS];

export const tarc2023: Project = {
  slug: "tarc-2023",
  name: "TARC 2023",
  title: "TARC 2023 Rocket — Adam Pouliot",
  kicker: "Team America Rocketry Challenge · 2023 season · active airbrakes",
  description:
    "Take apart Adam Pouliot's 2023 Team America Rocketry Challenge rocket in 3D, with the active airbrake system he designed built into the airframe.",
  modelUrl: "/models/tarc-2023.glb",
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  base: [-0.42, 0.42, 0.13],
  idle: "roll",
  chapters: [
    {
      id: "rocket",
      nav: "Rocket",
      title: "TARC 2023",
      body: "My high school team's rocket for the 2023 Team America Rocketry Challenge. Each flight had to carry one raw egg to a target altitude of 850 ft and land it uncracked, and the whole rocket could weigh no more than 650 g at liftoff. This is the rocket I built my airbrake system into, so it could add drag mid-flight and coast to the target instead of past it.",
      specs: [
        ["Length", "≈ 1 m (from photos)"],
        ["Diameter", "66 mm"],
        ["Weight", "639 g on the scale"],
        ["Fins", "×3"],
        ["Payload", "1 raw egg"],
        ["Airbrake", "3 flaps, built in"],
      ],
      items: [],
      focus: "*",
      offsets: {},
    },
    {
      id: "airframe",
      nav: "Airframe",
      title: "Airframe",
      body: "A 66 mm airframe in two sections that split at a coupler. The three fins are glued to the outside of the aft tube and were taped in place while the glue set. Then the whole rocket got gloss black paint, silver bands and our school's letters in red.",
      items: [
        { label: "Nose cone", spec: "66 mm, rounded", parts: ["Nose cone"] },
        { label: "Forward tube", spec: "Holds the airbrake", parts: ["Forward tube", "Airbrake band"] },
        { label: "Aft tube", spec: "Fin can", parts: ["Aft tube"] },
        { label: "Fins", spec: "×3", parts: FINS },
        { label: "Rail buttons", spec: "×2", parts: BUTTONS },
      ],
      focus: ["Nose cone", "Forward tube", "Airbrake band", "Aft tube", ...FINS, ...BUTTONS],
      offsets: {
        "Nose cone": [120, 0, 0],
        "Forward tube": [60, 0, 0],
        "Airbrake band": [60, 0, 0],
        "Rail button 2": [60, 0, 0],
      },
      photos: [
        { src: "/projects/tarc-2023/fins-taped.jpg", caption: "Fins taped in place while the glue set" },
        { src: "/projects/tarc-2023/fin-can.jpg", caption: "The fin can before paint" },
        { src: "/projects/tarc-2023/before-paint.jpg", caption: "Before paint: this rocket is the one in front, with the electronics window" },
      ],
    },
    {
      id: "airbrake",
      nav: "Airbrake",
      title: "Airbrake",
      body: "The airbrake from its own walkthrough, built into the forward tube just above the joint. One servo turns a centre gear that swings all three flaps out through slots cut in the tube, and closed they sit flush inside it. Here they cycle open and closed the way they do in flight.",
      items: [
        { label: "Flaps", spec: "×3, through the wall", parts: FLAPS },
        { label: "Centre gear", spec: "Drives all 3", parts: ["Centre gear"] },
        { label: "Plates", spec: "65.4 mm", parts: ["Airbrake top plate", "Airbrake bottom plate"] },
        { label: "Servo", spec: "Micro", parts: ["Airbrake servo"] },
        { label: "Flap slots", spec: "×3, in the tube", parts: ["Airbrake band"] },
      ],
      focus: [...AIRBRAKE, "Airbrake band"],
      offsets: {},
    },
    {
      id: "electronics",
      nav: "Avionics",
      title: "Avionics",
      body: "An Arduino Nano runs the airbrake. It rides on a sled inside the red coupler at the joint, behind a window cut through the tube, so I could plug a USB cable into it without taking the rocket apart. A remove-before-flight tag hung out of the window until launch.",
      items: [
        { label: "Arduino Nano", spec: "Flight computer", parts: ["Arduino Nano"] },
        { label: "Battery", spec: "Power", parts: ["Battery"] },
        { label: "Sled", spec: "In the coupler", parts: ["Electronics sled"] },
        { label: "Coupler", spec: "Joins the sections", parts: ["Coupler", "Coupler bulkhead"] },
      ],
      focus: [...ELECTRONICS, "Coupler", "Coupler bulkhead"],
      offsets: {
        "Arduino Nano": [0, 0, 90],
        "Electronics sled": [0, 0, 55],
        Battery: [0, 0, 20],
      },
    },
    {
      id: "payload",
      nav: "Payload",
      title: "Egg",
      body: "The egg rides on end in the forward tube, between the airbrake and the nose cone. It had to weigh 55 to 61 g and come back without a crack for the flight to count.",
      items: [
        { label: "Egg", spec: "Raw, 55–61 g", parts: ["Egg"] },
        { label: "Nose cone", spec: "66 mm", parts: ["Nose cone"] },
      ],
      focus: ["Egg", "Nose cone"],
      offsets: {
        "Nose cone": [110, 0, 0],
        Egg: [0, 0, 80],
      },
    },
    {
      id: "recovery",
      nav: "Recovery",
      title: "Recovery",
      body: "At ejection the rocket splits at the coupler. The forward section, with the airbrake, electronics and egg, comes away from the fin can, and the parachute packed in the aft tube pulls out on its shock cord to bring both down together.",
      items: [
        { label: "Parachute", spec: "Packed in the aft tube", parts: ["Parachute"] },
        { label: "Forward section", spec: "Nose to coupler", parts: FORWARD },
        { label: "Aft tube", spec: "Fin can", parts: ["Aft tube"] },
      ],
      focus: ["Parachute", "Aft tube", ...FINS, "Rail button 1", ...FORWARD],
      offsets: {
        Parachute: [0, 0, 90],
        ...Object.fromEntries(FORWARD.map((p) => [p, [170, 0, 0]])),
      },
      photos: [
        { src: "/projects/tarc-2023/separated.jpg", caption: "Split at the red coupler, the shock cord still joining the two sections" },
      ],
    },
    {
      id: "motor",
      nav: "Motor mount",
      title: "Motor mount",
      body: "The motor slides into a tube held by two centering rings at the base of the fin can. TARC caps the motor at F class, 80 newton-seconds of total impulse.",
      items: [
        { label: "Motor", spec: "F class", parts: ["Motor"] },
        { label: "Motor tube", spec: "Holds the motor", parts: ["Motor tube"] },
        { label: "Centering rings", spec: "×2", parts: ["Aft centering ring", "Forward centering ring"] },
      ],
      focus: MOTOR,
      offsets: {
        Motor: [-150, 0, 0],
        "Motor tube": [-60, 0, 0],
        "Aft centering ring": [-110, 0, 0],
        "Forward centering ring": [0, 0, 0],
      },
      lift: [0, -90, 0],
    },
    {
      id: "flight",
      nav: "Flight",
      title: "Flight",
      body: "On the scale it came in at 639 g, under the 650 g limit with very little to spare. Then it went out to the pad for competition flights.",
      items: [],
      focus: "*",
      offsets: {},
      photos: [
        { src: "/projects/tarc-2023/weigh-in.jpg", caption: "639 g on the scale" },
        { src: "/projects/tarc-2023/on-the-pad.jpg", caption: "On the pad, painted black, silver and red" },
        { src: "/projects/tarc-2023/liftoff.jpg", caption: "Liftoff" },
      ],
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "Every part pulled apart. The airbrake is its real Fusion 360 CAD; the airframe around it is built from my build photos. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "27"],
        ["Airbrake CAD", "Fusion 360"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      explode: [0.6, 2.2, 2.2],
    },
  ],
  // The airbrake's own motion (pivots from its CAD), shown only in its chapter.
  motion: {
    period: 2.2,
    travel: 0.12,
    chapters: ["airbrake"],
    parts: [
      { name: "Flap 1", pivot: [26.38, 0, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Flap 2", pivot: [-13.19, 22.85, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Flap 3", pivot: [-13.19, -22.85, 0], axis: [0, 0, 1], angle: 65 },
      { name: "Centre gear", pivot: [0, 0, 0], axis: [0, 0, 1], angle: -125 },
    ],
  },
  labels: {
    "Flap 1": "Airbrake flap",
    "Flap 2": "Airbrake flap",
    "Flap 3": "Airbrake flap",
    "Airbrake top plate": "Airbrake plate",
    "Airbrake bottom plate": "Airbrake plate",
    "Fin 1": "Fin",
    "Fin 2": "Fin",
    "Fin 3": "Fin",
    "Rail button 1": "Rail button",
    "Rail button 2": "Rail button",
    "Airbrake band": "Forward tube",
    "Aft centering ring": "Centering ring",
    "Forward centering ring": "Centering ring",
  },
};
