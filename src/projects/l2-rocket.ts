/**
 * The L2 rocket walkthrough: which parts each scene pulls apart, and the
 * words beside them. Part names are the body names from the Fusion 360 export
 * (public/models/l2-rocket.glb) plus the parts in hardware.ts. Sizes come from
 * the OpenRocket design ("L1+2.ork", flight configuration "L2 Certification")
 * and the CAD itself.
 *
 * Offsets are in millimetres in the viewer's frame: x runs along the rocket
 * (nose is +x), y is up, z points toward the viewer.
 */
import {
  BAY_SCREWS,
  NOSE_SCREWS,
  PAYLOAD_BOARD_SCREWS,
  PAYLOAD_SCREWS,
  RETAINER_SCREWS,
  RRC3_SCREWS,
  SHOULDER,
  SHOULDER_SCREWS,
  SLED_SCREWS,
  toView,
  type ScrewSpec,
} from "./l2-rocket-hardware";
import type { Project, Vec3 } from "@/print/types";

const names = (list: { name: string }[]) => list.map((x) => x.name);

const LONG_RODS = [
  "threaded rod metric I",
  "threaded rod metric II",
  "threaded rod metric I (1)",
  "threaded rod metric II (1)",
];
const SHORT_RODS = ["threaded rod metric I (1) (1)", "threaded rod metric I (1) (1) (1)"];
const FINS = ["Fin Can", "Fin Can 2", "Fin Can 3", "Fin Can 4"];
const BOOSTER = "Fin Can 5";
const LOWER_UBOLT = ["Lower U-bolt", "Lower U-bolt nut", "Lower U-bolt nut 2"];

const CAMERAS = [
  "RunCam Mount",
  "RunCam",
  "RumCam Mounting Bracket",
  "M4 Bolt A",
  "M4 Bolt B",
  ...SHORT_RODS,
  "RunCamThumb2",
  "RunCam Thumb2 Mount",
  "Heat Sync",
  "CameraHood",
  "Acrylic Window",
  "O-Ring",
  ...names(SLED_SCREWS),
];

/** Not in the CAD: the viewer builds this part itself (see MOTOR below). */
export const MOTOR_PART = "motor";

/**
 * AeroTech DMS J270W-14A White Lightning, from AeroTech's datasheet.
 * Placed in the 38 mm motor mount with its aft end at the tailcone retainer.
 */
export const MOTOR = {
  diameter: 38,
  length: 356,
  aftX: -705,
};

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const shift = (o: Record<string, Vec3>, by: Vec3, s = 1) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, add(scale(v, s), by)]));

/** Pull screws straight back out of their holes, from wherever their part has moved. */
const unscrew = (list: ScrewSpec[], base: (sc: ScrewSpec) => Vec3, dist: number) =>
  Object.fromEntries(
    list.map((sc) => [
      sc.name,
      add(base(sc), scale(toView([-sc.dir[0], -sc.dir[1], -sc.dir[2]]), dist)),
    ]),
  );

/* Each section pulled apart on its own. */

const airframeApart: Record<string, Vec3> = {
  nosecone: [330, 0, 0],
  "payload section": [220, 0, 0],
  [SHOULDER.name]: [165, 0, 0],
  "Upper Section": [110, 0, 0],
  "coupler ring": [0, 0, 0],
  [BOOSTER]: [-110, 0, 0],
  // Shoulder screws below the joint go into the upper section, above it the payload section.
  ...unscrew(SHOULDER_SCREWS, (sc) => (sc.at[2] < 923 ? [110, 0, 0] : [220, 0, 0]), 45),
  ...unscrew(NOSE_SCREWS, () => [220, 0, 0], 45),
};

