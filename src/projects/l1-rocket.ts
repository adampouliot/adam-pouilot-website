import type { Project } from "@/print/types";

/*
 * Level 1 certification rocket. public/models/l1-rocket.glb is built by
 * scripts/models/l1-rocket.ts: the airframe from the OpenRocket design, with
 * the Fusion 360 nose cone, bulkhead brace, RunCam hood and tail cone. CAD z is
 * the rocket's axis, nose up, z = 0 at the aft end of the airframe.
 */

const CAMERA = ["Camera hood", "RunCam", "Camera mount"];
const NOSE = ["Nose cone", "Nose tip", "Bulkhead brace", "Battery", "Electronics board"];
/** Everything that came down on its own. */
export const UPPER = [...NOSE, "Upper tube", "Coupler", "Bulkhead", "Parachute", ...CAMERA];

export const l1Rocket: Project = {
  slug: "l1-rocket",
  name: "L1",
  title: "L1 Rocket — Adam Pouliot",
  description:
    "Take apart Adam Pouliot's Level 1 high-power rocket in 3D: a self-funded high school build with 3D-printed parts and tip-to-tip composite fins, and the story of how it failed and flew again.",
  modelUrl: "/models/l1-rocket.glb",
  axes: [
    [0, 0, 1],
    [0, -1, 0],
    [1, 0, 0],
  ],
  view: [0.35, 0.35, 0.2],
  beats: [
    {
      text: "I built this one in high school to get my Level 1 certification, and I paid for it myself.",
    },
    {
      text: "So I kept it cheap. I designed and 3D printed everything in red.",
      spot: ["Nose cone", "Tail cone", "Camera hood", "Bulkhead brace"],
      explode: [0.6, 2.2, 2.2],
      view: [0.45, 0.5, 0.12],
    },
    {
      text: "On its first real flight one connection came loose, and the top half came off and fell.",
      spot: UPPER,
      lift: UPPER,
      liftBy: [160, 90, 0],
    },
    {
      text: "This is what came back.",
      photo: {
        src: "/projects/l1-rocket/aftermath.jpg",
        size: [1024, 768],
        alt: "The broken upper half in pieces on a table",
      },
    },
    {
      text: "The bottom half was fine. So I cut a new tube, and marked it up from the broken one.",
      spot: ["Upper tube"],
      focus: ["Upper tube", ...CAMERA],
    },
    {
      text: "That's the old one in front.",
      photo: {
        src: "/projects/l1-rocket/old-and-new.jpg",
        size: [1024, 768],
        alt: "The cracked old tube beside the new one, marked out in pencil",
      },
    },
    {
      text: "Then I put it all back together and took it out again.",
    },
    {
      text: "This time it came back in one piece, and I got my Level 1.",
      photo: {
        src: "/projects/l1-rocket/liftoff.jpg",
        size: [1086, 724],
        alt: "The rocket climbing on a column of smoke under big clouds",
      },
    },
  ],
  labels: {
    "Fin 1": "Fin",
    "Fin 2": "Fin",
    "Fin 3": "Fin",
    "Fin 4": "Fin",
    "Aft centering ring": "Centering ring",
    "Forward centering ring": "Centering ring",
    Bulkhead: "Coupler bulkhead",
  },
};
