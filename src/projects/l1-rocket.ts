import type { Project } from "@/components/model/types";

/*
 * Level 1 certification rocket. public/models/l1-rocket.glb is built by
 * scripts/models/l1-rocket.ts: the airframe from the OpenRocket design, with
 * the Fusion 360 nose cone, bulkhead brace, RunCam hood and tail cone. CAD z is
 * the rocket's axis, nose up, z = 0 at the aft end of the airframe.
 */

const CAMERA = ["Camera hood", "RunCam", "Camera mount"];
const NOSE = ["Nose cone", "Nose tip", "Bulkhead brace", "Battery", "Electronics board"];
const UPPER = [...NOSE, "Upper tube", "Coupler", "Bulkhead", "Parachute", ...CAMERA];
const photo = (file: string, alt: string, text: string) => ({
  src: `/projects/l1-rocket/${file}.jpg`,
  alt,
  text,
});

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
  base: [-0.42, 0.42, 0.13],
  idle: "roll",
  scenes: [
    { text: "I built this one in high school and paid for it myself." },
    {
      text: "So I kept it cheap. Everything in green is 3D printed.",
      green: ["Nose cone", "Tail cone", "Camera hood", "Bulkhead brace"],
      explode: [0.6, 2.2, 2.2],
    },
    {
      text: "On its first certification flight, one loose connection let the top half fall free.",
      green: UPPER,
      lift: UPPER,
      liftBy: [160, 60, 0],
      photo: photo("aftermath", "The broken upper half in pieces on a table", "What came back."),
    },
    {
      text: "I marked out a new tube from the old one and rebuilt around it.",
      focus: ["Upper tube", ...CAMERA],
      green: ["Upper tube"],
      photo: photo(
        "old-and-new",
        "The cracked old tube beside the new one, marked out in pencil",
        "Old and new.",
      ),
    },
    {
      text: "A month later it flew again.",
      photo: photo(
        "liftoff",
        "The rocket climbing on a column of smoke under big clouds",
        "It came back in one piece, and I got my Level 1.",
      ),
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