const payloadApart: Record<string, Vec3> = {
  "Payload bulkhead (lower)": [-120, 0, 0],
  "Payload bulkhead (upper)": [120, 0, 0],
  "Payload rod 1": [0, 0, -45],
  "Payload rod 2": [0, 0, -45],
  "Payload plate": [0, 0, 0],
  "Particulate sensor": [-20, 0, 70],
  "Air intake": [-20, 0, 130],
  "Intake flange": [-20, 0, 165],
  "Sensor board": [0, 0, 55],
  "Environmental sensor": [0, 0, 95],
  "Flight computer": [0, 0, 95],
  "Payload battery": [0, 0, -95],
  ...unscrew(PAYLOAD_BOARD_SCREWS, () => [0, 0, 55], 45),
  ...unscrew(PAYLOAD_SCREWS, (sc) => (sc.at[2] < 1100 ? [-120, 0, 0] : [120, 0, 0]), 55),
};

const avionicsApart: Record<string, Vec3> = {
  "coupler tube": [0, 130, 0],
  "uppper bulkhead": [130, 0, 0],
  bulkhead_spacer_UpperBrace: [95, 0, 0],
  "U-bolt": [215, 0, 0],
  "U-bolt nut": [160, 0, 0],
  "U-bolt nut (1)": [160, 0, 0],
  "lower bulkhead": [-130, 0, 0],
  bulkhead_spacer: [-95, 0, 0],
  "Lower U-bolt": [-215, 0, 0],
  "Lower U-bolt nut": [-160, 0, 0],
  "Lower U-bolt nut 2": [-160, 0, 0],
  RRC3: [0, -10, -110],
  "9V Battery": [0, -10, -60],
  ...Object.fromEntries(LONG_RODS.map((r) => [r, [0, 0, 0] as Vec3])),
  ...unscrew(RRC3_SCREWS, () => [0, -10, -110], 30),
  ...unscrew(BAY_SCREWS, () => [0, 130, 0], 50),
};

const camerasApart: Record<string, Vec3> = {
  "RunCam Mount": [0, 0, 0],
  RunCam: [-30, 0, -150],
  "RumCam Mounting Bracket": [-30, 0, -95],
  "M4 Bolt A": [-30, 0, -200],
  "M4 Bolt B": [-30, 0, -200],
  "threaded rod metric I (1) (1)": [-60, 0, 0],
  "threaded rod metric I (1) (1) (1)": [-60, 0, 0],
  "RunCam Thumb2 Mount": [40, 0, 60],
  RunCamThumb2: [40, 0, 110],
  "Heat Sync": [40, 0, 170],
  CameraHood: [40, 0, 230],
  "Acrylic Window": [-150, 0, 0],
  "O-Ring": [-185, 0, 0],
  ...unscrew(SLED_SCREWS, () => [0, 0, 0], 40),
};

const finCanApart: Record<string, Vec3> = {
  "Fin Can": [0, 0, -90],
  "Fin Can 2": [0, 0, 90],
  "Fin Can 3": [0, -90, 0],
  "Fin Can 4": [0, 90, 0],
  Body43: [-250, 0, 0],
  Body44: [-380, 0, 0],
  Body42: [-470, 0, 0],
  "38mm Tailcone": [-580, 0, 0],
  ...unscrew(RETAINER_SCREWS, () => [-580, 0, 0], 40),
};

const beats: Project["beats"] = [
  {
    text: "This one's about eight feet tall. I drew every part of it before building it, and flew it for my Level 2.",
  },
  {
    text: "There are two cameras in there. One looks out the side, and the other is inside to catch it coming apart.",
    focus: CAMERAS,
    spot: ["RunCam", "RunCamThumb2"],
    offsets: shift(camerasApart, [0, 170, 0]),
    view: [0.45, 0.5, 0.12],
  },
  {
    text: "It's a lot of parts.",
    offsets: {
      ...shift(airframeApart, [120, 0, 0], 2.2),
      "coupler ring": [0, 0, 0],
      [BOOSTER]: [-260, 0, 0],
      ...unscrew(SHOULDER_SCREWS, (sc) => (sc.at[2] < 923 ? [362, 0, 0] : [604, 0, 0]), 45),
      ...unscrew(NOSE_SCREWS, () => [604, 0, 0], 45),
      ...shift(payloadApart, [604, 240, 0], 0.9),
      ...shift(avionicsApart, [0, 240, 0], 0.9),
      ...shift(camerasApart, [0, -240, 0], 0.9),
      ...shift(finCanApart, [-260, 0, 0]),
      [MOTOR_PART]: [-560, -170, 0],
    },
  },
  {
    text: "It's the dark one on the left, in January 2025. Maryland Delaware Rocketry filmed the whole flight.",
    photo: {
      src: "/projects/l2-rocket/on-the-pad.jpg",
      size: [860, 720],
      alt: "Onyx II on its launch rail in a field, next to a white rocket",
    },
    film: "yzU3Tz6TEq0",
  },
];

