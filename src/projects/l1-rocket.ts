import type { Project } from "@/components/model/types";

/*
 * Level 1 certification rocket. public/models/l1-rocket.glb is built by
 * scripts/models/l1-rocket.ts: the airframe from the OpenRocket design, with
 * the Fusion 360 nose cone, bulkhead brace, RunCam hood and tail cone. CAD z is
 * the rocket's axis, nose up, z = 0 at the aft end of the airframe.
 */

const FINS = ["Fin 1", "Fin 2", "Fin 3", "Fin 4"];
const MOTOR_MOUNT = ["Motor tube", "Aft centering ring", "Forward centering ring", "Eye bolt", "Tail cone", "Motor retainer", "Motor"];
const CAMERA = ["Camera hood", "RunCam", "Camera mount"];
const NOSE = ["Nose cone", "Nose tip", "Bulkhead brace", "Battery", "Electronics board"];
const UPPER = [...NOSE, "Upper tube", "Coupler", "Bulkhead", "Parachute", ...CAMERA];
const photo = (file: string, caption: string) => ({ src: `/projects/l1-rocket/${file}.jpg`, caption });

export const l1Rocket: Project = {
  slug: "l1-rocket",
  name: "L1 rocket",
  title: "L1 Rocket — Adam Pouliot",
  kicker: "Level 1 certification · High school · OpenRocket + Fusion 360",
  description:
    "Take apart Adam Pouliot's Level 1 high-power rocket in 3D: a self-funded high school build with 3D-printed parts and tip-to-tip composite fins, and the story of how it failed and flew again.",
  modelUrl: "/models/l1-rocket.glb",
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
      title: "L1 rocket",
      body: "The rocket I built in high school to earn my Level 1 high-power certification. I paid for it myself, so I kept it cheap: the nose cone, tail cone, camera hood and electronics brace are all parts I designed and 3D printed, and I reused hardware wherever I could instead of buying new.",
      specs: [
        ["Length", "43.9 in · 1114 mm"],
        ["Diameter", "3 in"],
        ["Mass", "923 g without motor"],
        ["Fins", "×4 · tip-to-tip"],
        ["Motor mount", "29 mm"],
        ["Stability", "1.8 cal"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      photos: [photo("finished", "Finished, with the camera hood on the upper tube"), photo("assembled", "Dry-fitting the whole stack")],
    },
    {
      id: "fins",
      nav: "Fin can",
      title: "Fin can",
      body: "Four fins slot through the wall of the lower tube and are glued to the motor tube inside. After filleting them I laid carbon fiber tip to tip, one continuous layup running from each fin's tip across the tube to the next. For a rocket this size it was way overengineered, but I wanted real experience with composite materials while I was still in high school.",
      items: [
        { label: "Fins", spec: "×4 · through the wall", parts: FINS },
        { label: "Lower tube", spec: "3 × 18 in", parts: ["Lower tube"] },
        { label: "Motor tube", spec: "29 mm", parts: ["Motor tube"] },
      ],
      focus: [...FINS, "Lower tube", "Motor tube"],
      offsets: {},
      explode: [0, 1.4, 1.4],
      photos: [
        photo("fins-glued", "Fins glued in, before fillets"),
        photo("fillets", "Fillets along each fin root"),
        photo("tip-to-tip", "The tip-to-tip layup, trimmed back"),
        photo("fin-can", "The finished fin can"),
      ],
    },
    {
      id: "motor",
      nav: "Motor mount",
      title: "Motor mount",
      body: "A 29 mm motor tube is held by two plywood centering rings. On the aft ring sits a tail cone I printed, with an aluminium retainer that screws on so the motor can't kick out at ejection. The forward ring carries an eye bolt for the shock cord.",
      items: [
        { label: "Motor", spec: "29 mm", parts: ["Motor"] },
        { label: "Motor retainer", spec: "Aluminium", parts: ["Motor retainer"] },
        { label: "Tail cone", spec: "3D printed", parts: ["Tail cone"] },
        { label: "Centering rings", spec: "Plywood · ×2", parts: ["Aft centering ring", "Forward centering ring"] },
        { label: "Motor tube", spec: "29 × 190 mm", parts: ["Motor tube"] },
        { label: "Eye bolt", spec: "Shock cord", parts: ["Eye bolt"] },
      ],
      focus: MOTOR_MOUNT,
      offsets: {
        Motor: [-300, 0, 0],
        "Motor retainer": [-200, 0, 0],
        "Tail cone": [-130, 0, 0],
        "Aft centering ring": [-50, 0, 0],
        "Forward centering ring": [30, 0, 0],
        "Eye bolt": [90, 0, 0],
      },
      lift: [0, -110, 0],
      photos: [photo("motor-mount", "Motor tube, rings, printed tail cone and eye bolt"), photo("tail-cone", "Tail cone and motor retainer from behind")],
    },
    {
      id: "camera",
      nav: "Camera",
      title: "Camera",
      body: "A RunCam rides in a hood I designed and printed for the side of the upper tube, looking back down the rocket to film the flight. A mount inside the tube holds the camera against the window cut in the airframe.",
      items: [
        { label: "Camera hood", spec: "3D printed", parts: ["Camera hood"] },
        { label: "RunCam", spec: "Looks aft", parts: ["RunCam"] },
        { label: "Camera mount", spec: "Inside the tube", parts: ["Camera mount"] },
      ],
      focus: CAMERA,
      offsets: {
        "Camera hood": [0, 0, 70],
        RunCam: [0, 0, 35],
        "Camera mount": [0, 0, -20],
      },
    },
    {
      id: "electronics",
      nav: "Electronics",
      title: "Nose bay",
      body: "The electronics rode inside the nose cone on a brace I printed, bolted to a bulkhead at the base of the shoulder: a 9 V battery on one side, the board on the other. Fully loaded it weighed 138.85 g, within a few grams of the 135 g I'd budgeted for it in OpenRocket.",
      items: [
        { label: "Nose cone", spec: "3D printed", parts: ["Nose cone"] },
        { label: "Nose tip", spec: "", parts: ["Nose tip"] },
        { label: "Bulkhead brace", spec: "3D printed", parts: ["Bulkhead brace"] },
        { label: "Battery", spec: "9 V", parts: ["Battery"] },
        { label: "Electronics board", spec: "", parts: ["Electronics board"] },
      ],
      focus: NOSE,
      offsets: {
        "Nose cone": [190, 0, 0],
        "Nose tip": [250, 0, 0],
      },
      lift: [0, 90, 0],
      photos: [photo("electronics", "The electronics section on the scale: 138.85 g")],
    },
    {
      id: "failure",
      nav: "First attempt",
      title: "First attempt",
      body: "My first certification flight didn't make it. One loose connection let the upper section come free and free-fall, and it broke when it hit the ground. Everything above the fin can had to be rebuilt.",
      items: [
        { label: "Upper tube", spec: "Broken", parts: ["Upper tube"] },
        { label: "Coupler", spec: "", parts: ["Coupler"] },
        { label: "Parachute", spec: "", parts: ["Parachute"] },
        { label: "Camera hood", spec: "", parts: ["Camera hood"] },
        { label: "Nose cone", spec: "", parts: ["Nose cone"] },
      ],
      focus: UPPER,
      offsets: {},
      lift: [160, 60, 0],
      photos: [photo("launch-site", "At the launch site"), photo("aftermath", "What was left of the upper section")],
    },
    {
      id: "rebuild",
      nav: "Rebuild",
      title: "Rebuild",
      body: "I built a new upper tube and laid it out from the old one, down to where the camera hood sits. The fin can, motor mount and printed parts that survived went straight back on.",
      items: [
        { label: "Upper tube", spec: "New", parts: ["Upper tube"] },
        { label: "Camera hood", spec: "", parts: ["Camera hood"] },
      ],
      focus: ["Upper tube", ...CAMERA],
      offsets: {},
      photos: [photo("old-and-new", "The old upper tube next to the new one, marked out for the camera hood")],
    },
    {
      id: "certified",
      nav: "Certified",
      title: "Certified",
      body: "A couple of months later I flew it again. This time it came back in one piece, and I earned my Level 1 high-power certification.",
      specs: [["Certification", "Level 1 · high power"]],
      items: [],
      focus: "*",
      offsets: {},
      photos: [photo("liftoff", "Liftoff"), photo("prep", "Prepping at the launch site"), photo("rigging", "Rigging the recovery harness")],
    },
    {
      id: "exploded",
      nav: "All parts",
      title: "Every part",
      body: "Every part pulled apart. The nose cone, tail cone, camera hood and electronics brace are my Fusion 360 parts; the rest is built from the OpenRocket design. Drag to spin it, and click any part to zoom in.",
      specs: [
        ["Parts", "24"],
        ["CAD", "Fusion 360 + OpenRocket"],
      ],
      items: [],
      focus: "*",
      offsets: {},
      explode: [0.6, 2.2, 2.2],
    },
  ],
  labels: {
    ...Object.fromEntries(FINS.map((f) => [f, "Fin"])),
    "Aft centering ring": "Centering ring",
    "Forward centering ring": "Centering ring",
    Bulkhead: "Coupler bulkhead",
  },
};
