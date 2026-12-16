/**
 * The L2 rocket walkthrough: which parts each chapter pulls apart, and the
 * words beside them. Part names are the body names from the Fusion 360 export
 * (public/models/l2-rocket.glb) plus the parts in hardware.ts. Specs come from
 * the OpenRocket design ("L1+2.ork", flight configuration "L2 Certification"),
 * AeroTech's J270W datasheet and the CAD itself.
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
import type { Chapter, Project, Vec3 } from "@/components/model/types";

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

const AIRFRAME = [
  "nosecone",
  "payload section",
  SHOULDER.name,
  "Upper Section",
  "coupler ring",
  BOOSTER,
  ...names(SHOULDER_SCREWS),
  ...names(NOSE_SCREWS),
];
const PAYLOAD = [
  "Payload bulkhead (lower)",
  "Payload bulkhead (upper)",
  "Payload rod 1",
  "Payload rod 2",
  "Payload plate",
  "Particulate sensor",
  "Air intake",
  "Intake flange",
  "Sensor board",
  "Environmental sensor",
  "Flight computer",
  "Payload battery",
  ...names(PAYLOAD_SCREWS),
  ...names(PAYLOAD_BOARD_SCREWS),
];
const AVIONICS = [
  "coupler tube",
  "uppper bulkhead",
  "lower bulkhead",
  "bulkhead_spacer",
  "bulkhead_spacer_UpperBrace",
  "RRC3",
  "9V Battery",
  ...LONG_RODS,
  "U-bolt",
  "U-bolt nut",
  "U-bolt nut (1)",
  ...LOWER_UBOLT,
  ...names(BAY_SCREWS),
  ...names(RRC3_SCREWS),
];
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
const FIN_CAN = [...FINS, "Body42", "Body43", "Body44", "38mm Tailcone", ...names(RETAINER_SCREWS)];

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
  // Thrust (lb) over time (s), traced by eye from AeroTech's published chart.
  thrustCurve: [
    [0, 0], [0.02, 78], [0.06, 82], [0.12, 76], [0.25, 77], [0.4, 74], [0.6, 75], [0.8, 79],
    [1.0, 78], [1.2, 77], [1.3, 72], [1.5, 71], [1.7, 70], [1.9, 68], [1.96, 64], [2.05, 46],
    [2.15, 37], [2.3, 27], [2.45, 15], [2.55, 7], [2.6, 0],
  ] as [number, number][],
};

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const shift = (o: Record<string, Vec3>, by: Vec3, s = 1) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, add(scale(v, s), by)]));

/** Pull screws straight back out of their holes, from wherever their part has moved. */
const unscrew = (list: ScrewSpec[], base: (sc: ScrewSpec) => Vec3, dist: number) =>
  Object.fromEntries(
    list.map((sc) => [sc.name, add(base(sc), scale(toView([-sc.dir[0], -sc.dir[1], -sc.dir[2]]), dist))]),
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
  "bulkhead_spacer_UpperBrace": [95, 0, 0],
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

const motorApart: Record<string, Vec3> = {
  [MOTOR_PART]: [-420, 0, 0],
  Body44: [0, 0, 0],
  "38mm Tailcone": [-850, 0, 0],
  ...unscrew(RETAINER_SCREWS, () => [-850, 0, 0], 40),
};

const LIFT = 170;
const AIRFRAME_SCREW_PARTS = [...names(SHOULDER_SCREWS), ...names(NOSE_SCREWS)];

const chapters: Chapter[] = [
  {
    id: "rocket",
    nav: "Rocket",
    title: "L2 Rocket",
    body: "The rocket I designed and flew for my Level 2 high-powered rocketry certification, modeled part by part in Fusion 360 and simulated in OpenRocket. This walkthrough takes it apart one section at a time.",
    specs: [
      ["Length", "95.7 in"],
      ["Diameter", "4.0 in"],
      ["Weight", "12.2 lb loaded"],
      ["Motor", "AeroTech J270W"],
      ["Sim. apogee", "1,917 ft"],
    ],
    items: [],
    focus: "*",
    offsets: {},
  },
  {
    id: "airframe",
    nav: "Airframe",
    title: "Airframe",
    body: "Blue Tube body tubes under a fiberglass ogive nose cone. An 8-inch coupler shoulder joins the payload section to the upper section, bolted through both tubes, and the nose cone bolts on the same way. A 2-inch switch band joins the upper section to the booster. Packed inside, and not in the CAD, are a 60-inch ripstop nylon parachute and 20 ft of 9/16-inch tubular nylon shock cord.",
    items: [
      { label: "Nose cone", spec: "Ogive · fiberglass", parts: ["nosecone"] },
      { label: "Payload section", spec: "16 in", parts: ["payload section"] },
      { label: "Payload shoulder", spec: "8 in coupler", parts: [SHOULDER.name] },
      { label: "Upper section", spec: "32 in", parts: ["Upper Section"] },
      { label: "Switch band", spec: "2 in", parts: ["coupler ring"] },
      { label: "Booster tube", spec: "30 in", parts: [BOOSTER] },
      { label: "Machine screws", spec: `×${AIRFRAME_SCREW_PARTS.length}`, parts: AIRFRAME_SCREW_PARTS },
    ],
    focus: AIRFRAME,
    offsets: shift(airframeApart, [0, LIFT, 0]),
  },
  {
    id: "payload",
    nav: "Payload",
    title: "Payload",
    body: "A concept payload, not flown: an atmospheric sensing unit. It would log pressure, temperature and humidity on the way up and pull outside air through a small intake to count particulates, all on a sled bolted between two bulkheads in the payload section.",
    items: [
      { label: "Environmental sensor", spec: "Pressure · temp · RH", parts: ["Environmental sensor"] },
      { label: "Particulate sensor", spec: "PM2.5 · PM10", parts: ["Particulate sensor"] },
      { label: "Air intake", spec: "Outside air", parts: ["Air intake", "Intake flange"] },
      { label: "Flight computer", spec: "Logger", parts: ["Flight computer", "Sensor board"] },
      { label: "Battery", spec: "LiPo", parts: ["Payload battery"] },
      { label: "Bulkheads", spec: "×2", parts: ["Payload bulkhead (upper)", "Payload bulkhead (lower)"] },
      {
        label: "Machine screws",
        spec: `×${PAYLOAD_SCREWS.length + PAYLOAD_BOARD_SCREWS.length}`,
        parts: [...names(PAYLOAD_SCREWS), ...names(PAYLOAD_BOARD_SCREWS)],
      },
    ],
    focus: PAYLOAD,
    offsets: shift(payloadApart, [0, LIFT, 0]),
  },
  {
    id: "avionics",
    nav: "Avionics",
    title: "Avionics",
    body: "The electronics bay is an 8-inch coupler capped by two birch plywood bulkheads and held together by four threaded rods. Inside, an RRC3 altimeter runs off a 9V battery. Each bulkhead carries a U-bolt; the lower one is where the parachute attaches to the upper section. Four machine screws hold the bay in the upper section through holes in both tubes.",
    items: [
      { label: "Coupler tube", spec: "8 in", parts: ["coupler tube"] },
      { label: "Bulkheads", spec: "Birch ply · ×2", parts: ["uppper bulkhead", "lower bulkhead"] },
      { label: "Altimeter", spec: "RRC3", parts: ["RRC3"] },
      { label: "Battery", spec: "9 V", parts: ["9V Battery"] },
      { label: "Threaded rods", spec: "×4", parts: LONG_RODS },
      { label: "U-bolts", spec: "×2 · recovery", parts: ["Lower U-bolt", "U-bolt"] },
      {
        label: "Machine screws",
        spec: `×${BAY_SCREWS.length + RRC3_SCREWS.length}`,
        parts: [...names(BAY_SCREWS), ...names(RRC3_SCREWS)],
      },
    ],
    focus: AVIONICS,
    offsets: shift(avionicsApart, [0, LIFT, 0]),
  },
  {
    id: "cameras",
    nav: "Cameras",
    title: "Cameras",
    body: "Two cameras ride in the electronics bay. A RunCam Thumb 2 looks out the side of the rocket through a camera hood, with a heat sink behind it. The second camera, a RunCam inside the bay, looks through a small acrylic window in the lower bulkhead, so it films the main separation from inside the rocket.",
    items: [
      { label: "Camera sled", spec: "RunCam mount", parts: ["RunCam Mount"] },
      { label: "RunCam", spec: "Films separation", parts: ["RunCam", "RumCam Mounting Bracket"] },
      { label: "RunCam Thumb 2", spec: "Side view", parts: ["RunCamThumb2", "RunCam Thumb2 Mount"] },
      { label: "Heat sink", spec: "Thumb 2", parts: ["Heat Sync"] },
      { label: "Camera hood", spec: "Outside", parts: ["CameraHood"] },
      { label: "Window", spec: "Acrylic", parts: ["Acrylic Window", "O-Ring"] },
      { label: "Machine screws", spec: `×${SLED_SCREWS.length}`, parts: names(SLED_SCREWS) },
    ],
    focus: CAMERAS,
    offsets: shift(camerasApart, [0, LIFT, 0]),
  },
  {
    id: "fin-can",
    nav: "Fin can",
    title: "Fin can",
    body: "Four surface-mounted fins, custom cut from G10 fiberglass sheet and strengthened with tip-to-tip fiberglass layups. Inside the booster, two birch plywood centering rings hold a 38 mm motor mount, and a 38 mm tailcone retainer, screwed to the aft ring, keeps the motor in.",
    items: [
      { label: "Fins", spec: "G10 · tip-to-tip · ×4", parts: FINS },
      { label: "Centering rings", spec: "Birch ply · ×2", parts: ["Body42", "Body43"] },
      { label: "Motor mount tube", spec: "38 mm", parts: ["Body44"] },
      { label: "Tailcone retainer", spec: "38 mm", parts: ["38mm Tailcone"] },
      { label: "Machine screws", spec: `×${RETAINER_SCREWS.length}`, parts: names(RETAINER_SCREWS) },
    ],
    focus: FIN_CAN,
    offsets: finCanApart,
  },
  {
    id: "motor",
    nav: "Motor",
    title: "Motor",
    curve: true,
    body: "An AeroTech J270W-14A White Lightning, a 38 mm single-use DMS motor. It slides into the motor mount tube and the tailcone retainer locks it in. It burns for 2.6 seconds.",
    specs: [
      ["Total impulse", "700 N·s"],
      ["Burn time", "2.6 s"],
      ["Peak thrust", "356 N · 80 lb"],
      ["Propellant", "381 g"],
      ["Loaded weight", "642 g"],
      ["Size", "38 × 356 mm"],
      ["Delay", "14 s max, adjustable"],
    ],
    items: [
      { label: "Motor", spec: "J270W-14A", parts: [MOTOR_PART] },
      { label: "Motor mount tube", spec: "38 mm", parts: ["Body44"] },
      { label: "Tailcone retainer", spec: "38 mm", parts: ["38mm Tailcone"] },
    ],
    focus: [MOTOR_PART, "Body44", "38mm Tailcone", ...names(RETAINER_SCREWS)],
    offsets: shift(motorApart, [0, LIFT, 0]),
  },
  {
    id: "exploded",
    nav: "All parts",
    title: "Every part",
    body: "Everything, pulled apart: the 40 parts from the CAD plus the motor, the concept payload and the hardware. Drag to spin it, and click any part to zoom in.",
    specs: [
      ["From the CAD", "40 parts"],
      ["Added", "Motor, payload, hardware"],
      ["CAD", "Fusion 360"],
      ["Simulation", "OpenRocket"],
    ],
    items: [],
    focus: "*",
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
    id: "flight",
    nav: "Flight",
    title: "Flight",
    body: "The Onyx II on my Level 2 certification flight in January 2025, filmed by Maryland Delaware Rocketry: the whole launch and the full descent under parachute.",
    specs: [
      ["Rocket", "Onyx II"],
      ["Motor", "AeroTech J270W-14A"],
      ["Date", "January 2025"],
      ["Result", "Level 2 certified"],
    ],
    items: [],
    focus: "*",
    offsets: {},
    video: { id: "yzU3Tz6TEq0", title: "Onyx II Level 2 certification flight", credit: "Maryland Delaware Rocketry" },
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
  "bulkhead_spacer_UpperBrace": "Upper brace",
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
  ...Object.fromEntries(SCREW_LABELS.flatMap(([list, where]) => list.map((sc) => [sc.name, `Machine screw · ${where}`]))),
};

export const l2Rocket: Project = {
  slug: "l2-rocket",
  name: "Onyx II",
  title: "L2 Rocket — Adam Pouliot",
  kicker: "Level 2 rocket · Fusion 360 · OpenRocket",
  description:
    "Take apart Adam Pouliot's Level 2 high-powered rocket in 3D: airframe, avionics, cameras, fin can and an AeroTech J270W motor.",
  modelUrl: "/models/l2-rocket.glb",
  // Fusion's z (the rocket's axis, nose up) becomes the viewer's x.
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  base: [-0.42, 0.42, 0.13],
  idle: "roll",
  chapters,
  labels,
};