const SCREW_LABELS: [ScrewSpec[], string][] = [
  [BAY_SCREWS, "bay to upper section"],
  [SHOULDER_SCREWS, "payload shoulder"],
  [NOSE_SCREWS, "nose cone"],
  [PAYLOAD_SCREWS, "payload bulkhead"],
  [PAYLOAD_BOARD_SCREWS, "sensor board"],
  [SLED_SCREWS, "camera sled"],
  [RRC3_SCREWS, "RRC3"],
  [RETAINER_SCREWS, "tailcone retainer"],
];

const labels: Record<string, string> = {
  nosecone: "Nose cone",
  "payload section": "Payload section",
  "Upper Section": "Upper section",
  "coupler ring": "Switch band",
  [BOOSTER]: "Booster tube",
  "coupler tube": "Coupler tube",
  "uppper bulkhead": "Upper bulkhead",
  "lower bulkhead": "Lower bulkhead",
  bulkhead_spacer: "Bulkhead spacer",
  bulkhead_spacer_UpperBrace: "Upper brace",
  RRC3: "RRC3 altimeter",
  "9V Battery": "9V battery",
  "U-bolt": "Upper U-bolt",
  "U-bolt nut": "U-bolt nut",
  "U-bolt nut (1)": "U-bolt nut",
  "Lower U-bolt": "Lower U-bolt",
  "Lower U-bolt nut": "U-bolt nut",
  "Lower U-bolt nut 2": "U-bolt nut",
  "RunCam Mount": "Camera sled",
  RunCam: "RunCam",
  "RumCam Mounting Bracket": "RunCam bracket",
  "M4 Bolt A": "M4 bolt",
  "M4 Bolt B": "M4 bolt",
  RunCamThumb2: "RunCam Thumb 2",
  "RunCam Thumb2 Mount": "Thumb 2 mount",
  "Heat Sync": "Heat sink",
  CameraHood: "Camera hood",
  "Acrylic Window": "Acrylic window",
  "O-Ring": "O-ring",
  Body42: "Aft centering ring",
  Body43: "Forward centering ring",
  Body44: "Motor mount tube",
  "38mm Tailcone": "Tailcone retainer",
  [MOTOR_PART]: "AeroTech J270W-14A",
  [SHOULDER.name]: "Payload shoulder",
  "Payload rod 1": "Threaded rod",
  "Payload rod 2": "Threaded rod",
  "Payload battery": "Payload battery",
  ...Object.fromEntries(FINS.map((f, i) => [f, `Fin ${i + 1}`])),
  ...Object.fromEntries([...LONG_RODS, ...SHORT_RODS].map((r) => [r, "Threaded rod"])),
  ...Object.fromEntries(
    SCREW_LABELS.flatMap(([list, where]) =>
      list.map((sc) => [sc.name, `Machine screw · ${where}`]),
    ),
  ),
};

export const l2Rocket: Project = {
  slug: "l2-rocket",
  name: "Onyx II",
  title: "L2 Rocket — Adam Pouliot",
  description:
    "Take apart Adam Pouliot's Level 2 high-powered rocket in 3D: airframe, avionics, cameras, fin can and an AeroTech J270W motor.",
  modelUrl: "/models/l2-rocket.glb",
  // Fusion's z (the rocket's axis, nose up) becomes the viewer's x.
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  view: [0.35, 0.35, 0.2],
  beats,
  labels,
};
